/* ============================================================
 * Python 动起来 · 运行时统一代码着色（建议 18）
 * - 单遍词法扫描：注释 / 字符串（含三引号）/ 数字 / 关键字 / 内置函数
 * - 渐进增强：只处理 .code pre；页面里手写的 <span> 保留作无 JS 兜底
 * - 硬不变量：着色前后 pre.textContent 必须完全一致（judge.js 靠它取源码），
 *   不一致就整块跳过、保留原样，绝不破坏「运行代码」功能
 * - 幂等：data-hl="1" 标记，重复执行不会二次包裹
 * ============================================================ */
(function () {
  "use strict";

  var KW = /^(?:for|in|if|elif|else|while|def|return|import|from|as|and|or|not|True|False|None|class|with|try|except|finally|raise|lambda|global|nonlocal|yield|pass|break|continue|is|del|assert|async|await|match|case)\b/;
  var FN = /^(?:print|int|float|str|bool|type|len|range|list|dict|set|tuple|sorted|sum|max|min|abs|round|open|input|enumerate|zip|map|filter|isinstance|repr|format|super|object|any|all|iter|next|reversed|id|hash|chr|ord|bin|hex|oct|divmod|pow|staticmethod|classmethod|property|setattr|getattr|hasattr|vars|dir|eval|exec|compile|globals|locals|bytes|bytearray|complex|frozenset|slice)\b/;

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function norm(s) { return s.replace(/\r\n/g, "\n").replace(/\r/g, "\n"); }
  /* 中文标识符归入同一个 token，避免中文里的 ASCII 数字被误当数字着色 */
  var IM;
  try { IM = new RegExp("^[\\p{L}_][\\p{L}\\p{N}_]*", "u"); }
  catch (e) { IM = /^[A-Za-z_][A-Za-z0-9_]*/; }
  function wrap(cls, text) {
    return '<span class="' + cls + '">' + esc(text) + "</span>";
  }

  function colorize(src) {
    var out = "", i = 0, n = src.length;
    while (i < n) {
      var c = src.charAt(i);

      /* ① 注释：# 到行尾 */
      if (c === "#") {
        var j = src.indexOf("\n", i);
        if (j < 0) j = n;
        out += wrap("c", src.slice(i, j));
        i = j;
        continue;
      }

      /* ② 字符串：单/双引号、三引号，处理反斜杠转义 */
      if (c === '"' || c === "'") {
        var q = c;
        var delim = src.substr(i, 3) === q + q + q ? q + q + q : q;
        var k = i + delim.length;
        while (k < n) {
          if (src.charAt(k) === "\\") {
            k += (src.charAt(k + 1) === "\r" && src.charAt(k + 2) === "\n") ? 3 : 2;
            continue;
          }
          if (src.substr(k, delim.length) === delim) { k += delim.length; break; }
          k++;
        }
        out += wrap("s", src.slice(i, k));
        i = k;
        continue;
      }

      /* ②b 字符串前缀 f/r/b/u：前缀与引号合成一个 token，
         f-string 的花括号不再被拆成普通字符 */
      if (/[A-Za-z]/.test(c)) {
        var pm = /^[frbuFRBU]{1,2}(?=["'])/.exec(src.slice(i));
        if (pm) {
          var plen = pm[0].length, q2 = src.charAt(i + plen);
          var d2 = src.substr(i + plen, 3) === q2 + q2 + q2 ? q2 + q2 + q2 : q2;
          var k2 = i + plen + d2.length;
          while (k2 < n) {
            if (src.charAt(k2) === "\\") {
              k2 += (src.charAt(k2 + 1) === "\r" && src.charAt(k2 + 2) === "\n") ? 3 : 2;
              continue;
            }
            if (src.substr(k2, d2.length) === d2) { k2 += d2.length; break; }
            k2++;
          }
          out += wrap("s", src.slice(i, k2));
          i = k2;
          continue;
        }
      }

      /* ③ 数字 */
      if (c >= "0" && c <= "9") {
        var nm = /^[0-9]+(?:\.[0-9]+)?/.exec(src.slice(i));
        var num = nm ? nm[0] : c;
        out += wrap("n", num);
        i += num.length;
        continue;
      }

      /* ④ 标识符：关键字 / 内置函数 / 普通名 */
      if (IM.test(c)) {
        var im = IM.exec(src.slice(i));
        var word = im[0];
        var cls = KW.test(word) ? "k" : (FN.test(word) ? "f" : "");
        out += cls ? wrap(cls, word) : esc(word);
        i += word.length;
        continue;
      }

      /* ⑤ 其余（含中文、运算符、空白、换行）逐字输出 */
      out += esc(c);
      i++;
    }
    return out;
  }

  function boot() {
    var pres = document.querySelectorAll(".code pre");
    pres.forEach(function (pre) {
      if (pre.getAttribute("data-hl") === "1") return;
      var before = pre.textContent;
      var src = norm(before);
      /* 含 CR 时浏览器 fragment parsing 会把 \r 归一成 \n，着色必然改变
         textContent，直接跳过并保留手写 <span> 兜底 */
      if (src !== before) return;
      var html = colorize(src);
      /* <pre> 的 innerHTML 会吞掉首个换行，补一个前导换行抵消 */
      if (src.charAt(0) === "\n") html = "\n" + html;
      /* 安全网：先在游离节点里验证纯文本不变，再替换真实 DOM */
      var probe = document.createElement("pre");
      probe.innerHTML = html;
      if (norm(probe.textContent) !== src) return;
      pre.innerHTML = html;
      pre.setAttribute("data-hl", "1");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
