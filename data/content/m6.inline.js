
/* ===== 6.1 执行动画：dataclass 三件套 ===== */
VP.mount(document.getElementById("vp61"), {
  title: "@dataclass：一行声明，三件套全白送",
  sub: "看点：@dataclass 在类出生时自动补上 __init__ / __repr__ / __eq__——构造、打印、比较全免费",
  code: [
    'from dataclasses import dataclass',
    '@dataclass',
    'class Point:',
    '    x: int = 0',
    '    y: int = 0',
    'p = Point(3, 4)',
    'print(p)',
    'print(p == Point(3, 4))'
  ],
  steps: [
    { line: 1, vars: { Point: '类（正在出生登记）' }, out: [], note: '第 2 行 @dataclass 挂在类头上：Python 在为这个类"出生登记"时，<b>自动补三件套</b>（构造/打印/比较）。' },
    { line: 2, vars: { Point: '类（已自动装备三件套）' }, out: [], note: '第 3 行执行完：<b>Point 类对象创建</b>。手写 __init__ / __repr__ / __eq__ 起码 15 行，现在一行 @dataclass 全免。' },
    { line: 5, vars: { Point: '类', p: 'Point(x=3, y=4)' }, out: [], note: '第 6 行执行完：Point(3, 4) —— <b>__init__ 白送</b>，按字段顺序装货，直接构造出实例 p。' },
    { line: 6, vars: { Point: '类', p: 'Point(x=3, y=4)' }, out: ['Point(x=3, y=4)'], note: '第 7 行执行完：print(p) → <b>Point(x=3, y=4)</b>——__repr__ 白送，调试时不用手拼字符串。' },
    { line: 7, vars: { Point: '类', p: 'Point(x=3, y=4)' }, out: ['Point(x=3, y=4)', 'True'], note: '第 8 行执行完：p == Point(3, 4) → <b>True</b>——__eq__ 白送，<b>按字段值比较</b>（不是比内存地址）。程序结束 ✔ 数据类就该这么写。' }
  ]
});

/* ===== 6.2 执行动画：枚举全家桶 ===== */
VP.mount(document.getElementById("vp62"), {
  title: "枚举全家桶：product（可重复）vs combinations（不重复）",
  sub: "看点：两行代码枚举所有搭配；竞赛题「枚举所有情况」的标准解法",
  code: [
    'from itertools import product, combinations',
    'print(list(product("ab", repeat=2)))',
    'print(list(combinations("abc", 2)))'
  ],
  steps: [
    { line: 0, vars: {}, out: [], note: '第 1 行执行完：导入枚举全家桶。先分清两个——product 选完可以再选自己，combinations 选过的不再选。' },
    { line: 1, vars: {}, out: ["[('a', 'a'), ('a', 'b'), ('b', 'a'), ('b', 'b')]"], note: '第 2 行执行完：product("ab", repeat=2) —— <b>笛卡尔积</b>，每一位都能从 ab 里选，共 2×2 = 4 种，<b>aa 这种"重复选同一个"也算</b>。密码穷举、网格遍历就用它。' },
    { line: 2, vars: {}, out: ["[('a', 'a'), ('a', 'b'), ('b', 'a'), ('b', 'b')]", "[('a', 'b'), ('a', 'c'), ('b', 'c')]"], note: '第 3 行执行完：combinations("abc", 2) —— <b>组合</b>，ab 和 ba 是同一对只算 1 种 → 共 3 种。程序结束 ✔ 想算数量不用手推：math.comb(3, 2) 一步到位。' }
  ]
});

/* ===== 6.3 执行动画：lru_cache 备忘录 ===== */
VP.mount(document.getElementById("vp63"), {
  title: "lru_cache：算过的题贴墙上，再问直接撕",
  sub: "看点：第一次 fib(4) 老实递归 5 次；第二次同参数调用——命中缓存，一次递归都没有",
  code: [
    'from functools import lru_cache',
    '@lru_cache(maxsize=None)',
    'def fib(n):',
    '    if n < 2: return n',
    '    return fib(n - 1) + fib(n - 2)',
    'print(fib(4))',
    'print(fib(4))',
    'print(fib.cache_info())'
  ],
  steps: [
    { line: 1, vars: {}, out: [], note: '第 2 行执行完：@lru_cache 给函数贴上<b>备忘贴</b>——同样的参数问过一次，答案自动存档。' },
    { line: 5, vars: { 缓存表: '（空）' }, out: [], note: '第 6 行第一次调用 fib(4)：缓存表是空的，老老实实往下递归算（fib(3)、fib(2)、fib(1)、fib(0) 全算了一遍）。' },
    { line: 5, vars: { 缓存表: '{2: 1, 3: 2, 4: 3}' }, out: ['3'], note: '第 6 行执行完：算出来的 fib(2)、fib(3)、fib(4) <b>全被贴到墙上</b>（缓存表），结果 3 输出。' },
    { line: 6, vars: { 缓存表: '{2: 1, 3: 2, 4: 3}' }, out: ['3'], note: '第 7 行执行：第二次 fib(4) —— <b>同参数 → 直接撕贴纸</b>，一次递归都没发生，瞬间返回 3。' },
    { line: 6, vars: { 缓存表: '{2: 1, 3: 2, 4: 3}' }, out: ['3', '3'], note: '第 7 行执行完：同样输出 3——但这次是"白捡"的（缓存命中）。' },
    { line: 7, vars: { 缓存表: '{2: 1, 3: 2, 4: 3}' }, out: ['3', '3', 'CacheInfo(hits=3, misses=5, maxsize=None, currsize=5)'], note: '第 8 行执行完：cache_info() 报账——<b>hits=3</b>（命中 3 次不用算）、<b>misses=5</b>（实际算了 5 个值）。程序结束 ✔ 这就是竞赛里救命的"记忆化"，斐波那契、爬楼梯、背包全靠它。' }
  ]
});

/* ===== 6.4 执行动画：三层套娃 ===== */
VP.mount(document.getElementById("vp64"), {
  title: "实例 ← 类 ← 元类：三层套娃",
  sub: "看点：type(3) 是 int（值的娘）；type(int) 是 type（类的娘）——类本身也是对象",
  code: [
    'class Dog:',
    '    sound = "汪"',
    'print(type(Dog))',
    'd = Dog()',
    'print(type(d))',
    'print(type(int))'
  ],
  steps: [
    { line: 1, vars: { Dog: '类对象（也是对象！）' }, out: [], note: '第 2 行执行完：你写 class Dog 只是一行声明——但 Python 背地里执行的是 <b>Dog = type("Dog", (), {...})</b>：类名、爹们、属性包。它属性表里有 sound="汪"。' },
    { line: 2, vars: { Dog: '类对象' }, out: ["<class 'type'>"], note: '第 3 行执行完：type(Dog) → <b>&lt;class &#39;type&#39;&gt;</b> —— 类的娘是 type！所以"类也是对象"这句话是真的。' },
    { line: 3, vars: { Dog: '类对象', d: 'Dog 实例' }, out: ["<class 'type'>"], note: '第 4 行执行完：d = Dog() 造出实例。实例 ← 类 ← 元类，三层套娃成型。' },
    { line: 4, vars: { Dog: '类对象', d: 'Dog 实例' }, out: ["<class 'type'>", "<class '__main__.Dog'>"], note: '第 5 行执行完：type(d) → <b>&lt;class &#39;__main__.Dog&#39;&gt;</b> —— 实例的娘是 Dog。' },
    { line: 5, vars: { Dog: '类对象', d: 'Dog 实例' }, out: ["<class 'type'>", "<class '__main__.Dog'>", "<class 'type'>"], note: '第 6 行执行完：type(int) → <b>type</b> —— 连 int 这种内置类的娘也是 type。程序结束 ✔ 记住结论：<b>type 是"造类的机器"</b>，@dataclass、Django ORM 都是借它之手在类出生时动手术。' }
  ]
});

