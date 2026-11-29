VP.mount(document.getElementById("vp111"), {
  "title": "FizzBuzz：3 的倍数、5 的倍数、还是两者都是",
  "sub": "看点：必须先判 i % 15 == 0，否则 15 会被 3 的分支先截胡",
  "code": [
    "out = []",
    "for i in range(1, 16):",
    "    if i % 15 == 0:",
    "        out.append('FizzBuzz')",
    "    elif i % 3 == 0:",
    "        out.append('Fizz')",
    "    elif i % 5 == 0:",
    "        out.append('Buzz')",
    "    else:",
    "        out.append(str(i))",
    "print(out[:5])",
    "print(len(out))"
  ],
  "steps": [
    {
      "line": 0,
      "vars": {
        "out": "[]"
      },
      "note": "准备结果列表。这题看着简单，但分支顺序写错是最经典的翻车点。",
      "out": []
    },
    {
      "line": 2,
      "vars": {
        "out": "['1', '2', 'Fizz', '4', 'Buzz']",
        "i": "15"
      },
      "note": "第 2-10 行：<strong>先判 15</strong> 再判 3、5。若把 3 放前面，i=15 会输出 Fizz 而不是 FizzBuzz。",
      "out": []
    },
    {
      "line": 10,
      "vars": {
        "out": "前 15 项"
      },
      "note": "第 11 行：打印前 5 项，1、2、Fizz、4、Buzz 都对。",
      "out": [
        "['1', '2', 'Fizz', '4', 'Buzz']"
      ]
    },
    {
      "line": 11,
      "vars": {
        "out": "前 15 项"
      },
      "note": "第 12 行：一共 15 项。程序结束 ✔ 分支顺序 + 取模，是入门档最高频的考点。",
      "out": [
        "['1', '2', 'Fizz', '4', 'Buzz']",
        "15"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp112"), {
  "title": "合并重叠区间：为什么必须先排序",
  "sub": "看点：按起点排好后，新区间的起点只可能和「当前最后一个」重叠",
  "code": [
    "intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]",
    "intervals.sort()",
    "merged = []",
    "for a, b in intervals:",
    "    if merged and a <= merged[-1][1]:",
    "        merged[-1][1] = max(merged[-1][1], b)",
    "    else:",
    "        merged.append([a, b])",
    "print(merged)",
    "print(len(merged))"
  ],
  "steps": [
    {
      "line": 1,
      "vars": {
        "intervals": "[[1, 3], [2, 6], [8, 10], [15, 18]]"
      },
      "note": "第 2 行：先按起点排序。不排序就没法保证「只和最后一个比较」。",
      "out": []
    },
    {
      "line": 4,
      "vars": {
        "merged": "[[1, 6]]",
        "a": "8",
        "b": "10"
      },
      "note": "第 4-8 行：[1,3] 与 [2,6] 重叠 → 合并成 [1,6]；[8,10] 起点 8 > 6，另起一段。",
      "out": []
    },
    {
      "line": 8,
      "vars": {
        "merged": "[[1, 6], [8, 10], [15, 18]]"
      },
      "note": "第 9 行：打印合并结果，三段互不重叠。",
      "out": [
        "[[1, 6], [8, 10], [15, 18]]"
      ]
    },
    {
      "line": 9,
      "vars": {
        "merged": "[[1, 6], [8, 10], [15, 18]]"
      },
      "note": "第 10 行：共 3 段。程序结束 ✔ 复杂度 O(n log n)，瓶颈全在排序。",
      "out": [
        "[[1, 6], [8, 10], [15, 18]]",
        "3"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp113"), {
  "title": "最长递增子序列：每个位置回头看一遍",
  "sub": "看点：dp[i] 不是「前 i 个的答案」，而是「必须以 i 结尾」——最后要取 max(dp)",
  "code": [
    "nums = [10, 9, 2, 5, 3, 7, 101, 18]",
    "dp = [1] * len(nums)",
    "for i in range(len(nums)):",
    "    for j in range(i):",
    "        if nums[j] < nums[i]:",
    "            dp[i] = max(dp[i], dp[j] + 1)",
    "print(dp)",
    "print(max(dp))"
  ],
  "steps": [
    {
      "line": 1,
      "vars": {
        "nums": "[10, 9, 2, 5, 3, 7, 101, 18]",
        "dp": "[1, 1, 1, 1, 1, 1, 1, 1]"
      },
      "note": "每个元素自己就是一个长度为 1 的递增子序列，所以 dp 初始全 1。",
      "out": []
    },
    {
      "line": 5,
      "vars": {
        "dp": "[1, 1, 1, 2, 2, 3, 4, 4]",
        "i": "7",
        "j": "6"
      },
      "note": "第 3-6 行：对位置 i，回头找所有比它小的 j，能接上就 dp[i] = dp[j]+1。这是 <b>O(n²)</b>。",
      "out": []
    },
    {
      "line": 6,
      "vars": {
        "dp": "[1, 1, 1, 2, 2, 3, 4, 4]"
      },
      "note": "第 7 行：打印整张 dp 表。注意最后一项不一定是最大值。",
      "out": [
        "[1, 1, 1, 2, 2, 3, 4, 4]"
      ]
    },
    {
      "line": 7,
      "vars": {
        "dp": "[1, 1, 1, 2, 2, 3, 4, 4]"
      },
      "note": "第 8 行：<b>max(dp) = 4</b>（如 2,3,7,101）。程序结束 ✔ 别忘了取 max，直接返回 dp[-1] 是经典错解。",
      "out": [
        "[1, 1, 1, 2, 2, 3, 4, 4]",
        "4"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp114"), {
  "title": "BFS 无权最短路：层数就是距离",
  "sub": "看点：队列保证按距离从小到大扩散，所以 dist[v] 第一次被赋值就是最短",
  "code": [
    "from collections import deque",
    "n = 6",
    "edges = [(0,1),(0,2),(1,3),(2,3),(3,4),(4,5)]",
    "g = [[] for _ in range(n)]",
    "for u, v in edges:",
    "    g[u].append(v)",
    "    g[v].append(u)",
    "dist = [-1] * n",
    "dist[0] = 0",
    "q = deque([0])",
    "while q:",
    "    u = q.popleft()",
    "    for v in g[u]:",
    "        if dist[v] == -1:",
    "            dist[v] = dist[u] + 1",
    "            q.append(v)",
    "print(dist)",
    "print(dist[5])"
  ],
  "steps": [
    {
      "line": 5,
      "vars": {
        "n": "6",
        "g": "邻接表",
        "edges": "6 条边"
      },
      "note": "第 4-7 行：无向图要<strong>双向加边</strong>，漏一个方向是 BFS 最常见的 bug。",
      "out": []
    },
    {
      "line": 8,
      "vars": {
        "dist": "[0, -1, -1, -1, -1, -1]",
        "q": "deque([0])"
      },
      "note": "第 8-10 行：dist 全部初始化为 -1 表示「还没到过」，起点置 0 入队。",
      "out": []
    },
    {
      "line": 15,
      "vars": {
        "dist": "[0, 1, 1, 2, 3, 4]",
        "q": "deque([])",
        "u": "4"
      },
      "note": "第 11-16 行：队列按层扩散，每个点第一次被访问时 dist = 上一层 + 1，天然就是最短。",
      "out": []
    },
    {
      "line": 16,
      "vars": {
        "dist": "[0, 1, 1, 2, 3, 4]"
      },
      "note": "第 17 行：打印每个点到 0 的最短距离，全是 -1 的就是不可达点。",
      "out": [
        "[0, 1, 1, 2, 3, 4]"
      ]
    },
    {
      "line": 17,
      "vars": {
        "dist": "[0, 1, 1, 2, 3, 4]"
      },
      "note": "第 18 行：0 到 5 的距离是 <b>4</b>。程序结束 ✔ 边带权时不能这么做，要换 Dijkstra。",
      "out": [
        "[0, 1, 1, 2, 3, 4]",
        "4"
      ]
    }
  ]
});

