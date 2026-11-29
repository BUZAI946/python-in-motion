
/* ===== 2.1 执行动画：列表 CRUD ===== */
VP.mount(document.getElementById("vp21"), {
  title: "列表 CRUD：车厢随时挂、随时摘",
  sub: "看点：append 尾部加、pop 拿走有返回值、下标直接改——列表和字符串最大的区别：随便改",
  code: [
    'xs = [3, 7]',
    'xs.append(5)',
    'xs[0] = 99',
    'last = xs.pop()',
    'print(xs, last)'
  ],
  steps: [
    { line: 0, vars: { xs: '[3, 7]' }, out: [], note: '第 1 行执行完：<b>xs 盒子创建</b>，装两节车厢。列表 = 一列随时可增删的车厢（字符串不可变，列表随便改）。' },
    { line: 1, vars: { xs: '[3, 7, 5]' }, out: [], note: '第 2 行执行完：append(5) <b>尾部挂一节</b>。xs 盒子引用的还是同一列车——内容变了（闪了一下）。' },
    { line: 2, vars: { xs: '[99, 7, 5]' }, out: [], note: '第 3 行执行完：xs[0] = 99，<b>0 号车厢直接换货</b>。字符串可干不了这个（s[0]="X" 会报错）。' },
    { line: 3, vars: { xs: '[99, 7]', last: '5' }, out: [], note: '第 4 行执行完：pop() <b>拿走末尾</b>那节，拿走的值装进 last 盒子（pop 有返回值！5 号车厢下车了）。' },
    { line: 4, vars: { xs: '[99, 7]', last: '5' }, out: ['[99, 7] 5'], note: '第 5 行执行完：输出 <b>[99, 7] 5</b>。程序结束 ✔ 改的一直是同一列车——这就是"可变对象"。' }
  ]
});

/* ===== 2.2 算法动画：冒泡排序（SP 播放器） ===== */
SP.mount(document.getElementById("vp22"), {
  title: "冒泡排序",
  slogan: "sorted() 背后就是这么干的：相邻两两比较，大的数字一步步冒到后面",
  algo: "bubble",
  arr: [5, 3, 8, 4, 2],
  code: [
    'arr = [5, 3, 8, 4, 2]',
    'n = len(arr)',
    'for i in range(n - 1):',
    '    for j in range(n - 1 - i):',
    '        if arr[j] > arr[j + 1]:',
    '            arr[j], arr[j + 1] = arr[j + 1], arr[j]',
    'print(arr)'
  ],
  notes: { start: '▶ 初始数组 <b>[5, 3, 8, 4, 2]</b>，目标：从小到大。你天天写的 sorted(arr) / arr.sort()，内部干的就是这件事。' }
});

/* ===== 2.2 执行动画：推导式 ===== */
VP.mount(document.getElementById("vp22b"), {
  title: "列表推导式：一行顶四行",
  sub: "看点：[x * x for x in nums] 读作「对每个 x，算 x*x，收进新列表」",
  code: [
    'nums = [1, 2, 3, 4]',
    'sq = [x * x for x in nums]',
    'evens = [x for x in nums if x % 2 == 0]',
    'print(sq, evens)'
  ],
  steps: [
    { line: 0, vars: { nums: '[1, 2, 3, 4]' }, out: [], note: '第 1 行执行完：<b>nums 盒子创建</b>。' },
    { line: 1, vars: { nums: '[1, 2, 3, 4]', sq: '[1, 4, 9, 16]' }, out: [], note: '第 2 行执行完：推导式 = <b>循环 + 收集压成一行</b>：对每个 x 算 x*x，全收进新盒子 sq。等价于四行 for + append。' },
    { line: 2, vars: { nums: '[1, 2, 3, 4]', sq: '[1, 4, 9, 16]', evens: '[2, 4]' }, out: [], note: '第 3 行执行完：末尾加 <b>if</b> = 过滤器：只收满足条件的（偶数 2、4）。' },
    { line: 3, vars: { nums: '[1, 2, 3, 4]', sq: '[1, 4, 9, 16]', evens: '[2, 4]' }, out: ['[1, 4, 9, 16] [2, 4]'], note: '第 4 行执行完：输出 <b>[1, 4, 9, 16] [2, 4]</b>。程序结束 ✔ 推导式是 Python 的招牌写法，读代码时会大量出现。' }
  ]
});

/* ===== 2.3 执行动画：元组解包交换 ===== */
VP.mount(document.getElementById("vp23"), {
  title: "一行交换两个变量（元组打包/解包）",
  sub: "看点：右边先打包成元组，再按位置拆装进左边的盒子——交换不用临时变量",
  code: [
    'a, b = 3, 4',
    'a, b = b, a',
    'first, *rest = [10, 20, 30]',
    'print(a, b, first, rest)'
  ],
  steps: [
    { line: 0, vars: { a: '3', b: '4' }, out: [], note: '第 1 行执行完：a, b = 3, 4 是<b>打包+解包</b>——右边 3, 4 先打包成元组 (3, 4)，再按位置拆给左边两个盒子。' },
    { line: 1, vars: { a: '4', b: '3' }, out: [], note: '第 2 行执行完：a, b = b, a，<b>右边先整体打包</b>成 (4, 3)，<b>再拆装</b>给左边 → 两个盒子同时换货。别的语言要 temp 中转，Python 一行。' },
    { line: 2, vars: { a: '4', b: '3', first: '10', rest: '[20, 30]' }, out: [], note: '第 3 行执行完：星号解包——first 接住第 1 个（10），<b>*rest 把剩下的全收进列表</b> [20, 30]。' },
    { line: 3, vars: { a: '4', b: '3', first: '10', rest: '[20, 30]' }, out: ['4 3 10 [20, 30]'], note: '第 4 行执行完：输出 <b>4 3 10 [20, 30]</b>。程序结束 ✔ 交换和解包是面试高频 + 日常高频。' }
  ]
});

/* ===== 2.4 执行动画：集合三兄弟 ===== */
VP.mount(document.getElementById("vp24"), {
  title: "集合三兄弟：并 | 、交 & 、差 -",
  sub: "看点：集合自动去重、无序；三个运算符把韦恩图变代码",
  code: [
    'A = {1, 2, 3}',
    'B = {2, 3, 4}',
    'print(A | B, A & B, A - B)',
    'C = {3, 1, 2, 1, 3}',
    'print(len(C))'
  ],
  steps: [
    { line: 0, vars: { A: '{1, 2, 3}' }, out: [], note: '第 1 行执行完：<b>A 口袋创建</b> = {1, 2, 3}。集合 = <b>自动去重的口袋</b>：同一件东西丢两次只留一件，且没有顺序。' },
    { line: 1, vars: { A: '{1, 2, 3}', B: '{2, 3, 4}' }, out: [], note: '第 2 行执行完：<b>B 口袋创建</b> = {2, 3, 4}。两个口袋有共同元素 2、3。' },
    { line: 2, vars: { A: '{1, 2, 3}', B: '{2, 3, 4}' }, out: ['{1, 2, 3, 4} {2, 3} {1}'], note: '第 3 行一次算三个：<b>| 并</b>（全都要）= {1,2,3,4}；<b>&amp; 交</b>（都要有）= {2,3}；<b>- 差</b>（A 有 B 没有）= {1}。' },
    { line: 3, vars: { A: '{1, 2, 3}', B: '{2, 3, 4}', C: '{1, 2, 3}' }, out: ['{1, 2, 3, 4} {2, 3} {1}'], note: '第 4 行执行完：C 里写了两个 1、两个 3——但口袋里<b>只留一份</b>：{1, 2, 3}。' },
    { line: 4, vars: { A: '{1, 2, 3}', B: '{2, 3, 4}', C: '{1, 2, 3}' }, out: ['{1, 2, 3, 4} {2, 3} {1}', '3'], note: '第 5 行执行完：len(C) = <b>3</b>（不是 5！）。程序结束 ✔ 去重一行：set(列表)，竞赛判重神器。' }
  ]
});

/* ===== 2.5 执行动画：字典计数 ===== */
VP.mount(document.getElementById("vp25"), {
  title: "字典计数套路：get 的保命用法",
  sub: "看点：counts.get(ch, 0) + 1 —— 没有 ch 就当 0 起步，从不多算不少算",
  code: [
    'counts = {}',
    'for ch in "aba":',
    '    counts[ch] = counts.get(ch, 0) + 1',
    'print(counts)'
  ],
  steps: [
    { line: 0, vars: { counts: '{}' }, out: [], note: '第 1 行执行完：<b>counts 空字典创建</b>。字典 = <b>一排带名牌的格子</b>：按名字（键）直接取货，不用从头数。目标：数 "aba" 里每个字母出现几次。' },
    { line: 1, vars: { counts: '{}', ch: "'a'" }, out: [], note: '第 2 行执行：循环第 1 圈，取出 <b>a</b> 装进 ch。' },
    { line: 2, vars: { counts: "{'a': 1}", ch: "'a'" }, out: [], note: '第 3 行执行完：counts.get("a", 0) —— a 不在字典里 → 按默认 <b>0</b> 起步，+1 → 存入 a:1。get 第二个参数就是"查不到时的保命值"。' },
    { line: 1, vars: { counts: "{'a': 1}", ch: "'b'" }, out: [], note: '回到第 2 行，第 2 圈：取出 <b>b</b>。' },
    { line: 2, vars: { counts: "{'a': 1, 'b': 1}", ch: "'b'" }, out: [], note: '第 3 行执行完：b 也查不到 → 0+1 = 1，b:1 入格。' },
    { line: 1, vars: { counts: "{'a': 1, 'b': 1}", ch: "'a'" }, out: [], note: '回到第 2 行，第 3 圈：又是 <b>a</b>。' },
    { line: 2, vars: { counts: "{'a': 2, 'b': 1}", ch: "'a'" }, out: [], note: '第 3 行执行完：这次查得到 a → 1+1 = <b>2</b>，格子被改写。' },
    { line: 3, vars: { counts: "{'a': 2, 'b': 1}" }, out: [], note: '循环结束，ch 销毁（变灰消失）。' },
    { line: 3, vars: { counts: "{'a': 2, 'b': 1}" }, out: ["{'a': 2, 'b': 1}"], note: '第 4 行执行完：输出 <b>{&#39;a&#39;: 2, &#39;b&#39;: 1}</b>。程序结束 ✔ 这套「get 默认值 + 加一」是词频统计的万能模板，竞赛出场率极高。' }
  ]
});

