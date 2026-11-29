
/* ===== 0.1 执行动画：print 三连 ===== */
VP.mount(document.getElementById("vp01"), {
  title: "print：程序开口说话",
  sub: "看点：Python 从上往下一行行执行；print 说出去的内容不进变量盒子",
  code: [
    'print("Hello, Python!")',
    'print("我在学 Python")',
    'print("今年", 2026)'
  ],
  steps: [
    { line: 0, vars: {}, out: ['Hello, Python!'], note: '第 1 行执行完：<b>Hello, Python!</b> 被端上输出区。注意它<b>没有进任何变量盒子</b>——print 说出去就完事了。' },
    { line: 1, vars: {}, out: ['Hello, Python!', '我在学 Python'], note: '第 2 行执行完：第二句也打出去了。Python 就这样<b>从上往下一行一行执行</b>。' },
    { line: 2, vars: {}, out: ['Hello, Python!', '我在学 Python', '今年 2026'], note: '第 3 行执行完：逗号 = <b>空格连接</b>，一次输出多个东西 →「今年 2026」。程序结束 ✔ 变量区始终是空的——print 只管说，不管存。' }
  ]
});

/* ===== 0.2 执行动画：盒子换值 ===== */
VP.mount(document.getElementById("vp02"), {
  title: "盒子换值：变量随时可以倒掉重装",
  sub: "看点：等号 = 是「装进去」不是「相等」；score = score + 2 先算右边再装回",
  code: [
    'score = 95',
    'score = 98',
    'score = score + 2',
    'name = score',
    'print(name)'
  ],
  steps: [
    { line: 0, vars: { score: '95' }, out: [], note: '第 1 行执行完：<b>score 盒子创建</b>，装入 95。= 不是"相等"，是<b>"先算右边，再装进左边的盒子"</b>。' },
    { line: 1, vars: { score: '98' }, out: [], note: '第 2 行执行完：95 被<b>倒掉</b>，装 98。盒子还是那个盒子（标签不变），内容随时可换。' },
    { line: 2, vars: { score: '100' }, out: [], note: '第 3 行是重点：<b>先算右边</b> 98+2=100，<b>再装回盒子</b>。"自我更新"是计数器、累加的根基。' },
    { line: 3, vars: { score: '100', name: '100' }, out: [], note: '第 4 行执行完：name 盒子创建，<b>复制</b>了一份 100（两个盒子各自独立，改 name 不影响 score）。' },
    { line: 4, vars: { score: '100', name: '100' }, out: ['100'], note: '第 5 行执行完：print(name) → <b>100</b>。程序结束 ✔' }
  ]
});

/* ===== 0.3 执行动画：类型与转换 ===== */
VP.mount(document.getElementById("vp03"), {
  title: "类型与转换：'3' 和 3 是两种生物",
  sub: "看点：字符串带引号、数字不带；int() 才能把 '3' 变成能算的 3",
  code: [
    'a = "3"',
    'b = int(a)',
    'c = float("3.5")',
    'd = str(99)',
    'print(b + 1, c, d + "分")'
  ],
  steps: [
    { line: 0, vars: { a: '"3"（字符串）' }, out: [], note: '第 1 行执行完：<b>a 盒子创建</b>：装的是字符串 "3"——看盒子里的引号！它是"长得像数字的文字"，不能参与算术。' },
    { line: 1, vars: { a: '"3"（字符串）', b: '3（整数）' }, out: [], note: '第 2 行执行完：int(a) 把字符串 "3" <b>锻造</b>成真正的整数 3 装进 b。现在 b 能参与算术了。' },
    { line: 2, vars: { a: '"3"（字符串）', b: '3（整数）', c: '3.5（浮点）' }, out: [], note: '第 3 行执行完：float("3.5") 同理，变浮点数 3.5。' },
    { line: 3, vars: { a: '"3"（字符串）', b: '3（整数）', c: '3.5（浮点）', d: '"99"（字符串）' }, out: [], note: '第 4 行执行完：反过来 str(99)：数字 99 变字符串 "99"（又带上引号了）。<b>四种类型各回各家</b>。' },
    { line: 4, vars: { a: '"3"（字符串）', b: '3（整数）', c: '3.5（浮点）', d: '"99"（字符串）' }, out: ['4 3.5 99分'], note: '第 5 行执行完：b+1=4（数字加数字）；d+"分" 是字符串拼接 →「99分」。程序结束 ✔ 类型不同，玩法不同——这就是本节的核心。' }
  ]
});

/* ===== 0.4 执行动画：短路求值 ===== */
VP.mount(document.getElementById("vp04"), {
  title: "地板除 + 短路求值：Python 的两个冷知识",
  sub: "看点：-10 // 3 是 -4 不是 -3；False and 1/0 连算都不算（否则早炸了）",
  code: [
    'print(10 // 3, -10 // 3)',
    'print(10 % 3, 2 ** 4)',
    'x = False and 1 / 0',
    'y = True or 1 / 0',
    'print(x, y)'
  ],
  steps: [
    { line: 0, vars: {}, out: ['3 -4'], note: '第 1 行执行完：10//3 = <b>3</b> 没争议；但 -10//3 = <b>-4</b> 不是 -3！<b>往小的方向取整</b>，不是"去掉小数"（-3.33 → -4）。' },
    { line: 1, vars: {}, out: ['3 -4', '1 16'], note: '第 2 行执行完：% 是余数：10 = 3×3 + 1；** 是幂：2 的 4 次方 = 16。' },
    { line: 2, vars: { x: 'False' }, out: ['3 -4', '1 16'], note: '第 3 行精彩了：and 左边已是 False，<b>右边看都不看</b>——1/0 没执行（否则这里就 ZeroDivisionError 炸了）。x = False。这就是<b>短路求值</b>。' },
    { line: 3, vars: { x: 'False', y: 'True' }, out: ['3 -4', '1 16'], note: '第 4 行同理：or 见 True 就短路，右边 1/0 同样被跳过。y = True。' },
    { line: 4, vars: { x: 'False', y: 'True' }, out: ['3 -4', '1 16', 'False True'], note: '第 5 行执行完：输出 <b>False True</b>，程序结束 ✔ 记住：and 见 False 就短路，or 见 True 就短路。' }
  ]
});

