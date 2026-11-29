/* 从页面内联脚本中精确捕获 VP.mount / SP.mount 的配置对象（建议 17 的数据采集端）
   用法: node tools/collect_mounts.js <python-in-motion 根目录> [输出json路径]
   原理: 用 vm + mock 的 VP/SP/document 执行内联脚本，mount 调用会把 cfg 收集下来。
   这样 VP 的 code / steps 永远与页面同步，不需要手工维护第二份数据。 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = process.argv[2] || '.';
const OUT = process.argv[3] || path.join(ROOT, 'data', 'mounts.json');
const pages = fs.readdirSync(ROOT)
  .filter(f => /^m\d+\.html$/.test(f))
  .sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10));
pages.push('demo_player.html', 'demo_sort.html');

const out = {};
for (const p of pages) {
  const s = fs.readFileSync(path.join(ROOT, p), 'utf8');
  const blocks = [...s.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const items = [];
  const fakeEl = () => ({
    style: {}, classList: { add() {}, remove() {}, toggle() {} },
    setAttribute() {}, appendChild() {}, querySelector: () => null, querySelectorAll: () => []
  });
  const sandbox = {
    VP: { mount: (el, cfg) => items.push({ kind: 'vp', cfg }) },
    SP: { mount: (el, cfg) => items.push({ kind: 'sp', cfg }) },
    document: {
      getElementById: () => fakeEl(), querySelector: () => null, querySelectorAll: () => [],
      createElement: () => fakeEl(), addEventListener: () => {},
      readyState: 'complete', body: fakeEl(), head: fakeEl()
    },
    window: { addEventListener: () => {}, PyQuest: undefined },
    console,
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    ResizeObserver: function () { this.observe = () => {}; },
    navigator: { userAgent: '' }, location: { pathname: '/' + p }
  };
  vm.createContext(sandbox);
  for (let i = 0; i < blocks.length; i++) {
    try { vm.runInContext(blocks[i], sandbox); }
    catch (e) { items.push({ kind: 'eval-error', block: i, msg: String(e.message) }); }
  }
  out[p] = items;
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n', 'utf8');
const n = Object.values(out).reduce((a, v) => a + v.filter(x => x.kind === 'vp' || x.kind === 'sp').length, 0);
console.log('[collect] 捕获 ' + n + ' 个播放器配置 -> ' + OUT);
