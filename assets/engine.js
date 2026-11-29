/* Python 动起来 · 引擎：XP / 等级 / 连击 / 徽章 / 存档 / 选择题 / 掌握勾选
   依赖：无（原生 JS）。所有页面引入本文件即可获得 HUD 与游戏化能力。 */
(function () {
  "use strict";

  var SAVE_KEY = "pyquest_save_v1";
  var THEME_KEY = "pyquest_theme";
  var saveWarned = false;

  /* ---------- 存档 ---------- */
  function blankState() {
    return {
      xp: 0,
      streak: 0,
      lastDay: "",
      badges: {},        /* {id: 名称} */
      doneSecs: {},      /* {pageId:secId} */
      paidSecs: {},      /* 曾拿过「掌握」XP 的节，防反复勾选刷分 */
      acProgs: {},       /* 仅编程题 AC：{pageId:progId} */
      quizDone: {},      /* 仅选择题答对：{pageId:qN}，与 acProgs 分开避免统计串味 */
      quizOK: 0,
      quizOKByPage: {},  /* 每关答对的选择题数（重置该关时扣回） */
      xpByPage: {},      /* 每关累计 XP（重置该关时扣回） */
      boss: {}
    };
  }

  var state = blankState();

  /* ---------- 存档字段深度规整（P0-2） ----------
     导入 / 读取的存档不可信：只校验顶层类型时，畸形值会把 XP 算成 NaN、
     负数会白拿徽章、__proto__ 之类的键会污染统计。这里逐字段重建。 */
  var BAD_KEYS = ["__proto__", "constructor", "prototype", "toString", "valueOf", "hasOwnProperty"];
  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function safeInt(v) {
    return (typeof v === "number" && isFinite(v))
      ? Math.max(0, Math.min(1e9, Math.floor(v))) : 0;
  }
  function cleanMap(v, kind) {
    var out = {};
    if (!v || typeof v !== "object" || Array.isArray(v)) return out;
    Object.keys(v).forEach(function (k) {
      if (BAD_KEYS.indexOf(k) !== -1 || !hasOwn(v, k)) return;
      var x = v[k];
      if (kind === "num") out[k] = safeInt(x);
      else if (kind === "bool") { if (x === true) out[k] = true; }
      else if (kind === "str") { if (typeof x === "string") out[k] = x.slice(0, 120); }
    });
    return out;
  }

  /* 按字段类型深度校验后整体替换，避免损坏 / 旧版存档污染运行时 */
  function applyState(d) {
    if (!d || typeof d !== "object" || Array.isArray(d)) return;
    var blank = blankState();
    /* 逐字段赋值而非整体换对象：judge.js / boss.js 持有 state 的引用，不能断 */
    Object.keys(blank).forEach(function (k) { state[k] = blank[k]; });
    /* 数值：非负整数 + 上限，杜绝 NaN / 负数 / 超大值 */
    ["xp", "streak", "quizOK"].forEach(function (k) {
      if (hasOwn(d, k)) state[k] = safeInt(d[k]);
    });
    if (hasOwn(d, "lastDay") && typeof d.lastDay === "string") {
      state.lastDay = d.lastDay.slice(0, 32);
    }
    /* 计数 / 布尔 / 名称表：逐键重建，过滤原型链危险键 */
    state.xpByPage = cleanMap(d.xpByPage, "num");
    state.quizOKByPage = cleanMap(d.quizOKByPage, "num");
    state.badges = cleanMap(d.badges, "str");
    ["doneSecs", "paidSecs", "acProgs", "quizDone", "boss"].forEach(function (k) {
      state[k] = cleanMap(d[k], "bool");
    });
    /* 版本迁移：旧存档把选择题也写进 acProgs，拆回 quizDone */
    Object.keys(state.acProgs).forEach(function (key) {
      if (/:q\d+$/.test(key)) {
        state.quizDone[key] = true;
        delete state.acProgs[key];
      }
    });
  }

  function load() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) applyState(JSON.parse(raw));
    } catch (e) { /* 损坏则重置 */ }
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
    catch (e) {
      /* 无痕模式 / 配额满时给用户可见提示，不再静默丢档 */
      if (!saveWarned) {
        saveWarned = true;
        toast("⚠ 存档写入失败（无痕模式或空间不足），本次进度不会保存", "");
      }
    }
  }

  /* ---------- 等级 ---------- */
  var LV_NAMES = ["见习", "入门", "铜牌", "银牌", "金牌", "省队", "国集", "传奇"];
  function lvNeed(lv) { return lv === 0 ? 0 : Math.round(50 * Math.pow(1.9, lv - 1)); }
  function lvInfo(xp) {
    var lv = 0, acc = 0;
    while (lv < 7 && xp >= acc + lvNeed(lv + 1)) { acc += lvNeed(lv + 1); lv++; }
    return { lv: lv, name: LV_NAMES[lv], cur: xp - acc, need: lv === 7 ? lvNeed(7) : lvNeed(lv + 1) };
  }

  /* ---------- 日期 / 连击 ---------- */
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function yesterOf(day) {
    var p = day.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] - 1);
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function tickStreak() {
    var t = today();
    if (state.lastDay === t) return;
    /* 畸形日期（导入的旧档）不能交给 yesterOf() 算，否则得到 NaN 日期 */
    if (state.lastDay === "" || !/^\d{4}-\d{1,2}-\d{1,2}$/.test(state.lastDay)) {
      state.streak = 1;
    } else {
      state.streak = (state.lastDay === yesterOf(t)) ? state.streak + 1 : 1;
    }
    state.lastDay = t;
    save();
  }

  /* ---------- XP / 徽章 ---------- */
  function addXP(n, label) {
    n = safeInt(n);   /* 防御：外部 data-pts 写错时不让 NaN / 负数污染存档 */
    var before = lvInfo(state.xp).lv;
    var page = pageId();
    state.xpByPage[page] = (state.xpByPage[page] || 0) + n;
    state.xp += n;
    save();
    var after = lvInfo(state.xp).lv;
    renderHUD();
    xpFloat("+" + n + " XP" + (label ? " · " + label : ""));
    if (after > before) {
      toast("LEVEL UP！ Lv" + after + " " + lvInfo(state.xp).name + "！", "gold");
    }
    checkBadges();
  }

  function grantBadge(id, name) {
    if (state.badges[id]) return;
    state.badges[id] = name;
    save();
    renderBadges();
    toast("🏅 解锁徽章：" + name, "gold");
  }

  function checkBadges() {
    if (state.xp >= 50)  grantBadge("first50", "迈出第一步（累计 50 XP）");
    if (state.xp >= 500) grantBadge("xp500", "渐入佳境（累计 500 XP）");
    if (state.quizOK >= 10) grantBadge("quiz10", "十连题感（答对 10 道选择题）");
    /* 只统计编程题 AC，防御性过滤旧数据 */
    var ac = 0;
    Object.keys(state.acProgs).forEach(function (k) {
      if (!/:q\d+$/.test(k)) ac++;
    });
    if (ac >= 1)  grantBadge("firstAC", "首次 AC！");
    if (ac >= 10) grantBadge("ac10", "十题 AC（手感来了）");
    if (state.streak >= 7) grantBadge("week7", "七日连击（坚持一周）");
  }

  /* ---------- 视觉反馈 ---------- */
  function xpFloat(txt) {
    var el = document.createElement("div");
    el.className = "xp-pop";
    el.textContent = txt;
    var r = (document.querySelector(".hud") || document.body).getBoundingClientRect();
    el.style.left = (Math.min(window.innerWidth - 160, Math.max(20, r.left + 200))) + "px";
    el.style.top = (r.bottom + 6) + "px";
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1500);
  }

  function toast(msg, kind) {
    var el = document.createElement("div");
    el.style.cssText = "position:fixed;z-index:999;top:64px;left:50%;transform:translateX(-50%);" +
      "padding:10px 26px;border-radius:10px;font-weight:800;letter-spacing:1px;font-size:14px;" +
      (kind === "gold"
        ? "background:" + (window.getComputedStyle(document.body).getPropertyValue("--gold") || "#F5C542") + ";color:#0D1220;"
        : "background:var(--bg-3);color:var(--text);border:1px solid var(--line-2);");
    el.setAttribute("role", "status");
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.style.transition = "opacity .5s"; el.style.opacity = "0"; }, 1800);
    setTimeout(function () { el.remove(); }, 2400);
  }

  /* ---------- HUD 渲染 ---------- */
  function renderHUD() {
    var info = lvInfo(state.xp);
    document.querySelectorAll("[data-hud=lvl]").forEach(function (e) { e.textContent = "Lv" + info.lv + " " + info.name; });
    document.querySelectorAll("[data-hud=xpfill]").forEach(function (e) {
      e.style.width = Math.min(100, info.need ? (info.cur / info.need) * 100 : 100) + "%";
    });
    document.querySelectorAll("[data-hud=xptext]").forEach(function (e) {
      e.textContent = info.cur + " / " + info.need + " XP（总 " + state.xp + "）";
    });
    document.querySelectorAll("[data-hud=streak]").forEach(function (e) {
      e.textContent = "🔥 连击 " + state.streak + " 天";
      e.classList.toggle("hot", state.streak >= 3);
    });
  }

  function renderBadges() {
    var host = document.querySelector("[data-hud=badges]");
    if (!host) return;
    var all = [
      ["m0clear", "模块0 通关"],
      ["first50", "迈出第一步"], ["xp500", "渐入佳境"], ["quiz10", "十连题感"],
      ["firstAC", "首次 AC"], ["ac10", "十题 AC"], ["week7", "七日连击"],
      ["m1clear", "模块1 通关"], ["m2clear", "模块2 通关"], ["m3clear", "模块3 通关"],
      ["m4clear", "模块4 通关"], ["m5clear", "模块5 通关"], ["m6clear", "模块6 通关"],
      ["m7clear", "模块7 通关"], ["m8clear", "模块8 通关"], ["m9clear", "模块9 通关"],
      ["m10clear", "模块10 通关"], ["m11clear", "模块11 通关"]
    ];
    host.innerHTML = "";
    all.forEach(function (b) {
      var el = document.createElement("span");
      var has = !!state.badges[b[0]];
      el.className = "badge" + (has ? "" : " off");
      el.textContent = (has ? "🏅 " : "🔒 ") + b[1];
      host.appendChild(el);
    });
  }

  /* ---------- 主题切换 ---------- */
  function applyTheme(t) {
    document.body.setAttribute("data-theme", t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    document.querySelectorAll(".theme-btn").forEach(function (b) {
      b.textContent = t === "arcade" ? "切换纸媒风" : "切换游戏风";
    });
  }
  function toggleTheme() {
    var cur = document.body.getAttribute("data-theme") || "arcade";
    applyTheme(cur === "arcade" ? "paper" : "arcade");
  }

  /* ---------- 掌握勾选 ---------- */
  function pageId() {
    return (location.pathname.split("/").pop() || "index").replace(/\.html?$/, "");
  }
  function bindDoneChecks() {
    document.querySelectorAll(".done-chk input").forEach(function (inp) {
      var sec = inp.closest(".sec");
      var sid = sec ? (sec.id || "") : "";
      if (!sid) return;
      var key = pageId() + ":" + sid;
      if (state.doneSecs[key]) { inp.checked = true; sec.classList.add("done"); }
      inp.addEventListener("change", function () {
        if (inp.checked) {
          state.doneSecs[key] = true; sec.classList.add("done"); save();
          if (!state.paidSecs[key]) {
            state.paidSecs[key] = true; save();
            addXP(15, "掌握一节");
          }
        } else {
          delete state.doneSecs[key]; sec.classList.remove("done"); save();
        }
      });
    });
  }

  /* ---------- 选择题引擎 ----------
     答错保留解析，由「再试一次」手动重做；答对记录写 quizDone。
     用法：<div class="quiz" data-right="B" data-xp="5"> … </div> */
  function bindQuizzes() {
    document.querySelectorAll(".quiz").forEach(function (q, qi) {
      var right = q.getAttribute("data-right") || "A";
      var opts = q.querySelectorAll(".quiz-opt");
      var expl = q.querySelector(".quiz-expl");
      /* 优先用内容里写死的稳定 id；增删正文题目不会让 Boss 三题 qid 整体平移 */
      var qid = pageId() + ":" + (q.getAttribute("data-quiz-id") || ("q" + qi));
      q.setAttribute("data-qid", qid);      /* 供 Boss 判定按存档读取 */
      var answered = false;
      var rightOnce = !!state.quizDone[qid];
      if (rightOnce) q.classList.add("was-right");
      opts.forEach(function (btn) {
        btn.setAttribute("aria-pressed", "false");
        btn.addEventListener("click", function () {
          if (answered) return;
          answered = true;
          var pick = btn.textContent.trim().charAt(0);
          opts.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
          opts.forEach(function (b) {
            b.disabled = true;
            var l = b.textContent.trim().charAt(0);
            if (l === right) b.classList.add("ok");
            else if (b === btn) b.classList.add("err");
          });
          if (expl) expl.classList.add("show");
          if (pick === right) {
            q.classList.add("right");
            if (!rightOnce) {
              rightOnce = true;
              state.quizDone[qid] = true;
              state.quizOK++;
              var pg = pageId();
              state.quizOKByPage[pg] = (state.quizOKByPage[pg] || 0) + 1;
              save();
              addXP(5, "选择题");
            } else {
              toast("✓ 答对了！这题的分之前已经拿过，不重复计", "");
            }
          } else {
            q.classList.add("wrong");
            toast("答错了，看解析再想想（点「再试一次」可重做）", "");
            var retry = q.querySelector(".quiz-retry");
            if (!retry) {
              retry = document.createElement("button");
              retry.type = "button";
              retry.className = "quiz-retry";
              retry.textContent = "🔁 再试一次";
              q.appendChild(retry);
              retry.addEventListener("click", function () {
                opts.forEach(function (b) { b.disabled = false; b.classList.remove("ok", "err"); });
                if (expl) expl.classList.remove("show");
                q.classList.remove("right", "wrong");
                answered = false;
                retry.remove();
              });
            }
          }
        });
      });
    });
  }

  /* Boss 选择题完成数：按存档算，刷新页面不用重答 */
  function bossQuizDone() {
    var host = document.querySelector(".boss");
    if (!host) return 0;
    var n = 0;
    /* 口径与 boss.js 一致：只数带 data-bossq 的三道题 */
    host.querySelectorAll(".quiz[data-bossq]").forEach(function (q) {
      var id = q.getAttribute("data-qid");
      if (id && state.quizDone[id]) n++;
    });
    return n;
  }

  /* ---------- Boss 状态 ---------- */
  function bossCleared() { return !!state.boss[pageId()]; }
  function clearBoss() {
    if (bossCleared()) return;   /* 幂等：公开 API 被重复调用也不会重复 +100 XP */
    state.boss[pageId()] = true;
    save();
    addXP(100, "BOSS 战通关");
    var title = (document.querySelector(".page-title") || {}).textContent || pageId().toUpperCase();
    grantBadge(pageId() + "clear", "模块通关（" + title + "）");
  }

  /* ---------- 按关卡重置 ---------- */
  function resetPage(pid, btn) {
    if (!btn.dataset.armed) {
      btn.dataset.armed = "1";
      btn.textContent = "⚠ 再点确认";
      btn.classList.add("danger");
      setTimeout(function () {
        if (btn.dataset.armed) {
          delete btn.dataset.armed;
          btn.textContent = "🧹 重置本关";
          btn.classList.remove("danger");
        }
      }, 4000);
      return;
    }
    /* 确认已消费：立刻复位按钮，避免 4 秒定时器重复触发 / 文案残留 */
    delete btn.dataset.armed;
    btn.textContent = "🧹 重置本关";
    btn.classList.remove("danger");
    /* Boss 计时独立存在 localStorage，重置本关必须一并清掉，否则进度清零却还在倒计时 */
    try { localStorage.removeItem("pyquest_boss_deadline_" + pid); } catch (e) {}
    var xpBack = state.xpByPage[pid] || 0;
    state.xp = Math.max(0, state.xp - xpBack);
    delete state.xpByPage[pid];
    var pref = pid + ":";
    ["doneSecs", "paidSecs", "acProgs", "quizDone"].forEach(function (m) {
      Object.keys(state[m]).forEach(function (k) {
        if (k.indexOf(pref) === 0) delete state[m][k];
      });
    });
    delete state.boss[pid];
    var qBack = state.quizOKByPage[pid] || 0;
    state.quizOK = Math.max(0, state.quizOK - qBack);
    delete state.quizOKByPage[pid];
    /* 模块徽章随本关通关状态一起回收；xp/quiz/streak 类累计徽章是历史成就，不回收 */
    delete state.badges[pid + "clear"];
    save();
    renderHUD();
    renderBadges();
    toast("已重置 " + pid + "：扣回 " + xpBack + " XP，本关进度清零", "gold");
    setTimeout(function () { location.reload(); }, 900);
  }

  /* ---------- 重置进度 ---------- */
  function resetProgress(btn) {
    if (!btn.dataset.armed) {
      btn.dataset.armed = "1";
      btn.textContent = "⚠ 再点一次确认清空（不可恢复）";
      btn.classList.add("danger");
      setTimeout(function () {
        if (btn.dataset.armed) {
          delete btn.dataset.armed;
          btn.textContent = "🧹 重置全部进度";
          btn.classList.remove("danger");
        }
      }, 4000);
      return;
    }
    delete btn.dataset.armed;
    btn.textContent = "🧹 重置全部进度";
    btn.classList.remove("danger");
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    /* 导入时自动备份的旧档也是进度数据：「不可恢复」必须一并清掉 */
    try { localStorage.removeItem(SAVE_KEY + "_bak"); } catch (e) {}
    /* Boss 计时戳独立存在 localStorage：重置必须把 12 关的都清掉 */
    for (var i = 0; i < 12; i++) {
      try { localStorage.removeItem("pyquest_boss_deadline_m" + i); } catch (e) {}
    }
    toast("进度已清空，正在刷新…", "gold");
    setTimeout(function () { location.reload(); }, 600);
  }

  /* ---------- 存档导出 / 导入 ---------- */
  function exportSave() {
    var data = JSON.stringify({
      app: "PyQuest", key: SAVE_KEY, version: 1,
      exportedAt: new Date().toISOString(), state: state
    }, null, 2);
    var url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    var a = document.createElement("a");
    a.href = url;
    a.download = "pyquest-save-" + today() + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 1000);
    toast("已导出存档文件", "gold");
  }
  function importSave(file) {
    if (!file) return;
    /* 2MB 上限：本站导出的存档只有几 KB，超大文件多半是选错了，也会卡住主线程 */
    if (typeof file.size === "number" && file.size > 2 * 1024 * 1024) {
      toast("导入失败：文件超过 2MB，请确认选的是本站导出的存档", "");
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () { toast("导入失败：文件读取出错（被占用或权限不足）", ""); };
    reader.onabort = function () { toast("导入已取消，进度未改动", ""); };
    reader.onload = function () {
      var d;
      try { d = JSON.parse(String(reader.result)); }
      catch (e) {
        toast("导入失败：不是有效的「Python 动起来」存档（JSON 解析失败）", "");
        return;
      }
      /* 只认 exportSave 生成的格式：任意合法 JSON 不得再有清空进度的能力 */
      if (!d || typeof d !== "object" || Array.isArray(d) ||
          d.app !== "PyQuest" || d.key !== SAVE_KEY || d.version !== 1 ||
          !d.state || typeof d.state !== "object" || Array.isArray(d.state)) {
        toast("导入失败：请用本页「⬇ 导出存档」生成的 JSON 文件", "");
        return;
      }
      /* 覆盖不可逆，必须显式确认；旧存档先备份，留一条可恢复的路 */
      if (!window.confirm("导入会覆盖当前全部进度（XP / 徽章 / 通关记录），确定继续吗？\n" +
                          "旧存档会自动备份到浏览器（" + SAVE_KEY + "_bak）。")) {
        toast("已取消导入，进度未改动", "");
        return;
      }
      var oldRaw = null;
      try { oldRaw = localStorage.getItem(SAVE_KEY); } catch (e) {}
      applyState(d.state);   /* 深度规整，畸形字段一律净化 */
      save();                /* 写入新存档 */
      if (oldRaw) {
        try { localStorage.setItem(SAVE_KEY + "_bak", oldRaw); } catch (e) {}
      }
      toast("存档已导入（旧存档已备份），正在刷新…", "gold");
      setTimeout(function () { location.reload(); }, 700);
    };
    reader.readAsText(file);
  }

  /* ---------- 未解锁关卡的轻提示（静态站不强拦） ---------- */
  function checkUnlockHint() {
    var m = /^m([1-9]|1[01])$/.exec(pageId());
    if (!m) return;
    var prev = "m" + (parseInt(m[1], 10) - 1);
    if (state.boss[prev]) return;
    var main = document.querySelector("main.wrap");
    if (!main) return;
    var bar = document.createElement("div");
    bar.className = "box box-warn unlock-hint";
    bar.textContent = "🔒 这一关尚未解锁：建议先通关 " + prev.toUpperCase() +
      " 的 Boss 战。本站不强制锁关，内容可以先看，通关记录以本机存档为准。";
    main.insertBefore(bar, main.firstChild);
  }

  /* ---------- 启动 ---------- */
  function boot() {
    load();
    tickStreak();
    var savedTheme = null;
    try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
    applyTheme(savedTheme === "paper" ? "paper" : "arcade");
    renderHUD();
    renderBadges();
    bindDoneChecks();
    bindQuizzes();
    document.querySelectorAll(".theme-btn").forEach(function (b) {
      b.addEventListener("click", toggleTheme);
    });
    document.querySelectorAll("[data-reset]").forEach(function (b) {
      b.addEventListener("click", function () { resetProgress(b); });
    });
    document.querySelectorAll("[data-export]").forEach(function (b) {
      b.addEventListener("click", exportSave);
    });
    document.querySelectorAll("[data-import]").forEach(function (inp) {
      inp.addEventListener("change", function () {
        importSave(inp.files && inp.files[0]);
        inp.value = "";
      });
    });
    checkUnlockHint();
    /* 地图节点内的「重置本关」：用 span[role=button]，避免在 <a> 里嵌 <button> 的非法结构；
       点击与键盘都要阻止链接导航 */
    function fireReset(t) {
      if (t) resetPage(t.getAttribute("data-reset-page"), t);
    }
    document.addEventListener("click", function (ev) {
      var t = ev.target.closest ? ev.target.closest("[data-reset-page]") : null;
      if (t) {
        ev.preventDefault();
        ev.stopPropagation();
        fireReset(t);
      }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter" && ev.key !== " " && ev.key !== "Spacebar") return;
      var t = ev.target.closest ? ev.target.closest('[data-reset-page][role="button"]') : null;
      if (t) { ev.preventDefault(); fireReset(t); }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else { boot(); }

  /* 暴露 API（judge.js / boss.js / 页面脚本用） */
  window.PyQuest = {
    addXP: addXP, grantBadge: grantBadge, toast: toast,
    clearBoss: clearBoss, bossCleared: bossCleared, bossQuizDone: bossQuizDone,
    state: state, save: save, pageId: pageId, lvInfo: lvInfo,
    exportSave: exportSave, importSave: importSave
  };
})();

/* ============================================================
 * UI 增强：回到顶部按钮（所有页面自动生效）
 * ============================================================ */
(function () {
  function boot() {
    var btn = document.createElement("button");
    btn.className = "to-top";
    btn.type = "button";
    btn.setAttribute("aria-label", "回到顶部");
    btn.textContent = "↑";
    document.body.appendChild(btn);

    var ticking = false;
    function sync() {
      ticking = false;
      btn.classList.toggle("show", window.scrollY > 420);
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(sync); }
    }, { passive: true });

    btn.addEventListener("click", function () {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    sync();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
