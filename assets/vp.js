/* ============================================================
 * VP · 可视化执行播放器（变量视角）
 * 用法：VP.mount(容器元素, { title, sub, code:[], steps:[] })
 * steps 每项: { line: 行号或数组, vars: {名:值}, out: [行], note: "解说" }
 * —— 自动跟随页面 --acc 主题色；支持上一步/播放/下一步/调速/重置
 * —— 键盘：← → 切步、空格 播放/暂停、R 重置（容器聚焦时生效）
 * —— 说明：note 是站内作者写死的常量，允许 <b> 等富文本；
 *          title/sub/变量名一律转义或用 textContent，避免注入
 * ============================================================ */
(function () {
  "use strict";
  var CSS_INJECTED = false;
  var CSS = ""
    + ".vp{background:linear-gradient(180deg,var(--bg-1),color-mix(in srgb,var(--bg-1) 90%,var(--bg)));border:1px solid var(--line-2);border-radius:16px;padding:20px 24px;margin:18px 0;position:relative;overflow:hidden}"
    + ".vp::before{content:'';position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,var(--acc),color-mix(in srgb,var(--acc) 25%,transparent) 45%,transparent)}"
    + ".vp-t{font-size:15.5px;font-weight:700;margin-bottom:5px}"
    + ".vp-sub{font-size:12.5px;color:var(--muted);margin-bottom:18px;line-height:1.7}"
    + ".vp-grid{display:grid;grid-template-columns:1.22fr 1fr .88fr;gap:14px}"
    + "@media(max-width:980px){.vp-grid{grid-template-columns:1fr}}"
    + ".vp-pane{background:var(--bg-3);border:1px solid var(--line-2);border-radius:12px;padding:14px 16px;min-height:272px}"
    + ".vp-pane-h{font-size:11px;font-weight:700;letter-spacing:1px;color:var(--muted);margin-bottom:10px}"
    + ".vp-code{font-family:Consolas,monospace;font-size:13.5px;line-height:2.0}"
    + ".vp-cl{padding:0 8px;border-radius:6px;border-left:3px solid transparent;white-space:pre;transition:background .25s,border-color .25s;opacity:.55;overflow-x:auto}"
    + ".vp-cl .ln{color:var(--muted);margin-right:12px;font-size:11px;user-select:none}"
    + ".vp-cl.done{opacity:.8}"
    + ".vp-cl.cur{opacity:1;background:color-mix(in srgb,var(--acc) 14%,transparent);border-left-color:var(--acc);font-weight:700}"
    + ".vp-vars{display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start}"
    + ".vbox{font-family:Consolas,monospace;font-size:13px;border:1.5px solid var(--acc);border-radius:8px;padding:6px 10px;background:var(--bg-1);display:flex;align-items:center;gap:8px;max-width:100%}"
    + ".vbox .vk{color:var(--muted);font-size:12px}"
    + ".vbox .vv{font-weight:700;word-break:break-all}"
    + ".vbox.pop{animation:vpop .45s cubic-bezier(.34,1.56,.64,1)}"
    + ".vbox.flash{animation:vflash .8s ease}"
    + ".vbox.gone{animation:vgone .5s ease forwards}"
    + "@keyframes vpop{0%{opacity:0;transform:scale(.4)}100%{opacity:1;transform:scale(1)}}"
    + "@keyframes vflash{0%{background:color-mix(in srgb,var(--acc) 45%,transparent)}100%{background:var(--bg-1)}}"
    + "@keyframes vgone{100%{opacity:0;transform:scale(.6);filter:grayscale(1)}}"
    + ".vp-out{font-family:Consolas,monospace;font-size:13px;line-height:1.9}"
    + ".vp-out .ol{animation:vpop .3s ease;white-space:pre-wrap}"
    + ".vp-out .cursor{display:inline-block;width:8px;height:15px;background:var(--acc);vertical-align:-2px;animation:vblink .8s step-end infinite}"
    + "@keyframes vblink{50%{opacity:0}}"
    + ".vp-note{margin-top:16px;font-size:14px;line-height:1.75;color:var(--text-2);background:color-mix(in srgb,var(--acc) 9%,transparent);border-left:3px solid var(--acc);border-radius:0 10px 10px 0;padding:12px 16px;min-height:24px}"
    + ".vp-note b{color:var(--acc-2)}"
    + ".vp-ctrl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:14px}"
    + ".vp-btn{background:transparent;border:1px solid var(--line-2);color:var(--text-2);border-radius:8px;padding:7px 14px;font-size:13px;cursor:pointer;transition:all .15s;font-family:inherit}"
    + ".vp-btn:hover{border-color:var(--gold);color:var(--gold)}"
    + ".vp-btn:disabled{opacity:.45;cursor:not-allowed}"
    + ".vp-btn.primary{border-color:var(--acc);color:var(--acc);font-weight:700}"
    + ".vp-btn.primary.on{background:var(--acc);color:#0D1220}"
    + ".vp-prog{margin-left:auto;font-size:12px;color:var(--muted);font-family:Consolas,monospace}";

  function injectCSS() {
    if (CSS_INJECTED) return;
    var s = document.createElement("style");
    s.textContent = CSS;
    document.head.appendChild(s);
    CSS_INJECTED = true;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function mount(el, cfg) {
    if (!el) return;
    /* 重复 mount 先收尾旧实例的定时器，避免多个闭包同时响应一次按键 */
    if (el.__vpCleanup) { try { el.__vpCleanup(); } catch (e) {} }
    cfg = cfg || {};
    injectCSS();
    var CODE = Array.isArray(cfg.code) ? cfg.code : [];
    var STEPS = Array.isArray(cfg.steps) ? cfg.steps : [];
    el.className = "vp";
    el.setAttribute("role", "group");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", (cfg.title || "可视化执行播放器") +
      "：← → 切换步骤，空格 播放/暂停，R 重置");

    /* DOM 骨架：标题 / 副标题走 esc；note 是站内常量，另行用 innerHTML 渲染 */
    el.innerHTML = ""
      + '<div class="vp-t">🎬 ' + esc(cfg.title || "") + '</div>'
      + (cfg.sub ? '<div class="vp-sub">' + esc(cfg.sub) + '</div>' : "")
      + '<div class="vp-grid">'
      + '  <div class="vp-pane"><div class="vp-pane-h">① 代码（高亮 = 这一步执行的行）</div><div class="vp-code"></div></div>'
      + '  <div class="vp-pane"><div class="vp-pane-h">② 变量盒子（实时变化）</div><div class="vp-vars"></div></div>'
      + '  <div class="vp-pane"><div class="vp-pane-h">③ 输出（逐字打出）</div><div class="vp-out" aria-live="polite"></div></div>'
      + '</div>'
      + '<div class="vp-note" aria-live="polite"></div>'
      + '<div class="vp-ctrl">'
      + '  <button class="vp-btn b-prev">⏮ 上一步</button>'
      + '  <button class="vp-btn primary b-play">▶ 自动播放</button>'
      + '  <button class="vp-btn b-next">下一步 ⏭</button>'
      + '  <button class="vp-btn b-speed">速度 1×</button>'
      + '  <button class="vp-btn b-reset">↺ 重置</button>'
      + '  <span class="vp-prog" role="status" aria-live="polite"></span>'
      + '</div>';

    var codeEl = el.querySelector(".vp-code");
    var varsEl = el.querySelector(".vp-vars");
    var outEl = el.querySelector(".vp-out");
    var noteEl = el.querySelector(".vp-note");
    var progEl = el.querySelector(".vp-prog");
    var btnPlay = el.querySelector(".b-play");
    var btnReset = el.querySelector(".b-reset");

    var i = -1, playing = false, timer = null, curVars = {}, typeTimers = [];
    var speeds = [2600, 1300, 650], spIdx = 1, spName = ["0.5×", "1×", "2×"];
    var uid = "vp" + Math.floor(Math.random() * 1e6);

    CODE.forEach(function (c, k) {
      var d = document.createElement("div");
      d.className = "vp-cl";
      d.innerHTML = '<span class="ln">' + (k + 1) + "</span>" + esc(c);
      codeEl.appendChild(d);
    });
    var lines = el.querySelectorAll(".vp-cl");

    /* 没有步骤数据时给可见提示并禁用控制，避免点击触发 undefined */
    if (!STEPS.length) {
      noteEl.textContent = "（这个动画暂无步骤数据，学习内容不受影响）";
      el.querySelectorAll(".vp-btn").forEach(function (b) { b.disabled = true; });
      return;
    }

    function stopTypes() {
      /* 正在打字机的行要立即补全成完整文本，再清 timer，
         否则用户连点「下一步」时前一行会停在半截。 */
      typeTimers.forEach(function (t) { clearInterval(t); clearTimeout(t); }); typeTimers = [];
      Array.prototype.slice.call(outEl.children).forEach(function (row) {
        var f = row.getAttribute("data-full");
        if (f !== null && row.textContent !== f) row.textContent = f;
      });
      Array.prototype.slice.call(outEl.querySelectorAll(".cursor")).forEach(function (c) {
        if (c.parentNode) c.parentNode.removeChild(c);
      });
    }

    /* 变量名可能含引号/中文：用 children 比对 dataset.k，不拼 CSS 选择器 */
    function findBox(k) {
      var found = null;
      Array.prototype.slice.call(varsEl.children).forEach(function (b) {
        if (!found && b.getAttribute("data-k") === k) found = b;
      });
      return found;
    }

    function renderStep(n) {
      var st = STEPS[n];
      if (!st) return;
      var vars = st.vars || {};
      /* 代码高亮：line 可能是 0，而 0 是 falsy，不能用 st.line || [] 兜底 */
      var hi = (st.line === undefined || st.line === null) ? [] : [].concat(st.line);
      lines.forEach(function (l, k) {
        l.classList.remove("cur");
        l.classList.toggle("done", hi.indexOf(k) === -1 && k < Math.max.apply(null, hi.concat([0])));
      });
      hi.forEach(function (k) { if (lines[k]) lines[k].classList.add("cur"); });

      /* 变量 diff：值一律走 textContent，键名走 esc */
      Object.keys(curVars).forEach(function (k) {
        if (!Object.prototype.hasOwnProperty.call(vars, k)) {
          var gone = findBox(k);
          if (gone) {
            gone.classList.remove("pop", "flash"); gone.classList.add("gone");
            setTimeout(function () { gone.parentNode && gone.parentNode.removeChild(gone); }, 500);
          }
          delete curVars[k];
        }
      });
      Object.keys(vars).forEach(function (k) {
        var box = findBox(k);
        if (!box) {
          box = document.createElement("div");
          box.className = "vbox pop " + uid;
          box.setAttribute("data-k", k);
          box.innerHTML = '<span class="vk">' + esc(k) + '</span>=<span class="vv"></span>';
          varsEl.appendChild(box);
          box.querySelector(".vv").textContent = vars[k];
          curVars[k] = String(vars[k]);
        } else if (curVars[k] !== String(vars[k])) {
          box.querySelector(".vv").textContent = vars[k];
          curVars[k] = String(vars[k]);
          box.classList.remove("flash"); void box.offsetWidth;
          box.classList.add("flash");
        }
      });

      /* 输出：全量对齐（回退安全），新行打字机 */
      stopTypes();
      var want = st.out || [];
      while (outEl.children.length > want.length) outEl.removeChild(outEl.lastChild);
      var full = [];
      /* 已有行按内容对齐：某步前面行文本变化时也要更新，不能只按行数截断/追加。
         stopTypes() 已把打字中的行补全，data-full 里存的就是该行完整文本。 */
      Array.prototype.slice.call(outEl.children).forEach(function (r, idx) {
        var w = String(want[idx] == null ? "" : want[idx]);
        if (r.getAttribute("data-full") !== w) {
          r.textContent = w;
          r.setAttribute("data-full", w);
        }
        full.push(w);
      });
      while (full.length < want.length) {
        var text = String(want[full.length] == null ? "" : want[full.length]);
        var row = document.createElement("div"); row.className = "ol";
        row.setAttribute("data-full", text);          /* 记录完整文本，便于中断时补全 */
        outEl.appendChild(row);
        if (text.length) {
          var cursor = document.createElement("span"); cursor.className = "cursor";
          row.appendChild(cursor);
          /* 递归 setTimeout：每次都读当前速度，调速后正在打字的行也跟着变 */
          (function (row, cursor, text) {
            var ci = 0;
            function step() {
              if (!cursor.parentNode) return;
              cursor.insertAdjacentText("beforebegin", text.charAt(ci)); ci++;
              if (ci >= text.length) { row.removeChild(cursor); return; }
              typeTimers.push(setTimeout(step, Math.max(16, speeds[spIdx] / 22)));
            }
            typeTimers.push(setTimeout(step, Math.max(16, speeds[spIdx] / 22)));
          })(row, cursor, text);
        }
        full.push(text);
      }

      noteEl.innerHTML = st.note || "";
      var badge = st.round ? " · " + st.round : "";
      progEl.textContent = "第 " + (n + 1) + " 步 / 共 " + STEPS.length + " 步" + badge;
    }

    function go(n) {
      if (!STEPS.length) return;
      i = Math.max(0, Math.min(STEPS.length - 1, n));
      renderStep(i);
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
      playing = true;
      this.textContent = "⏸ 暂停"; this.classList.add("on");
      go(i + 1);
      timer = setInterval(tick, speeds[spIdx]);
    });
    el.querySelector(".b-next").addEventListener("click", function () { stopPlay(); go(i + 1); });
    el.querySelector(".b-prev").addEventListener("click", function () { stopPlay(); go(i - 1); });
    el.querySelector(".b-speed").addEventListener("click", function () {
      spIdx = (spIdx + 1) % speeds.length;
      this.textContent = "速度 " + spName[spIdx];
      /* 只换节奏，不重新走一步（旧实现 stopPlay + btnPlay.click 会偷偷多前进一步） */
      if (playing) { clearInterval(timer); timer = setInterval(tick, speeds[spIdx]); }
    });
    btnReset.addEventListener("click", function () {
      stopPlay(); i = -1; curVars = {}; stopTypes();
      varsEl.innerHTML = ""; outEl.innerHTML = "";
      lines.forEach(function (l) { l.classList.remove("cur", "done"); });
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

    el.__vpCleanup = function () { clearInterval(timer); stopTypes(); };
    noteEl.innerHTML = "按 <b>下一步</b> 或 <b>自动播放</b> 开始 👇";
  }

  window.VP = { mount: mount };
})();
