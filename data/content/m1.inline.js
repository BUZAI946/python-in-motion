
/* ===== 1.1 执行动画：索引与切片 ===== */
VP.mount(document.getElementById("vp11"), {
  title: "字符串 \"Python\" 的索引与切片",
  sub: "看点：s[1:4] 取 1、2、3 号车厢（不含 4）；留空 = 取到头；步长 -1 = 倒着走",
  code: [
    's = "Python"',
    'print(s[0], s[-1])',
    'print(s[1:4])',
    'print(s[:3], s[3:])',
    'print(s[::-1])'
  ],
  steps: [
    { line: 0, vars: { s: '"Python"' }, out: [], note: '第 1 行执行完：<b>s 盒子创建</b>。"Python" 是 6 节车厢，正数编号 0~5（P=0、y=1、t=2、h=3、o=4、n=5），负数编号 -6~-1（n=-1）。' },
    { line: 1, vars: { s: '"Python"' }, out: ['P n'], note: '第 2 行执行完：s[0] 取 0 号车厢 <b>P</b>；s[-1] 取倒数第一节 <b>n</b>。单取一节用中括号 + 编号。' },
    { line: 2, vars: { s: '"Python"' }, out: ['P n', 'yth'], note: '第 3 行执行完：s[1:4] 切 1、2、3 号车厢（y、t、h）——<b>含头不含尾</b>！4 号的 o 不上车。' },
    { line: 3, vars: { s: '"Python"' }, out: ['P n', 'yth', 'Pyt hon'], note: '第 4 行执行完：冒号留空 = 取到头：s[:3] 从头切到 3 号前（Pyt），s[3:] 从 3 号切到尾（hon）。' },
    { line: 4, vars: { s: '"Python"' }, out: ['P n', 'yth', 'Pyt hon', 'nohtyP'], note: '第 5 行执行完：s[::-1] 步长 -1 = <b>倒着走</b>整串 → nohtyP。一招字符串反转，面试常考。程序结束 ✔' }
  ]
});

/* ===== 1.2 执行动画：方法链 ===== */
VP.mount(document.getElementById("vp12"), {
  title: "字符串方法：从「  Py Quest  」到干净漂亮的输出",
  sub: "看点：strip 剃两边空格、upper 变大写、f-string 把变量直接嵌进话里",
  code: [
    's = "  Py Quest  "',
    't = s.strip()',
    'print(t.upper())',
    'print(f"[{t}]")'
  ],
  steps: [
    { line: 0, vars: { s: '"  Py Quest  "' }, out: [], note: '第 1 行执行完：<b>s 盒子创建</b>，装着带空格的原串——用户输入、读文件经常这样。注意 s 本身<b>不会变</b>（字符串不可变）。' },
    { line: 1, vars: { s: '"  Py Quest  "', t: '"Py Quest"' }, out: [], note: '第 2 行执行完：strip() 剃掉两头空格，结果装进<b>新盒子 t</b>（s 原样不动）。方法用「点」调用：盒子.方法()。' },
    { line: 2, vars: { s: '"  Py Quest  "', t: '"Py Quest"' }, out: ['PY QUEST'], note: '第 3 行执行完：t.upper() → <b>PY QUEST</b>。upper 只是把<b>副本</b>变大写送出去，t 本身还是原样。' },
    { line: 3, vars: { s: '"  Py Quest  "', t: '"Py Quest"' }, out: ['PY QUEST', '[Py Quest]'], note: '第 4 行执行完：f-string <b>f"[{t}]"</b> 把 t 的值当场嵌进字符串 →「[Py Quest]」。程序结束 ✔ 方法返回新值、不改原串——字符串和列表最大的区别。' }
  ]
});

/* ===== 1.3 执行动画：分支走哪条路 ===== */
VP.mount(document.getElementById("vp13"), {
  title: "if / elif / else：72 分走哪条路",
  sub: "看点：从上往下依次检查，命中即走、走完就出——后面的看都不看",
  code: [
    'score = 72',
    'if score >= 90:',
    '    print("优秀")',
    'elif score >= 60:',
    '    print("及格")',
    'else:',
    '    print("不及格")'
  ],
  steps: [
    { line: 0, vars: { score: '72' }, out: [], note: '第 1 行执行完：<b>score 盒子创建</b> = 72。规则先立好：<b>从上往下</b>依次检查条件，命中一条就走进去，<b>剩下的整段跳过</b>。' },
    { line: 1, vars: { score: '72' }, out: [], note: '第 2 行执行：第 1 检 72 &gt;= 90？<b>不成立</b> → 优秀那条路不走（第 3 行的 print 也被连坐跳过）。' },
    { line: 3, vars: { score: '72' }, out: [], note: '第 4 行执行：第 2 检 72 &gt;= 60？<b>成立！</b> → 进入 elif 内部。' },
    { line: 4, vars: { score: '72' }, out: ['及格'], note: '第 5 行执行完：打出「及格」。注意 else 那一整段<b>再也不看了</b>。' },
    { line: 4, vars: { score: '72' }, out: ['及格'], note: '命中即走、走完就出——这就是 if 家族的<b>单行道</b>规则。把 score 改成 95 或 30，心里推一遍各走哪条。程序结束 ✔' }
  ]
});

/* ===== 1.4 执行动画：循环累加 ===== */
VP.mount(document.getElementById("vp14"), {
  title: "for 循环：把一列数字加起来",
  sub: "看点：n 是循环临时工每圈换内容；total 是累积盒子每圈被改写；循环结束 n 销毁",
  code: [
    'total = 0',
    'nums = [3, 7, 5]',
    'for n in nums:',
    '    total = total + n',
    'print(total)'
  ],
  steps: [
    { line: 0, vars: { total: '0' }, out: [], note: '第 1 行执行完：<b>total 盒子创建</b>，装 0——累加前先归零，是循环计数的标准起手式。' },
    { line: 1, vars: { total: '0', nums: '[3, 7, 5]' }, out: [], note: '第 2 行执行完：<b>nums 盒子创建</b>，装进一个列表（一整包 3 个数字）。' },
    { line: 2, vars: { total: '0', nums: '[3, 7, 5]', n: '3' }, out: [], note: '第 3 行执行：循环<b>第 1 圈</b>，从 nums 取出 <b>3</b> 装进 n。n 是循环的<b>临时工盒子</b>。' },
    { line: 3, vars: { total: '3', nums: '[3, 7, 5]', n: '3' }, out: [], note: '第 4 行执行完：total = 0 + 3 = <b>3</b>，total 盒子被改写（闪了一下）。' },
    { line: 2, vars: { total: '3', nums: '[3, 7, 5]', n: '7' }, out: [], note: '回到第 3 行，<b>第 2 圈</b>：取出 <b>7</b>。n 不新建盒子，直接换内容。' },
    { line: 3, vars: { total: '10', nums: '[3, 7, 5]', n: '7' }, out: [], note: '第 4 行执行完：total = 3 + 7 = <b>10</b>。盒子的旧值被顶掉，只留最新值。' },
    { line: 2, vars: { total: '10', nums: '[3, 7, 5]', n: '5' }, out: [], note: '回到第 3 行，<b>第 3 圈</b>：取出 <b>5</b>。列表取完就收工。' },
    { line: 3, vars: { total: '15', nums: '[3, 7, 5]', n: '5' }, out: [], note: '第 4 行执行完：total = 10 + 5 = <b>15</b>。三圈跑完，total 从 0 攒到 15。' },
    { line: 2, vars: { total: '15', nums: '[3, 7, 5]' }, out: [], note: '列表取完、循环结束 → <b>n 盒子销毁</b>（变灰消失）——临时工下班了。' },
    { line: 4, vars: { total: '15', nums: '[3, 7, 5]' }, out: ['15'], note: '第 5 行执行完：print(total) → <b>15</b>。程序结束 ✔ 这套「归零 → 循环累加」就是计数器、求和的万能模板。' }
  ]
});

