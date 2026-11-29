VP.mount(document.getElementById("vp91"), {
  "title": "复杂度直觉：O(n²) 与 O(n) 的实际次数",
  "sub": "看点：n=8 时 64 次 vs 8 次；n 翻十倍，差距会从 8 倍变成 80 倍",
  "code": [
    "n = 8",
    "a = 0",
    "for i in range(n):",
    "    for j in range(n):",
    "        a += 1",
    "b = 0",
    "for i in range(n):",
    "    b += 1",
    "print(a)",
    "print(b)"
  ],
  "steps": [
    {
      "line": 0,
      "vars": {
        "n": "8"
      },
      "note": "取 n=8 做实验。大 O 不关心常数，只关心 n 变大时的增长趋势。",
      "out": []
    },
    {
      "line": 4,
      "vars": {
        "n": "8",
        "a": "64",
        "i": "7",
        "j": "7"
      },
      "note": "第 3-5 行：外层 8 次 × 内层 8 次 = <b>64 次</b>，这就是 O(n²)。",
      "out": []
    },
    {
      "line": 7,
      "vars": {
        "n": "8",
        "a": "64",
        "b": "8",
        "i": "7"
      },
      "note": "第 7-8 行：单层循环只有 <b>8 次</b>，O(n)。同样的数据，工作量差 8 倍。",
      "out": []
    },
    {
      "line": 8,
      "vars": {
        "a": "64"
      },
      "note": "第 9 行：打印双重循环次数。",
      "out": [
        "64"
      ]
    },
    {
      "line": 9,
      "vars": {
        "b": "8"
      },
      "note": "第 10 行：打印单循环次数。程序结束 ✔ 把 n 换成 8000，就是 6400 万次对 8000 次——这就是超时的来源。",
      "out": [
        "64",
        "8"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp92"), {
  "title": "朴素幂 vs 快速幂：结果一样，路数完全不同",
  "sub": "看点：朴素连乘 b 次；快速幂把指数按二进制拆，每步底数平方、指数右移",
  "code": [
    "def slow_power(a, b):",
    "    r = 1",
    "    for _ in range(b):",
    "        r *= a",
    "    return r",
    "def fast_power(a, b):",
    "    r = 1",
    "    while b:",
    "        if b & 1:",
    "            r *= a",
    "        a *= a",
    "        b >>= 1",
    "    return r",
    "print(slow_power(2, 10))",
    "print(fast_power(2, 10))"
  ],
  "steps": [
    {
      "line": 4,
      "vars": {
        "a": "2",
        "b": "10"
      },
      "note": "第 1-5 行：slow_power 就是老老实实乘 b 次，2¹⁰ 要乘 <b>10 次</b>。",
      "out": []
    },
    {
      "line": 8,
      "vars": {
        "a": "2",
        "b": "10",
        "r": "1"
      },
      "note": "第 6-13 行：fast_power 每轮看 b 的最低位是不是 1，是就把当前底数乘进答案；随后底数平方、b 右移一位。",
      "out": []
    },
    {
      "line": 12,
      "vars": {
        "a": "65536",
        "b": "0",
        "r": "1024"
      },
      "note": "b=10（二进制 1010）只需约 <b>4 轮</b>就右移到 0，每轮最多两次乘法——总共不到 10 次，指数越大省得越多。",
      "out": []
    },
    {
      "line": 13,
      "vars": {
        "r": "1024"
      },
      "note": "第 14 行：朴素版输出 1024。",
      "out": [
        "1024"
      ]
    },
    {
      "line": 14,
      "vars": {
        "r": "1024"
      },
      "note": "第 15 行：快速幂也是 <b>1024</b>，答案分毫不差。程序结束 ✔ 加个 <code>% mod</code> 就是竞赛里的模幂模板。",
      "out": [
        "1024",
        "1024"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp93"), {
  "title": "列表推导：更短，也更快",
  "sub": "看点：两种写法产出同一个列表；推导式在 C 层构建，少一次属性查找",
  "code": [
    "n = 6",
    "out = []",
    "for i in range(n):",
    "    out.append(i * i)",
    "comp = [i * i for i in range(n)]",
    "print(out)",
    "print(comp)",
    "print(out == comp)"
  ],
  "steps": [
    {
      "line": 1,
      "vars": {
        "n": "6",
        "out": "[]"
      },
      "note": "第 2 行：先开一个空列表，准备用 append 逐个装。",
      "out": []
    },
    {
      "line": 3,
      "vars": {
        "out": "[0, 1, 4, 9, 16, 25]",
        "i": "5"
      },
      "note": "第 3-4 行：循环 6 次，每次都要 <b>查一次 append 方法</b>再调用。",
      "out": []
    },
    {
      "line": 4,
      "vars": {
        "out": "[0, 1, 4, 9, 16, 25]",
        "comp": "[0, 1, 4, 9, 16, 25]"
      },
      "note": "第 5 行：列表推导一行搞定，结果完全一样，但循环在 C 层跑、没有反复的属性查找。",
      "out": []
    },
    {
      "line": 5,
      "vars": {
        "out": "[0, 1, 4, 9, 16, 25]"
      },
      "note": "第 6 行：打印 append 版结果。",
      "out": [
        "[0, 1, 4, 9, 16, 25]"
      ]
    },
    {
      "line": 6,
      "vars": {
        "comp": "[0, 1, 4, 9, 16, 25]"
      },
      "note": "第 7 行：打印推导式结果，一模一样。",
      "out": [
        "[0, 1, 4, 9, 16, 25]",
        "[0, 1, 4, 9, 16, 25]"
      ]
    },
    {
      "line": 7,
      "vars": {
        "out": "[0, 1, 4, 9, 16, 25]",
        "comp": "[0, 1, 4, 9, 16, 25]"
      },
      "note": "第 8 行：<b>True</b>，两者等价。程序结束 ✔ 可读性优先时也可以保留 for，别为了微优化牺牲清晰度。",
      "out": [
        "[0, 1, 4, 9, 16, 25]",
        "[0, 1, 4, 9, 16, 25]",
        "True"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp94"), {
  "title": "lru_cache：同一参数只算一次",
  "sub": "看点：裸递归 fib(10) 要调用上百次；贴了缓存后每个不同的 n 只算一次",
  "code": [
    "from functools import lru_cache",
    "calls = [0]",
    "@lru_cache(maxsize=None)",
    "def fib(n):",
    "    calls[0] += 1",
    "    if n < 2:",
    "        return n",
    "    return fib(n - 1) + fib(n - 2)",
    "print(fib(10))",
    "print(calls[0])"
  ],
  "steps": [
    {
      "line": 1,
      "vars": {
        "calls": "[0]"
      },
      "note": "用一个列表当计数器（列表可变，函数里能改），统计 fib 真正被调用了几次。",
      "out": []
    },
    {
      "line": 3,
      "vars": {
        "calls": "[0]",
        "fib": "已装饰函数"
      },
      "note": "第 3-4 行：@lru_cache 给 fib 贴上备忘表——<b>同样的 n 问过一次就存档</b>。",
      "out": []
    },
    {
      "line": 7,
      "vars": {
        "calls": "[0]",
        "n": "10"
      },
      "note": "第 8 行递归展开：fib(10) 会问 fib(9)、fib(8)…，但每个不同的 n 只会真正执行一次函数体。",
      "out": []
    },
    {
      "line": 8,
      "vars": {
        "calls": "[11]"
      },
      "note": "第 9 行输出 <b>55</b>，即 fib(10)。",
      "out": [
        "55"
      ]
    },
    {
      "line": 9,
      "vars": {
        "calls": "[11]"
      },
      "note": "第 10 行：整个 fib(10) 只触发了 <b>11 次</b>函数体（n=0..10 各一次）；裸递归是 177 次。程序结束 ✔",
      "out": [
        "55",
        "11"
      ]
    }
  ]
});

