
/* ===== 3.1 执行动画：函数机器 ===== */
VP.mount(document.getElementById("vp31"), {
  title: "函数机器：r = add(3, 5) 调用一次的完整旅程",
  sub: "看点：定义≠执行；参数装进函数的临时盒子；return 端出去后局部盒子当场销毁",
  code: [
    'def add(a, b):',
    '    return a + b',
    'r = add(3, 5)',
    'print(r + 1)'
  ],
  steps: [
    { line: 0, vars: {}, out: [], note: '第 1 行执行完：<b>def 只是登记菜谱</b>——此刻函数体一行都没执行（记在本子上而已）。' },
    { line: 2, vars: {}, out: [], note: '第 3 行执行：报菜名 <b>r = add(3, 5)</b>！程序<b>跳进函数</b>——外面先暂停等你。' },
    { line: 1, vars: { a: '3', b: '5' }, out: [], note: '跳进第 2 行：备食材——3、5 装进函数<b>自己的临时盒子</b> a、b。这些盒子只活在函数执行期间。' },
    { line: 1, vars: { a: '3', b: '5' }, out: [], note: '第 2 行执行完：return a + b → 算出 <b>8</b>。return 一出手，函数立刻结束。' },
    { line: 2, vars: { r: '8' }, out: [], note: '回到第 3 行：8 放回调用处，<b>r 接住</b>。<b>a、b 盒子当场销毁</b>（变灰消失）——这就是局部变量。' },
    { line: 3, vars: { r: '8' }, out: ['9'], note: '第 4 行执行完：print(r + 1) → <b>9</b>。return 的值能接着用——这就是 return 和 print 的区别。程序结束 ✔' }
  ]
});

/* ===== 3.2 执行动画：参数四式 ===== */
VP.mount(document.getElementById("vp32"), {
  title: "参数四式：位置、默认、*args、**kwargs",
  sub: "看点：y 不传就用备用值 10；多传的 3、4 被 *args 打包成元组",
  code: [
    'def f(x, y=10, *args):',
    '    return x + y + sum(args)',
    'print(f(1))',
    'print(f(1, 2, 3, 4))'
  ],
  steps: [
    { line: 0, vars: {}, out: [], note: '第 1 行执行完：<b>菜谱登记</b>——x 必填；y 有默认值 10；*args 来多少收多少。' },
    { line: 2, vars: { x: '1', y: '10', args: '()' }, out: [], note: '第 3 行调用 f(1)：只传了 x=1 → <b>y 没传，用备用值 10</b>；args 没东西 → 空元组 ()。' },
    { line: 1, vars: { x: '1', y: '10', args: '()' }, out: [], note: '跳进第 2 行执行完：return 1 + 10 + 0 = <b>11</b>。' },
    { line: 2, vars: { x: '1', y: '10', args: '()' }, out: ['11'], note: '回到第 3 行：print 打出 <b>11</b>。' },
    { line: 3, vars: { x: '1', y: '2', args: '(3, 4)' }, out: ['11'], note: '第 4 行调用 f(1, 2, 3, 4)：x=1；y 被传成 2；<b>多出来的 3、4 被 *args 打包成元组</b> (3, 4)。' },
    { line: 1, vars: { x: '1', y: '2', args: '(3, 4)' }, out: ['11'], note: '跳进第 2 行执行完：return 1 + 2 + (3+4) = <b>10</b>。' },
    { line: 3, vars: { x: '1', y: '2', args: '(3, 4)' }, out: ['11', '10'], note: '回到第 4 行：print 打出 <b>10</b>。程序结束 ✔ 四式各司其职：必填、备用、收尾、报名（**kwargs 同理变字典）。' }
  ]
});

/* ===== 3.3 执行动画：作用域 ===== */
VP.mount(document.getElementById("vp33"), {
  title: "全局盒子 vs 局部盒子：函数里能读不能改",
  sub: "看点：函数里读全局不用声明；想改必须 global；局部盒子函数一结束就销毁",
  code: [
    'count = 0',
    'def bump():',
    '    global count',
    '    count += 1',
    'bump()',
    'bump()',
    'print(count)'
  ],
  steps: [
    { line: 0, vars: { count: '0' }, out: [], note: '第 1 行执行完：<b>count 全局盒子创建</b> = 0。规则：函数里<b>读</b>全局随便读；<b>改</b>全局必须先 global 声明。' },
    { line: 3, vars: { count: '0' }, out: [], note: '调用 bump() → 跳进函数：看到 <b>global count</b> 声明「我要改的是全局那个盒子，不是新建局部盒子」。' },
    { line: 3, vars: { count: '1' }, out: [], note: '第 4 行执行完：count += 1 → <b>全局盒子被改写成 1</b>（闪了一下）。没写 global 的话这里会炸 UnboundLocalError。' },
    { line: 4, vars: { count: '1' }, out: [], note: '回到第 5 行，第一次 bump() 调用结束。' },
    { line: 5, vars: { count: '2' }, out: [], note: '第 6 行第二次 bump() 执行完：1 + 1 = <b>2</b>。同一个全局盒子，一直攒。' },
    { line: 6, vars: { count: '2' }, out: ['2'], note: '第 7 行执行完：print(count) → <b>2</b>。程序结束 ✔ 对比：函数里的局部变量（如参数 a、b）一 return 就销毁，全局盒子全程都在。' }
  ]
});

/* ===== 3.4 执行动画：三剑客流水线 ===== */
VP.mount(document.getElementById("vp34"), {
  title: "三剑客流水线：map 加工、filter 挑货、zip 配对",
  sub: "看点：map/filter 配 lambda 一行顶一个 for；zip 遇短就停",
  code: [
    'xs = [1, 2, 3, 4]',
    'print(list(map(lambda v: v * 2, xs)))',
    'print(list(filter(lambda v: v % 2 == 0, xs)))',
    'print(list(zip("ab", xs)))'
  ],
  steps: [
    { line: 0, vars: { xs: '[1, 2, 3, 4]' }, out: [], note: '第 1 行执行完：<b>xs 盒子创建</b>，[1, 2, 3, 4] 送上传送带。' },
    { line: 1, vars: { xs: '[1, 2, 3, 4]' }, out: ['[2, 4, 6, 8]'], note: '第 2 行执行完：<b>map + lambda</b> —— 对每个 v 做 v*2 → [2, 4, 6, 8]。map 只加工不挑货（省一个 for 循环）。' },
    { line: 2, vars: { xs: '[1, 2, 3, 4]' }, out: ['[2, 4, 6, 8]', '[2, 4]'], note: '第 3 行执行完：<b>filter + lambda</b> —— 留下判断为真的 → 只有偶数 [2, 4]。' },
    { line: 3, vars: { xs: '[1, 2, 3, 4]' }, out: ['[2, 4, 6, 8]', '[2, 4]', "[('a', 1), ('b', 2)]"], note: '第 4 行执行完：<b>zip 拉链配对</b> —— "ab" 和 xs 按位配 → [(a,1), (b,2)]。注意 <b>3、4 被扔了</b>——zip 遇短就停。程序结束 ✔' }
  ]
});

