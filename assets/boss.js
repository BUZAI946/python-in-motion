/* ============================================================
 * Python 动起来 · Boss 战统一逻辑（依赖 engine.js，须在其后引入）
 * - 计时：开战后把截止时间戳写入 localStorage，刷新页面不重置
 * - 判定：选择题按存档 quizDone 统计（刷新不用重答）
 *         编程题按 acProgs 统计，题数从 data-bossprog 动态读取
 * - 规则：计时仅作自我挑战，超时不拦截通关
 * - 幂等：同一个 .boss 容器只绑定一次
 * ============================================================ */
(function () {
  "use strict";

  function boot() {
    var P = window.PyQuest;
    var host = document.querySelector(".boss");
    if (!P || !host) return;
    if (host.getAttribute("data-boss-bound") === "1") return;
    host.setAttribute("data-boss-bound", "1");

    var pid = P.pageId();
    var el = document.getElementById("bossTimer");
    var btnStart = document.getElementById("bossStart");
    var btnClaim = document.getElementById("bossClaim");
    var unlock = document.getElementById("bossUnlock");
    if (!el || !btnStart || !btnClaim || !unlock) return;

    /* 总时长直接解析 HTML 里写死的 "20:00" / "30:00"，避免页面与脚本两处配置 */
    var mm = /^(\d+):(\d{2})$/.exec(el.textContent.trim());
    var TOTAL = mm ? (parseInt(mm[1], 10) * 60 + parseInt(mm[2], 10)) : 20 * 60;
    var KEY = "pyquest_boss_deadline_" + pid;

    /* 需要 AC 的 Boss 编程题（不硬编码 b1/b2） */
    var progs = [].slice.call(host.querySelectorAll(".prog[data-bossprog]"))
      .map(function (p) { return p.getAttribute("data-prog-id"); })
      .filter(Boolean);
    /* 需要答对的 Boss 选择题数量（不硬编码 3） */
    var quizNeed = host.querySelectorAll(".quiz[data-bossq]").length;

    /* 补充规则说明：计时是自我挑战，不影响通关；进度存在本机 */
    var tip = document.createElement("div");
    tip.className = "boss-tip";
    tip.textContent = "⏱ 计时仅用于自我挑战，超时不影响通关判定；选择题与编程题进度存在本机，刷新页面不用重做。";
    var hint = host.querySelector(".hint");
    if (hint && hint.parentNode) hint.parentNode.insertBefore(tip, hint.nextSibling);
    else host.insertBefore(tip, host.firstChild);

    var timer = null, left = TOTAL;

    function fmt(s) {
      s = Math.max(0, s);
      var m = Math.floor(s / 60), r = s % 60;
      return m + ":" + (r < 10 ? "0" : "") + r;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function renderLeft() {
      el.textContent = fmt(left);
      el.classList.toggle("low", left > 0 && left <= 300);
    }
    function clearDeadline() { try { localStorage.removeItem(KEY); } catch (e) {} }
    function readDeadline() {
      try {
        var v = parseInt(localStorage.getItem(KEY) || "", 10);
        return isFinite(v) && v > 0 ? v : 0;
      } catch (e) { return 0; }
    }
    function writeDeadline(ts) { try { localStorage.setItem(KEY, String(ts)); } catch (e) {} }

    function startTick() {
      stop();
      timer = setInterval(function () {
        var deadline = readDeadline();
        left = deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
                        : Math.max(0, left - 1);
        if (left <= 0) {
          stop();
          el.textContent = "TIME UP";
          el.classList.remove("low");
          clearDeadline();
          /* 计时结束要给出明确的「可重开」状态，否则按钮一直显示「战斗中…」 */
          btnStart.disabled = false;
          btnStart.textContent = "🚀 重新开战";
          return;
        }
        renderLeft();
      }, 1000);
    }

    function markCleared() {
      stop();
      clearDeadline();
      el.textContent = "CLEARED";
      el.classList.remove("low");
      unlock.classList.add("show");
      btnStart.disabled = true;
      btnStart.textContent = "✅ 已通关";
      btnClaim.disabled = true;
    }

    /* 开战：已有未过期的截止时间戳就续上，否则重新计时 */
    btnStart.addEventListener("click", function () {
      if (timer) return;
      var deadline = readDeadline();
      if (!deadline || deadline <= Date.now()) {
        deadline = Date.now() + TOTAL * 1000;
        writeDeadline(deadline);
      }
      left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      if (left <= 0) {
        left = TOTAL;
        writeDeadline(Date.now() + TOTAL * 1000);
      }
      btnStart.textContent = "⚔ 战斗中…";
      renderLeft();
      startTick();
    });

    /* 通关判定：全部状态从存档读，刷新页面不丢 */
    btnClaim.addEventListener("click", function () {
      if (P.bossCleared()) { markCleared(); return; }
      var st = P.state;
      var progOK = progs.length > 0 && progs.every(function (id) {
        return !!st.acProgs[pid + ":" + id];
      });
      var quizOK = 0;
      host.querySelectorAll(".quiz[data-bossq]").forEach(function (q) {
        var id = q.getAttribute("data-qid");
        if (id && st.quizDone[id]) quizOK++;
      });
      if (progOK && quizOK >= quizNeed) {
        P.clearBoss();
        markCleared();
      } else {
        var miss = [];
        if (!progOK) {
          var leftProg = progs.filter(function (id) { return !st.acProgs[pid + ":" + id]; }).length;
          miss.push("编程题还差 " + leftProg + " 道 AC（共 " + progs.length + " 道）");
        }
        if (quizOK < quizNeed) miss.push("选择题 " + quizOK + "/" + quizNeed + " 全对");
        P.toast("还差：" + miss.join(" · "), "");
      }
    });

    /* 初始状态：已通关直接展示；未通关但有进行中的计时则续上 */
    if (P.bossCleared()) {
      markCleared();
    } else {
      var deadline = readDeadline();
      if (deadline && deadline > Date.now()) {
        left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        btnStart.textContent = "⚔ 战斗中…";
        renderLeft();
        startTick();
      } else {
        if (deadline) clearDeadline();
        renderLeft();
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
