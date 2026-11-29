
/* ===== 4.1 执行动画：文件读写 ===== */
VP.mount(document.getElementById("vp41"), {
  title: "文件读写：写进去 → 追加 → 读回来",
  sub: "看点：w 模式落笔即写、a 模式接着写、r 模式读全篇；with 结束自动关文件（房卡退房）",
  code: [
    'with open("note.txt", "w") as f:',
    '    f.write("第一行\\n")',
    'with open("note.txt", "a") as f:',
    '    f.write("第二行")',
    'with open("note.txt") as f:',
    '    print(f.read())'
  ],
  steps: [
    { line: 0, vars: { f: '写模式房卡', '📁 note.txt': '（空文件）' }, out: [], note: '第 1 行执行完：with open(...) as f 就是<b>插房卡进房间</b>——拿到文件对象 f。w 模式会把老文件清空重写。' },
    { line: 1, vars: { f: '写模式房卡', '📁 note.txt': '"第一行\\n"' }, out: [], note: '第 2 行执行完：f.write 把内容写进文件——看 📁 盒子里的内容变了（\\n 是换行符）。' },
    { line: 2, vars: { f: '追加模式房卡', '📁 note.txt': '"第一行\\n"' }, out: [], note: '第 3 行执行完：上一个 with 块结束，<b>f 自动关闭（拔卡退房）</b>。现在换 a 模式再开一次：<b>不覆盖，接着末尾写</b>（w 会清空，差别就在这）。' },
    { line: 3, vars: { f: '追加模式房卡', '📁 note.txt': '"第一行\\n第二行"' }, out: [], note: '第 4 行执行完：第二行接在后面。<b>换行符要自己写</b>——不写 \\n 两行就黏在一起了。' },
    { line: 4, vars: { f: '读模式房卡', '📁 note.txt': '"第一行\\n第二行"' }, out: [], note: '第 5 行执行完：再拔卡退房，换 r 模式（不写模式默认就是 r）打开——读之前内容都还在。' },
    { line: 5, vars: { f: '读模式房卡', '📁 note.txt': '"第一行\\n第二行"' }, out: ['第一行', '第二行'], note: '第 6 行执行完：f.read() 一口气读全篇，print 出来两行。程序结束 ✔ 读/写/追加三姿态 + with 自动关门，文件操作的完整基本功。' }
  ]
});

/* ===== 4.2 执行动画：异常接住 ===== */
VP.mount(document.getElementById("vp42"), {
  title: "一次异常的完整旅程：int(\"abc\") 炸了之后",
  sub: "看点：炸了之后 try 里剩下的行全跳过，直接跳进 except——程序没崩，继续往下跑",
  code: [
    'try:',
    '    n = int("abc")',
    '    print("到不了这里")',
    'except ValueError:',
    '    print("接住了！")',
    'print("程序还活着")'
  ],
  steps: [
    { line: 0, vars: {}, out: [], note: '第 1 行执行完：<b>try 戴上安全帽</b>——这块可能出事，出事走 except。' },
    { line: 1, vars: {}, out: [], note: '第 2 行执行：int("abc")——"abc" 变不了整数。💥 <b>ValueError 炸了！</b>n 没装进去（右边算到一半就出事了）。' },
    { line: 1, vars: {}, out: [], note: '<b>try 里剩下的第 3 行被整段跳过</b>（警报一响就跑路），程序直接去找型号对得上的 except。' },
    { line: 3, vars: {}, out: [], note: '第 4 行接住：<b>except ValueError 型号对上了！</b>如果写的是 except KeyError（型号不对），异常就会继续往外抛、程序崩掉。' },
    { line: 4, vars: {}, out: ['接住了！'], note: '第 5 行执行完：except 块打出「接住了！」。<b>程序没有崩</b>——这就是异常处理的价值。' },
    { line: 5, vars: {}, out: ['接住了！', '程序还活着'], note: '第 6 行执行完：「程序还活着」。程序结束 ✔ 对比一下：没有 try 的话，第 2 行一炸，后面全都跑不到。' }
  ]
});

/* ===== 4.3 执行动画：seed 可复现 ===== */
VP.mount(document.getElementById("vp43"), {
  title: "random.seed：把「随机」变成「可复现」",
  sub: "看点：同一颗种子，洗出来的牌、掷出的骰子每次都一模一样",
  code: [
    'import random',
    'random.seed(42)',
    'xs = [1, 2, 3, 4, 5]',
    'random.shuffle(xs)',
    'print(xs)',
    'print(random.randint(1, 6))'
  ],
  steps: [
    { line: 0, vars: {}, out: [], note: '第 1 行执行完：import random —— 用上 Python 自带的<b>骰子罐</b>（不用安装、import 就用）。' },
    { line: 1, vars: {}, out: [], note: '第 2 行执行完：<b>random.seed(42)</b> 给骰子罐拧上"固定起始位置"——之后每次重置再播放，结果完全一样。' },
    { line: 2, vars: { xs: '[1, 2, 3, 4, 5]' }, out: [], note: '第 3 行执行完：xs 盒子创建——一副待洗的牌。' },
    { line: 3, vars: { xs: '[4, 2, 3, 5, 1]' }, out: [], note: '第 4 行执行完：random.shuffle(xs) <b>原地洗牌</b>（列表直接变了，没有返回值）。种子固定 → 洗出来的顺序永远是这一副。' },
    { line: 4, vars: { xs: '[4, 2, 3, 5, 1]' }, out: ['[4, 2, 3, 5, 1]'], note: '第 5 行执行完：输出确认 <b>[4, 2, 3, 5, 1]</b>。' },
    { line: 5, vars: { xs: '[4, 2, 3, 5, 1]' }, out: ['[4, 2, 3, 5, 1]', '2'], note: '第 6 行执行完：randint(1, 6) 掷骰子 → <b>2</b>（种子固定，也是定值）。程序结束 ✔ 调试、对拍、出题都靠 seed 复现；不写 seed 就是每次都不同的真随机。' }
  ]
});

