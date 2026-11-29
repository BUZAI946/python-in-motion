/* ============================================================
 * Python 动起来 · 判题引擎（Worker 隔离版）
 * - Pyodide 运行在独立工作线程：死循环不会卡死页面，超时可强制中止
 * - 每组用例独立命名空间，stdout / stdin 用后还原
 * - 支持 call 模式与 stdin 模式；测试用例可读 data-tests 或
 *   <script type="application/json" class="tests">
 * - 三 CDN 依次回退；加载失败可重试（loading 会清空）
 * - 代码编辑器支持 Tab 缩进、Shift+Tab 反缩进、恢复初始代码
 * ============================================================ */
(function () {
  "use strict";

  var TIMEOUT_INIT = 90000;   /* 首次加载 Pyodide 允许较慢 */
  var TIMEOUT_RUN = 10000;    /* 单次运行超时，防死循环 */

  /* ---------- 工作线程主体：必须自包含，不得引用外部变量 ---------- */
  function pyWorkerBody() {
    "use strict";
    var CDNS = [
      "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js",
      "https://fastly.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js",
      "https://unpkg.com/pyodide@0.26.2/pyodide.js"
    ];

    /* 判题：逐组用例隔离执行，结果以 JSON 回传 */
    var JUDGE_SRC = [
      "import sys, io, json, traceback",
      "_code = __pq_code__",
      "_res = []",
      "for _t in json.loads(__pq_tests__):",
      "    _old_out, _old_in = sys.stdout, sys.stdin",
      "    try:",
      "        sys.stdout = io.StringIO()",
      "        sys.stdin = io.StringIO(_t.get('stdin', ''))",
      "        _g = {}",
      "        exec(compile(_code, '<user>', 'exec'), _g)",
      "        _out = sys.stdout.getvalue()",
      "        _actual = repr(eval(_t['call'], _g)) if 'call' in _t else _out",
      "        _res.append({'ok': str(_actual).strip() == str(_t.get('expect', '')).strip(),",
      "                     'actual': _actual, 'expect': _t.get('expect', ''), 'cmd': _t.get('call', '')})",
      "    except BaseException:",
      "        _res.append({'ok': False, 'error': traceback.format_exc(limit=2), 'cmd': _t.get('call', '')})",
      "    finally:",
      "        sys.stdout, sys.stdin = _old_out, _old_in",
      "__pq_result__ = json.dumps(_res)"
    ].join("\n");

    /* 示例运行：只收集 stdout */
    var SNIPPET_SRC = [
      "import sys, io, traceback",
      "_old_out, _old_in = sys.stdout, sys.stdin",
      "try:",
      "    sys.stdout = io.StringIO()",
      "    sys.stdin = io.StringIO('')",
      "    _g = {}",
      "    exec(compile(__pq_code__, '<snippet>', 'exec'), _g)",
      "    __pq_result__ = sys.stdout.getvalue()",
      "except BaseException:",
      "    __pq_result__ = '运行错误：' + traceback.format_exc(limit=3)",
      "finally:",
      "    sys.stdout, sys.stdin = _old_out, _old_in"
    ].join("\n");

    var pyodide = null, loading = null;

    function progress(id, text) {
      self.postMessage({ id: id, type: "progress", text: text });
    }

    function attempt(i, id) {
      return new Promise(function (resolve, reject) {
        if (i >= CDNS.length) { reject(new Error("CDN_UNREACHABLE")); return; }
        progress(id, "正在加载 Python 运行时（源 " + (i + 1) + "/" + CDNS.length + "，首次约 10-20 秒）…");
        var url = CDNS[i];
        try { importScripts(url); }
        catch (e) { attempt(i + 1, id).then(resolve, reject); return; }
        if (typeof self.loadPyodide !== "function") {
          attempt(i + 1, id).then(resolve, reject); return;
        }
        self.loadPyodide({ indexURL: url.replace(/pyodide\.js$/, "") })
          .then(resolve, function () { attempt(i + 1, id).then(resolve, reject); });
      });
    }

    function loadPy(id) {
      if (pyodide) return Promise.resolve(pyodide);
      if (loading) return loading;
      /* 关键：任何失败都清空 loading，保证下一次点击能重新尝试 */
      loading = attempt(0, id).then(function (py) {
        pyodide = py; loading = null; return py;
      }, function (e) {
        loading = null; throw e;
      });
      return loading;
    }

    self.onmessage = function (ev) {
      var d = ev.data || {}, id = d.id, type = d.type, p = d.payload || {};
      function done(data) { self.postMessage({ id: id, ok: true, data: data }); }
      function fail(msg) { self.postMessage({ id: id, ok: false, error: String(msg) }); }
      loadPy(id).then(function (py) {
        try {
          py.globals.set("__pq_code__", String(p.code || "").replace(/\r\n/g, "\n"));
          if (type === "judge") {
            py.globals.set("__pq_tests__", JSON.stringify(p.tests || []));
            py.runPython(JUDGE_SRC);
            done(JSON.parse(String(py.globals.get("__pq_result__"))));
          } else if (type === "snippet") {
            py.runPython(SNIPPET_SRC);
            done(String(py.globals.get("__pq_result__")));
          } else {
            done(true);   /* init：只负责把 Pyodide 拉起来 */
          }
        } catch (e) {
          fail((e && e.message) || e);
        }
      }, function (e) {
        fail((e && e.message) || "CDN_UNREACHABLE");
      });
    };
  }

  /* ---------- 主线程：Worker 通道 ---------- */
  var worker = null, workerBroken = false, seq = 0, pending = {}, readyP = null;

  function makeWorker() {
    if (workerBroken) return null;
    if (worker) return worker;
    try {
      /* Blob Worker：本地 file:// 双击打开时也能用，不依赖同源脚本文件 */
      var src = "(" + pyWorkerBody.toString() + ")();";
      var url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
      worker = new Worker(url);
      worker.onmessage = onMsg;
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 3000);
    } catch (e) {
      worker = null;
      workerBroken = true;
    }
    return worker;
  }

  function killWorker() {
    if (worker) { try { worker.terminate(); } catch (e) {} }
    worker = null;
    readyP = null;
    /* 运行时被重置：进度订阅一并作废，否则重新 init 会把历史结果框刷成加载文案 */
    readyDone = false;
    readySubs = [];
    /* 在途请求一并收尾：否则一处超时杀掉 worker 后，其它请求会永远悬挂 */
    Object.keys(pending).forEach(function (id) {
      var p = pending[id];
      clearTimeout(p.timer);
      delete pending[id];
      try { p.reject(new Error("WORKER_KILLED")); } catch (e) {}
    });
  }

  function onMsg(ev) {
    var d = ev.data || {}, p = pending[d.id];
    if (!p) return;
    if (d.type === "progress") { if (p.onProgress) p.onProgress(d.text); return; }
    clearTimeout(p.timer);
    delete pending[d.id];
    if (d.ok) p.resolve(d.data);
    else p.reject(new Error(d.error || "RUN_ERROR"));
  }

  function call(type, payload, timeout, onProgress) {
    return new Promise(function (resolve, reject) {
      var w = makeWorker();
      if (!w) { reject(new Error("NO_WORKER")); return; }
      var id = ++seq;
      var timer = setTimeout(function () {
        delete pending[id];
        killWorker();          /* 超时即终止线程，死循环无处可躲 */
        reject(new Error("TIMEOUT"));
      }, timeout);
      pending[id] = { resolve: resolve, reject: reject, timer: timer, onProgress: onProgress };
      try { w.postMessage({ id: id, type: type, payload: payload }); }
      catch (e) { clearTimeout(timer); delete pending[id]; reject(e); }
    });
  }

  /* readyDone 区分「初始化中」与「已就绪」：已就绪后不再收集订阅，避免闭包无限堆积 */
  var readySubs = [], readyDone = false;
  function ensureReady(onProgress) {
    if (readyP && readyDone) return readyP;   /* 已就绪：直接返回，不再堆积订阅 */
    if (onProgress) readySubs.push(onProgress);
    if (readyP) return readyP;                /* 初始化中：只订阅，不重复 init */
    if (!makeWorker()) {
      readySubs = [];
      return Promise.reject(new Error("NO_WORKER"));
    }
    /* 首次加载期间可能有多个入口同时点击：进度消息广播给所有订阅者 */
    readyP = call("init", {}, TIMEOUT_INIT, function (txt) {
      readySubs.forEach(function (f) { try { f(txt); } catch (e) {} });
    }).then(function (r) {
      readyDone = true; readySubs = []; return r;
    }, function (e) {
      readyDone = false; readySubs = []; readyP = null; throw e;
    });
    return readyP;
  }

  /* ---------- 测试用例读取（兼容两种写法） ---------- */
  function getTests(progEl) {
    var raw = null;
    var js = progEl.querySelector('script[type="application/json"].tests');
    if (js) raw = js.textContent;
    else {
      var ta = progEl.querySelector(".code-editor");
      if (ta) raw = ta.getAttribute("data-tests");
    }
    try {
      var arr = JSON.parse(raw || "[]");
      if (Object.prototype.toString.call(arr) === "[object Array]" && arr.length) return arr;
    } catch (e) { /* 落到下面统一按配置错误处理 */ }
    /* 配置错误绝不伪造空用例：否则「无输出 == 无输出」会白送 AC 与 20 XP */
    return null;
  }

  function errText(err) {
    if (err.message === "TIMEOUT") return "代码运行超时（多半是死循环），已强制中止，检查循环条件再来";
    if (err.message === "CDN_UNREACHABLE") return "网络不通，Python 运行时没加载上";
    if (err.message === "NO_WORKER") return "当前浏览器不支持隔离运行，请用本地服务器打开或部署后访问";
    if (err.message === "WORKER_KILLED") return "另一处判题超时导致运行时重置，请重新提交";
    return "运行异常：" + err.message;
  }

  /* ---------- 判题 ---------- */
  function runJudge(progEl) {
    var ta = progEl.querySelector(".code-editor");
    var btn = progEl.querySelector("[data-judge]");
    var status = progEl.querySelector(".judge-status");
    var grid = progEl.querySelector(".test-grid");
    if (!ta || !btn || !status || !grid) return;

    grid.innerHTML = "";      /* 每次提交先清旧结果，避免堆积 */
    var tests = getTests(progEl);
    if (!tests) {
      status.className = "judge-status wa";
      status.textContent = "⚠ 题目测试用例配置错误，本题暂不计分（学习内容不受影响）";
      return;
    }
    var code = ta.value;
    var pts = parseInt(progEl.getAttribute("data-pts") || "20", 10);
    var pid = progEl.getAttribute("data-prog-id") || "p";
    btn.disabled = true;
    status.className = "judge-status";
    status.textContent = "正在启动 Python 运行时（首次约 10-20 秒）…";

    ensureReady(function (txt) { status.textContent = txt; })
      .then(function () {
        status.textContent = "判题中…";
        return call("judge", { code: code, tests: tests }, TIMEOUT_RUN);
      })
      .then(function (results) {
        if (!Array.isArray(results) || !results.length) {
          status.textContent = "❌ 判题返回空结果，本题暂不计分";
          status.className = "judge-status wa";
          btn.disabled = false;
          return;
        }
        var passed = 0;
        results.forEach(function (r, i) {
          if (r.ok) passed++;
          var row = document.createElement("div");
          row.className = "test-row " + (r.ok ? "pass" : "fail");
          var left = document.createElement("span");
          left.textContent = "用例 " + (i + 1) + (r.cmd ? " · " + r.cmd : "");
          var right = document.createElement("span");
          right.textContent = r.ok ? "PASS" : (r.error ? "RE" : "FAIL");
          row.appendChild(left);
          row.appendChild(right);
          if (!r.ok) {
            row.title = r.error ? ("运行错误：" + r.error)
                                : ("输出 " + r.actual + " ≠ 期望 " + r.expect);
          }
          grid.appendChild(row);
        });
        if (passed === results.length) {
          status.textContent = "✅ AC · " + passed + "/" + results.length + " 组用例全过 · +" + pts + " XP";
          status.className = "judge-status ac";
          var P = window.PyQuest;
          if (P && !P.state.acProgs[P.pageId() + ":" + pid]) {
            P.state.acProgs[P.pageId() + ":" + pid] = true;
            P.save();
            P.addXP(pts, "编程题 AC");
          }
        } else {
          status.textContent = "❌ WA · " + passed + "/" + results.length + " · 修修改改再来";
          status.className = "judge-status wa";
        }
        btn.disabled = false;
      })
      .catch(function (err) {
        status.textContent = "⚠ " + errText(err) + "。学习和看动画不受影响，联网后刷新即可重试。";
        status.className = "judge-status wa";
        btn.disabled = false;
      });
  }

  /* ---------- 代码示例运行（只看输出） ---------- */
  function runSnippet(btn) {
    var box = btn.closest(".code");
    if (!box) return;
    var pre = box.querySelector("pre");
    var out = box.querySelector(".code-out");
    if (!pre || !out) return;
    var code = pre.getAttribute("data-src") || pre.textContent;
    btn.disabled = true;
    btn.textContent = "运行中…";
    out.classList.add("show");
    out.classList.remove("flash");
    out.style.borderLeftColor = "var(--info)";
    out.textContent = "（Python 正在跑这段代码…）";

    ensureReady(function (txt) { out.textContent = txt; })
      .then(function () { return call("snippet", { code: code }, TIMEOUT_RUN); })
      .then(function (r) {
        out.textContent = String(r).trim() || "（没有输出——代码里没有 print）";
        out.style.borderLeftColor = "";
        out.classList.remove("flash"); void out.offsetWidth; out.classList.add("flash");
        btn.disabled = false;
        btn.textContent = "▶ 运行";
      })
      .catch(function (err) {
        out.textContent = err.message === "TIMEOUT"
          ? "» 运行超时（可能有死循环），已中止"
          : "» " + errText(err) + "（学习内容不受影响）";
        out.style.borderLeftColor = "";
        btn.disabled = false;
        btn.textContent = "▶ 运行";
      });
  }

  /* ---------- 编辑器增强 ---------- */
  /* 多行缩进纯算法：抽出来便于回归测试，不触碰 DOM。
     修掉三类边界：前导换行 + 光标在绝对开头、多行选区里的空行、选区结束落在新行行首。 */
  function indentText(v, s, en, shift) {
    /* s=0 时不能给 lastIndexOf 传 -1（JS 会当成 0），否则前导换行被重复 */
    var lineStart = s > 0 ? v.lastIndexOf("\n", s - 1) + 1 : 0;
    var lineEnd = v.indexOf("\n", en);
    if (lineEnd < 0) lineEnd = v.length;
    /* 选区结束正好落在下一行行首时，该行不参与缩进 */
    if (en > lineStart && v.charAt(en - 1) === "\n" && en <= lineEnd) lineEnd = en - 1;
    if (lineEnd < lineStart) lineEnd = lineStart;
    var lines = v.slice(lineStart, lineEnd).split("\n");
    var delta = 0, firstDelta = 0;
    if (shift) {
      lines = lines.map(function (ln, idx) {
        var m = ln.match(/^ {1,4}/);
        var cut = m ? m[0].length : 0;
        if (idx === 0) firstDelta = -cut;
        delta -= cut;
        return ln.slice(cut);
      });
    } else {
      lines = lines.map(function (ln, idx) {
        /* 多行选区里的纯空行不注入尾随空格；单行（含空行）照常缩进 */
        if (ln === "" && lines.length > 1) return ln;
        if (idx === 0) firstDelta = 4;
        delta += 4;
        return "    " + ln;
      });
    }
    var ns = Math.max(lineStart, s + firstDelta);
    return {
      value: v.slice(0, lineStart) + lines.join("\n") + v.slice(lineEnd),
      selStart: ns,
      selEnd: Math.max(ns, en + delta)
    };
  }

  function bindEditors() {
    document.querySelectorAll(".code-editor").forEach(function (ta) {
      if (ta.getAttribute("data-init") === null) ta.setAttribute("data-init", ta.value);
      ta.spellcheck = false;
      ta.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        e.preventDefault();
        var r = indentText(this.value, this.selectionStart, this.selectionEnd, e.shiftKey);
        this.value = r.value;
        this.selectionStart = r.selStart;
        this.selectionEnd = r.selEnd;
      });
    });
    document.querySelectorAll(".prog").forEach(function (p) {
      var bar = p.querySelector(".judge-bar");
      if (!bar || bar.querySelector("[data-restore]")) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "submit-btn";
      b.setAttribute("data-restore", "");
      b.textContent = "↺ 恢复初始代码";
      b.style.cssText = "background:transparent;color:var(--text-2);border:1px solid var(--line-2)";
      bar.appendChild(b);
      b.addEventListener("click", function () {
        var ta = p.querySelector(".code-editor");
        if (ta) { ta.value = ta.getAttribute("data-init") || ""; ta.focus(); }
      });
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    /* 判题状态 / 代码输出 / 用例结果对屏幕阅读器播报：一处覆盖全站反馈容器 */
    document.querySelectorAll(".judge-status, .code-out, .test-grid").forEach(function (el) {
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
    });
    document.addEventListener("click", function (ev) {
      var t = ev.target;
      if (!t || !t.matches) return;
      if (t.matches("[data-judge]")) { runJudge(t.closest(".prog")); return; }
      if (t.matches(".run-btn")) { runSnippet(t); return; }
    });
    bindEditors();
    if (/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
      document.querySelectorAll(".prog").forEach(function (p) {
        p.insertAdjacentHTML("afterbegin",
          '<div class="box box-warn" style="margin-top:0">📱 手机端建议先看题想思路，编程题在电脑上写更顺手。</div>');
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
