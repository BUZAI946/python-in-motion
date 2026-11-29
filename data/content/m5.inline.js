
/* ===== 5.1 执行动画：生成器传送带 ===== */
VP.mount(document.getElementById("vp51"), {
  title: "生成器传送带：next 一次出一盘",
  sub: "看点：yield 后函数就地冻结，a、b 封存原地不动；下次 next 从 yield 的下一行继续",
  code: [
    'def gen():',
    '    a, b = 0, 1',
    '    while True:',
    '        yield a',
    '        a, b = b, a + b',
    'g = gen()',
    'print(next(g), next(g), next(g))'
  ],
  steps: [
    { line: 5, vars: { g: '生成器（冻结中）' }, out: [], note: '第 6 行执行完：gen() <b>只是造了条传送带</b>——函数体一行都没跑（对比普通函数：一调用就跑）。g 盒子装着开关，此刻处于"冻结"状态。' },
    { line: 1, vars: { g: '生成器', a: '0', b: '1' }, out: [], note: '第一次 next(g) → 跳进函数第 2 行执行完：解冻！a、b 装盒（0 和 1）。' },
    { line: 3, vars: { g: '生成器', a: '0', b: '1' }, out: [], note: '第 4 行执行：<b>yield a → 端出 0</b>，然后函数<b>就地冻结</b>：a、b 原地封存，等下一次 next 再解冻。' },
    { line: 4, vars: { g: '生成器', a: '1', b: '1' }, out: [], note: '第二次 next：从 yield 的<b>下一行</b>继续跑 → a, b = 1, 1（斐波那契往后推）。' },
    { line: 3, vars: { g: '生成器', a: '1', b: '1' }, out: [], note: '又到第 4 行 yield → <b>端出 1</b>，再次冻结。' },
    { line: 4, vars: { g: '生成器', a: '1', b: '2' }, out: [], note: '第三次 next：解冻继续 → a, b = 1, 2。' },
    { line: 6, vars: { g: '生成器', a: '1', b: '2' }, out: ['0 1 1'], note: '回到第 7 行执行完：三个 next 的结果一次 print 出来 <b>0 1 1</b>。程序结束 ✔ 要一盘做一盘——生成器永远不会提前把整个序列算完，一亿个数也不撑内存。' }
  ]
});

/* ===== 5.2 执行动画：闭包自带行李 ===== */
VP.mount(document.getElementById("vp52"), {
  title: "闭包：函数出厂时自带行李",
  sub: "看点：外函数执行完 n 本该销毁，却被内函数打包带走；两次调用各揣各的 n，互不干扰",
  code: [
    'def make_adder(n):',
    '    def add(x):',
    '        return x + n',
    '    return add',
    'add5 = make_adder(5)',
    'add9 = make_adder(9)',
    'print(add5(10), add9(10))'
  ],
  steps: [
    { line: 4, vars: { n: '5' }, out: [], note: '第 5 行执行：调用 make_adder(5) → 进函数，参数 n=5 装盒。函数内部还定义了 add(x)——它自己没算过任何东西。' },
    { line: 4, vars: { n: '5', add5: '闭包 add（兜里装着 n=5）' }, out: [], note: '第 5 行执行完：return add 把内函数<b>连同它出生环境里的 n</b> 一起交出去，add5 接住。按理 n 该销毁了——但它被<b>打包带走</b>了，这就是闭包。' },
    { line: 5, vars: { add5: '闭包 add（n=5）', n: '9' }, out: [], note: '第 6 行执行：第二次调用 make_adder(9) → <b>新的 n 盒子</b> = 9。两个闭包各揣各的，互不打架。' },
    { line: 5, vars: { add5: '闭包 add（n=5）', add9: '闭包 add（兜里装着 n=9）' }, out: [], note: '第 6 行执行完：add9 接住第二个闭包。现在手里两个"加号函数"：一个永远 +5，一个永远 +9。' },
    { line: 6, vars: { add5: '闭包 add（n=5）', add9: '闭包 add（n=9）' }, out: ['15 19'], note: '第 7 行执行完：add5(10) = 10+5 = <b>15</b>；add9(10) = 10+9 = <b>19</b>。程序结束 ✔ 闭包 = 函数 + 它记住的环境，是装饰器、工厂函数的地基。' }
  ]
});

/* ===== 5.3 执行动画：装饰器洋葱 ===== */
VP.mount(document.getElementById("vp53"), {
  title: "装饰器：@shout 套上之后调用发生什么",
  sub: "看点：@shout 等价 greet = shout(greet)——名字没变，内容换成了 wrapper；调用先过包装层再进核心",
  code: [
    'def shout(func):',
    '    def wrapper(s):',
    '        return func(s).upper() + "!"',
    '    return wrapper',
    '@shout',
    'def greet(name):',
    '    return "hi, " + name',
    'print(greet("bob"))'
  ],
  steps: [
    { line: 4, vars: { greet: '原始 greet（还没被包装）' }, out: [], note: '第 5 行 @shout：它<b>不是注解、不是注释</b>，是一条赋值语句——等价于 greet = shout(greet)。此刻 greet 还是那个朴素的「hi, + 名字」函数。' },
    { line: 4, vars: { greet: '包装版 wrapper', func: '原 greet（被 wrapper 记住）' }, out: [], note: '第 5 行执行完（装饰完成）：原函数作为食材递给 shout，拿回来的是 <b>wrapper</b>，还用 greet 这个名字挂着——<b>名字没变，内容换了</b>。' },
    { line: 7, vars: { greet: '包装版 wrapper', func: '原 greet', s: '"bob"' }, out: [], note: '第 8 行执行：调用 greet("bob")，实际执行的是 <b>wrapper("bob")</b>——参数 s 装盒。' },
    { line: 2, vars: { greet: '包装版 wrapper', func: '原 greet', s: '"bob"', 加工结果: '"HI, BOB!"' }, out: [], note: '跳进 wrapper，第 3 行执行完：先调原函数 func(s) → "hi, bob"，再 <b>.upper() + "!" 加工</b> → "HI, BOB!"。原函数一个字没改。' },
    { line: 7, vars: { greet: '包装版 wrapper', func: '原 greet', s: '"bob"', 加工结果: '"HI, BOB!"' }, out: ['HI, BOB!'], note: '回到第 8 行：结果交还给调用方 <b>HI, BOB!</b>。程序结束 ✔ 装饰器 = 不改原函数，套一层加工——计时、日志、缓存全靠这套路。' }
  ]
});

/* ===== 5.4 执行动画：自定义 with ===== */
VP.mount(document.getElementById("vp54"), {
  title: "房卡原理：进门、干活、出门",
  sub: "看点：with 块进门自动调 __enter__、出门自动调 __exit__——输出顺序说明一切",
  code: [
    'class Tag:',
    '    def __enter__(self):',
    '        print("<html>")',
    '        return self',
    '    def __exit__(self, *e):',
    '        print("</html>")',
    'with Tag():',
    '    print("内容")'
  ],
  steps: [
    { line: 6, vars: { 当前对象: 'Tag 实例' }, out: [], note: '第 7 行 with Tag()：先造出对象，然后<b>自动调它的 __enter__()</b>——这就是"插房卡进门"。' },
    { line: 2, vars: { 当前对象: 'Tag 实例' }, out: ['<html>'], note: '跳进第 3 行执行完（__enter__ 内部）：打出 &lt;html&gt;。它的返回值交给 as 后面的变量（这里没写 as，用不上）。' },
    { line: 7, vars: { 当前对象: 'Tag 实例' }, out: ['<html>', '内容'], note: '第 8 行执行完（with 块内）：打出「内容」。' },
    { line: 5, vars: { 当前对象: 'Tag 实例' }, out: ['<html>', '内容', '</html>'], note: '块结束，第 6 行执行完：<b>自动调 __exit__()</b>——"拔卡退房"，打出 &lt;/html&gt;。' },
    { line: 5, vars: { 当前对象: 'Tag 实例' }, out: ['<html>', '内容', '</html>'], note: '顺序记牢：<b>进门 → 干活 → 出门</b>。<b>__exit__ 雷打不动必执行</b>——哪怕块里炸了，它也先关门再抛异常（这就是 M4 里"with 保证 close"的原理）。程序结束 ✔' }
  ]
});

