/* ============================================================
 * SP · 算法可视化播放器（数据视角，对标动画视频风）
 * 用法：SP.mount(容器元素, { title, slogan, algo:"bubble", arr:[..], code:[], notes:{} })
 * —— 步骤由真实算法生成；气泡比较变红、就位变绿、代码行联动
 * —— 元素使用稳定 id（而非按值匹配），数组有重复值也不会错位
 * —— 键盘：← → 切步、空格 播放/暂停、R 重置（容器聚焦时生效）
 * —— 说明：title/slogan 转义；note 是站内常量，允许 <b> 等富文本
 * ============================================================ */
(function () {
  "use strict";
  var CSS_INJECTED = false;
  var CSS = ""
    + ".av{background:var(--bg-1);border:1px solid var(--line-2);border-radius:14px;padding:20px 22px;margin:16px 0}"
    + ".av-grid{display:grid;grid-template-columns:1.05fr 1fr;gap:16px}"
    + "@media(max-width:1000px){.av-grid{grid-template-columns:1fr}}"
    + ".av-left{text-align:center;padding:10px 6px}"
    + ".av-title{font-size:28px;font-weight:800;letter-spacing:6px;margin:4px 0 8px;color:var(--text)}"
    + ".av-slogan{font-size:14.5px;color:var(--acc-2);font-weight:700;margin-bottom:26px}"
    + ".av-stage{position:relative;height:140px;width:100%}"
    + ".av-inner{position:absolute;left:50%;top:0;height:140px;transform-origin:center top;pointer-events:none}"
    + ".av .bub{position:absolute;top:40px;width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:23px;font-weight:800;font-family:Consolas,monospace;color:#9CC7FF;border:2px solid #3E6FA8;background:radial-gradient(circle at 38% 32%,#16304F,#0C1B2E 78%);transition:left .45s cubic-bezier(.45,.05,.35,1.2),border-color .25s,color .25s,box-shadow .25s;box-shadow:0 0 14px color-mix(in srgb,#3E6FA8 35%,transparent)}"
    + ".av .bub.cmp{color:#FF9B8A;border-color:#C24B3B;background:radial-gradient(circle at 38% 32%,#3B1712,#1D0B08 78%);box-shadow:0 0 18px color-mix(in srgb,#C24B3B 55%,transparent);animation:spulse .7s ease infinite}"
    + ".av .bub.sorted{color:#7FE8A8;border-color:#2F9E5F;background:radial-gradient(circle at 38% 32%,#10341F,#08190F 78%);box-shadow:0 0 14px color-mix(in srgb,#2F9E5F 40%,transparent)}"
    + "@keyframes spulse{50%{transform:scale(1.08)}}"
    + ".av .verdict{position:absolute;top:0;left:0;transform:translateX(-50%);font-size:12.5px;font-weight:700;font-family:Consolas,monospace;padding:4px 10px;border-radius:8px;white-space:nowrap;border:1px solid var(--line-2);color:var(--muted);background:var(--bg-3);transition:left .45s cubic-bezier(.45,.05,.35,1.2),opacity .2s;opacity:0}"
    + ".av .verdict.show{opacity:1}"
    + ".av .verdict.bad{color:#FF9B8A;border-color:#C24B3B}"
    + ".av .verdict.good{color:#7FE8A8;border-color:#2F9E5F}"
    + ".av-codepane{background:var(--bg-3);border:1px solid var(--line-2);border-radius:10px;padding:14px 16px;font-family:Consolas,monospace;font-size:13px;line-height:1.95;align-self:start}"
    + ".av-cl{padding:0 8px;border-radius:5px;white-space:pre;opacity:.5;transition:all .25s;overflow-x:auto}"
    + ".av-cl .ln{color:var(--muted);margin-right:12px;font-size:11px}"
    + ".av-cl.cur{opacity:1;background:color-mix(in srgb,var(--gold) 16%,transparent);outline:1px solid color-mix(in srgb,var(--gold) 45%,transparent)}"
    + ".av-note{margin-top:16px;font-size:13.5px;color:var(--text-2);background:color-mix(in srgb,var(--acc) 8%,transparent);border-left:3px solid var(--acc);border-radius:0 8px 8px 0;padding:10px 14px;min-height:22px}"
    + ".av-note b{color:var(--acc-2)}"
    + ".av-ctrl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px}"
    + ".av-btn{background:transparent;border:1px solid var(--line-2);color:var(--text-2);border-radius:8px;padding:7px 14px;font-size:13px;cursor:pointer;transition:all .15s;font-family:inherit}"
    + ".av-btn:hover{border-color:var(--gold);color:var(--gold)}"
    + ".av-btn:disabled{opacity:.45;cursor:not-allowed}"
    + ".av-btn.primary{border-color:var(--acc);color:var(--acc);font-weight:700}"
    + ".av-btn.primary.on{background:var(--acc);color:#0D1220}"
    + ".av-prog{margin-left:auto;font-size:12px;color:var(--muted);font-family:Consolas,monospace}";

  function injectCSS() {
    if (CSS_INJECTED) return;
    var s = document.createElement("style"); s.textContent = CSS;
    document.head.appendChild(s); CSS_INJECTED = true;
  }
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  /* 外部 notes：先全量转义，再只放行站内约定的「无属性」行内标签。
     m2 的 <b>[5, 3, 8, 4, 2]</b> 仍是粗体；
     <img onerror=...> / <b onclick=...> 这类注入保持为纯文本。 */
  function safeNote(s) {
    return esc(String(s == null ? "" : s))
      .replace(/&lt;(\/?(?:b|i|em|strong|code|br))&gt;/gi, "<$1>");
  }

  /* ---- 算法步骤生成器（真实算法跑出步骤，非手摆） ----
     注意：步骤只描述「位置操作」（swap / shift / drop），
     气泡身份在渲染层用稳定 id 追踪，与数值无关。 */
  var ALGOS = {
    bubble: function (arr, notes) {
      var a = arr.slice(), n = a.length, steps = [], swaps = 0, cmp = 0;
      steps.push({ line: [0], note: notes.start || ("▶ 初始数组 <b>[" + a.join(", ") + "]</b>。") });
      for (var i = 0; i < n - 1; i++) {
        steps.push({ line: [2, 3], round: "第 " + (i + 1) + " 轮",
          note: "📣 <b>第 " + (i + 1) + " 轮</b>：从头再两两比较一遍（绿色已就位的不管）。" });
        for (var j = 0; j < n - 1 - i; j++) {
          cmp++;
          var A = a[j], B = a[j + 1];
          steps.push({ type: "cmp", a: j, b: j + 1, line: [4], v: A > B ? "bad" : "good",
            note: "🔍 比较 <b>" + A + "</b> 和 <b>" + B + "</b>：" +
              (A > B ? A + " &gt; " + B + "，前面大，<b>要交换！</b>" : A + " &lt; " + B + "，顺序对，<b>不动</b>。") });
          if (A > B) {
            swaps++;
            var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
            steps.push({ type: "swap", a: j, b: j + 1, line: [5], v: "bad",
              note: "🔄 <b>交换！</b>" + A + " 往后冒。Python 一行搞定：<b>arr[j], arr[j+1] = arr[j+1], arr[j]</b>。" });
          }
        }
        steps.push({ type: "lock", pos: n - 1 - i, line: [2],
          note: "✅ 本轮最大值 <b>" + a[n - 1 - i] + "</b> 冒到末尾，<b>已就位</b>（绿色锁定）。" });
      }
      steps.push({ type: "lock", pos: 0, line: [6],
        note: "🏆 <b>排序完成：[" + a.join(", ") + "]</b>。比较 " + cmp + " 次、交换 " + swaps + " 次。可点「上一步」倒回去细看。" });
      return steps;
    },
    selection: function (arr) {
      var a = arr.slice(), n = a.length, steps = [], swaps = 0, cmp = 0;
      steps.push({ line: [0], note: "▶ 初始数组 <b>[" + a.join(", ") + "]</b>。选择排序：每轮从未排序里<b>挑最小的</b>，换到最前面。" });
      for (var i = 0; i < n - 1; i++) {
        var min = i;
        steps.push({ line: [2, 3], round: "第 " + (i + 1) + " 轮",
          note: "📣 <b>第 " + (i + 1) + " 轮</b>：假设位置 " + i + " 的 <b>" + a[i] + "</b> 是最小的（黄色），往后挨个查。" });
        for (var j = i + 1; j < n; j++) {
          cmp++;
          steps.push({ type: "cmp", a: min, b: j, line: [4], v: a[j] < a[min] ? "bad" : "good",
            note: "🔍 拿 <b>" + a[j] + "</b> 和当前最小 <b>" + a[min] + "</b> 比：" +
              (a[j] < a[min] ? "更小！<b>最小值换人</b>（黄色转移）。" : "不小于它，最小值不变。") });
          if (a[j] < a[min]) min = j;
        }
        if (min !== i) {
          var t = a[i]; a[i] = a[min]; a[min] = t; swaps++;
          steps.push({ type: "swap", a: i, b: min, line: [5], v: "bad",
            note: "🔄 本轮真正的最小值是 <b>" + a[i] + "</b>，和位置 " + i + " 交换，<b>前排就位</b>（变绿）。" });
        }
        steps.push({ type: "lock", pos: i, line: [2], note: "✅ 前 " + (i + 1) + " 位已就位。" });
      }
      steps.push({ type: "lock", pos: n - 1, line: [6],
        note: "🏆 <b>排序完成：[" + a.join(", ") + "]</b>。比较 " + cmp + " 次、交换 " + swaps + " 次（比冒泡少换很多）。" });
      return steps;
    },
    insertion: function (arr) {
      var a = arr.slice(), n = a.length, steps = [], cmp = 0;
      var ids = a.map(function (_, k) { return k; });   /* ids[pos] = 元素稳定 id */
      steps.push({ line: [0], note: "▶ 初始数组 <b>[" + a.join(", ") + "]</b>。插入排序：像<b>理扑克牌</b>——从第 2 张起，每张往前插到合适的位置。" });
      steps.push({ type: "lock", pos: 0, line: [1], note: "第 1 张牌天然有序（一张牌当然有序），从第 2 张开始抽。" });
      for (var i = 1; i < n; i++) {
        steps.push({ line: [2], round: "第 " + i + " 张",
          note: "📣 抽出第 " + (i + 1) + " 张牌 <b>" + a[i] + "</b>，往前找它该插的位置。" });
        var key = a[i], keyId = ids[i], j = i - 1;
        while (j >= 0) {
          cmp++;
          steps.push({ type: "cmp", a: j, b: j + 1, line: [3], v: a[j] > key ? "bad" : "good",
            note: "🔍 前牌 <b>" + a[j] + "</b> 比手里的 <b>" + key + "</b> 大 → 前牌往后挪一格。" });
          if (a[j] > key) {
            a[j + 1] = a[j]; ids[j + 1] = ids[j];
            steps.push({ type: "shift", a: j, line: [4],
              note: "⬅ <b>" + a[j] + "</b> 往后挪一格，腾位置。" });
            j--;
          } else {
            steps.push({ type: "cmp", a: j, b: j + 1, line: [3], v: "good",
              note: "🔍 前牌 <b>" + a[j] + "</b> ≤ 手里的 <b>" + key + "</b> → 找到位置了，插这！" });
            break;
          }
        }
        a[j + 1] = key; ids[j + 1] = keyId;
        steps.push({ type: "drop", pos: j + 1, val: key, id: keyId, line: [5],
          note: "🃏 <b>" + key + "</b> 插进位置 " + (j + 1) + "。前 " + (i + 1) + " 张牌全部有序（绿色）。" });
        steps.push({ type: "lockAll", upTo: i, line: [2], note: "✅ 前 " + (i + 1) + " 位有序。" });
      }
      steps.push({ type: "lockAll", upTo: n - 1, line: [6],
        note: "🏆 <b>排序完成：[" + a.join(", ") + "]</b>。总比较 " + cmp + " 次。插入排序对「基本有序」的数组特别快。" });
      return steps;
    }
  };

  function mount(el, cfg) {
    if (!el) return;
    /* 重复 mount 先解绑旧的 resize / ResizeObserver，避免旧闭包驻留 */
    if (el.__spCleanup) { try { el.__spCleanup(); } catch (e) {} }
    cfg = cfg || {};
    injectCSS();
    /* arr 元素会拼进 note 的 innerHTML：只接受有限数值，杜绝外部注入 */
    var ARR0 = (Array.isArray(cfg.arr) && cfg.arr.length)
      ? cfg.arr.map(function (x) { return (typeof x === "number" && isFinite(x)) ? x : 0; })
      : [5, 3, 8, 4, 2];
    var CODE = Array.isArray(cfg.code) ? cfg.code : [];
    var gen = Object.prototype.hasOwnProperty.call(ALGOS, cfg.algo) ? ALGOS[cfg.algo] : ALGOS.bubble;
    /* 外部传入的 notes 走白名单式安全富文本；生成器内部写死的富文本不受影响 */
    var NOTES = {};
    Object.keys(cfg.notes || {}).forEach(function (k) { NOTES[k] = safeNote(cfg.notes[k]); });
    var STEPS = gen(ARR0, NOTES);
    if (!Array.isArray(STEPS)) STEPS = [];
    el.className = "av";
    el.setAttribute("role", "group");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", (cfg.title || "算法可视化播放器") +
      "：← → 切换步骤，空格 播放/暂停，R 重置");

    el.innerHTML = ""
      + '<div class="av-grid">'
      + '  <div class="av-left">'
      + '    <div class="av-title">' + esc(cfg.title || "") + '</div>'
      + '    <div class="av-slogan">' + esc(cfg.slogan || "") + '</div>'
      + '    <div class="av-stage"><div class="av-inner"><div class="verdict"></div></div></div>'
      + '  </div>'
      + '  <div class="av-codepane"></div>'
      + '</div>'
      + '<div class="av-note" aria-live="polite"></div>'
      + '<div class="av-ctrl">'
      + '  <button class="av-btn b-prev">⏮ 上一步</button>'
      + '  <button class="av-btn primary b-play">▶ 自动播放</button>'
      + '  <button class="av-btn b-next">下一步 ⏭</button>'
      + '  <button class="av-btn b-speed">速度 1×</button>'
      + '  <button class="av-btn b-reset">↺ 重置</button>'
      + '  <span class="av-prog" role="status" aria-live="polite"></span>'
      + '</div>';

    var stage = el.querySelector(".av-stage");
    var inner = el.querySelector(".av-inner");
    var codePane = el.querySelector(".av-codepane");
    var noteEl = el.querySelector(".av-note");
    var progEl = el.querySelector(".av-prog");
    var verdict = el.querySelector(".verdict");
    var btnPlay = el.querySelector(".b-play");
    var btnReset = el.querySelector(".b-reset");

    var SIZE = 64, GAP = 17, DX = 22;
    var NEED = ARR0.length * (SIZE + GAP) - GAP + DX * 2;  /* 舞台内容真实所需宽度 */
    inner.style.width = NEED + "px";
    /* 位置基准：所有气泡/判定标签都从 DX 起算，保证不超出 inner 左边界 */
    function leftOf(p) { return (DX + p * (SIZE + GAP)) + "px"; }
    /* 左栏放不下时整体等比缩小；留 2% 安全边 */
    function fit() {
      var avail = stage.clientWidth;
      if (!avail) return;
      var k = Math.min(1, (avail / NEED) * 0.98);
      inner.style.transform = "translateX(-50%) scale(" + k + ")";
      stage.style.height = Math.ceil(140 * k) + "px";
    }
    window.addEventListener("resize", fit);
    CODE.forEach(function (c, k) {
      var d = document.createElement("div");
      d.className = "av-cl";
      d.innerHTML = '<span class="ln">' + (k + 1) + "</span>" + esc(c);
      codePane.appendChild(d);
    });
    var lines = el.querySelectorAll(".av-cl");

    var bubbles = ARR0.map(function (v, k) {
      var b = document.createElement("div");
      b.className = "bub"; b.textContent = v;
      b.style.left = leftOf(k);
      inner.appendChild(b);
      return { el: b, val: v, pos: k, id: k };
    });
    function bubbleAt(pos) {
      for (var k = 0; k < bubbles.length; k++) if (bubbles[k].pos === pos) return bubbles[k];
      return null;
    }

    var i = -1, playing = false, timer = null;
    var speeds = [3000, 1500, 750], spIdx = 1, spName = ["0.5×", "1×", "2×"];

    function renderStep(s) {
      if (!s) return;
      bubbles.forEach(function (b) { b.el.classList.remove("cmp"); });
      verdict.className = "verdict"; verdict.textContent = "";
      lines.forEach(function (l) { l.classList.remove("cur"); });
      (s.line || []).forEach(function (k) { if (lines[k]) lines[k].classList.add("cur"); });

      if (s.type === "cmp" || s.type === "swap") {
        var ba = bubbleAt(s.a), bb = s.b != null ? bubbleAt(s.b) : null;
        if (ba) ba.el.classList.add("cmp");
        if (bb) bb.el.classList.add("cmp");
        if (ba && bb) {
          verdict.textContent = s.type === "swap" ? "↔ 交换位置" :
            ba.val + " vs " + bb.val + (s.v === "bad" ? " → 换" : " → 不动");
        } else if (ba && !bb) {
          verdict.textContent = ba.val + " ⬅ 腾位置";
        }
        verdict.className = "verdict show " + (s.v || "");
        verdict.style.left = Math.min(DX + s.a * (SIZE + GAP) + SIZE + (bb ? GAP / 2 : 0), NEED - 54) + "px";
      }
      if (s.type === "shift") {
        var bs = bubbleAt(s.a);
        if (bs) {
          bs.el.classList.add("cmp");
          verdict.textContent = bs.val + " 往后挪";
          verdict.className = "verdict show bad";
          verdict.style.left = Math.min(DX + s.a * (SIZE + GAP) + SIZE, NEED - 54) + "px";
        }
      }
      if (s.type === "lock") { var bl = bubbleAt(s.pos); if (bl) bl.el.classList.add("sorted"); }
      if (s.type === "lockAll") {
        for (var p = 0; p <= s.upTo; p++) { var b2 = bubbleAt(p); if (b2) b2.el.classList.add("sorted"); }
      }

      noteEl.innerHTML = s.note || "";
      progEl.textContent = "第 " + (i + 1) + " 步 / 共 " + STEPS.length + " 步" + (s.round ? " · " + s.round : "");
    }

    function go(n) {
      if (!STEPS.length) return;
      i = Math.max(0, Math.min(STEPS.length - 1, n));
      /* 复位 + 按步骤重放。slots[pos] 存的是「元素稳定 id」，不是值，
         所以数组里有重复数字时气泡身份也不会错乱。 */
      bubbles.forEach(function (b, k) {
        b.pos = k; b.el.className = "bub";
        b.el.style.left = leftOf(k);
        b.el.style.display = "";
      });
      var slots = ARR0.map(function (_, k) { return k; });   /* slots[pos] = id */
      for (var k = 0; k <= i; k++) {
        var st = STEPS[k];
        if (st.type === "swap") {
          var t = slots[st.a]; slots[st.a] = slots[st.b]; slots[st.b] = t;
        } else if (st.type === "shift") {
          slots[st.a + 1] = slots[st.a]; slots[st.a] = null;
        } else if (st.type === "drop") {
          slots[st.pos] = st.id;
        }
      }
      bubbles.forEach(function (b) { b.el.style.display = "none"; });
      for (var p = 0; p < slots.length; p++) {
        var id = slots[p];
        if (id == null || !bubbles[id]) continue;
        bubbles[id].pos = p;
        bubbles[id].el.style.display = "";
        bubbles[id].el.style.left = leftOf(p);
      }
      /* 历史 lock 补绿 */
      for (var k2 = 0; k2 < i; k2++) {
        var s2 = STEPS[k2];
        if (s2.type === "lock") { var b3 = bubbleAt(s2.pos); if (b3) b3.el.classList.add("sorted"); }
        if (s2.type === "lockAll") {
          for (var p2 = 0; p2 <= s2.upTo; p2++) { var b4 = bubbleAt(p2); if (b4) b4.el.classList.add("sorted"); }
        }
      }
      renderStep(STEPS[i]);
    }

    function stopPlay() {
      playing = false; clearInterval(timer); timer = null;
      btnPlay.textContent = "▶ 自动播放"; btnPlay.classList.remove("on");
    }
    function tick() {
      if (i >= STEPS.length - 1) { stopPlay(); return; }
      go(i + 1);
    }

    btnPlay.addEventListener("click", function () {
      if (playing) { stopPlay(); return; }
      if (i >= STEPS.length - 1) go(0);
      playing = true; this.textContent = "⏸ 暂停"; this.classList.add("on");
      go(i + 1);
      timer = setInterval(tick, speeds[spIdx]);
    });
    el.querySelector(".b-next").addEventListener("click", function () { stopPlay(); go(i + 1); });
    el.querySelector(".b-prev").addEventListener("click", function () { stopPlay(); go(i - 1); });
    el.querySelector(".b-speed").addEventListener("click", function () {
      spIdx = (spIdx + 1) % speeds.length;
      this.textContent = "速度 " + spName[spIdx];
      /* 只换节奏，不重新走一步 */
      if (playing) { clearInterval(timer); timer = setInterval(tick, speeds[spIdx]); }
    });
    btnReset.addEventListener("click", function () {
      stopPlay(); i = -1;
      bubbles.forEach(function (b, k) {
        b.pos = k; b.el.className = "bub"; b.el.style.display = ""; b.el.style.left = leftOf(k);
      });
      lines.forEach(function (l) { l.classList.remove("cur"); });
      verdict.className = "verdict"; verdict.textContent = "";
      noteEl.innerHTML = "按 <b>下一步</b> 或 <b>自动播放</b> 开始 👇";
      progEl.textContent = "";
    });

    /* 键盘控制：覆盖式绑定，重复 mount 不会叠加多个监听 */
    el.onkeydown = function (e) {
      if (e.target !== el) return;
      var k = e.key;
      if (k === "ArrowRight" || k === "ArrowDown") { e.preventDefault(); stopPlay(); go(i + 1); }
      else if (k === "ArrowLeft" || k === "ArrowUp") { e.preventDefault(); stopPlay(); go(i - 1); }
      else if (k === " " || k === "Spacebar") { e.preventDefault(); btnPlay.click(); }
      else if (k === "r" || k === "R") { e.preventDefault(); btnReset.click(); }
    };

    noteEl.innerHTML = "按 <b>下一步</b> 或 <b>自动播放</b> 开始 👇";
    /* 等代码面板内容填好、列宽稳定后再缩放 */
    fit();
    var ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
    if (ro) ro.observe(stage.parentElement);
    el.__spCleanup = function () {
      window.removeEventListener("resize", fit);
      if (ro) ro.disconnect();
      clearInterval(timer);
    };
  }

  window.SP = { mount: mount, algos: ALGOS };
})();
