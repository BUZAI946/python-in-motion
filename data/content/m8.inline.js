SP.mount(document.getElementById("sp81"), {
  "title": "冒泡排序逐帧回放",
  "slogan": "相邻两两比较，大的往后换；一轮下来最大的一定就位",
  "algo": "bubble",
  "arr": [
    6,
    2,
    9,
    4,
    1
  ],
  "code": [
    "arr = [6, 2, 9, 4, 1]",
    "n = len(arr)",
    "for i in range(n - 1):",
    "    for j in range(n - 1 - i):",
    "        if arr[j] > arr[j + 1]:",
    "            arr[j], arr[j + 1] = arr[j + 1], arr[j]",
    "print(arr)"
  ],
  "notes": {
    "start": "▶ 初始数组 <b>[6, 2, 9, 4, 1]</b>。红色是正在比较的一对，绿色是已经就位的元素——步骤由真实冒泡算法跑出来，不是手摆的。"
  }
});

VP.mount(document.getElementById("vp82"), {
  "title": "滑动窗口：长度为 3 的窗口往右挪",
  "sub": "看点：每挪一格只减掉离开的元素、加上新进的元素，全程不再 sum 一遍",
  "code": [
    "nums = [2, 1, 5, 1, 3, 2]",
    "k = 3",
    "cur = sum(nums[:k])",
    "best = cur",
    "for i in range(k, len(nums)):",
    "    cur += nums[i] - nums[i - k]",
    "    best = max(best, cur)",
    "print(cur)",
    "print(best)"
  ],
  "steps": [
    {
      "line": 1,
      "vars": {
        "nums": "[2, 1, 5, 1, 3, 2]",
        "k": "3"
      },
      "note": "窗口长度 k=3。先看第一个窗口 <b>[2, 1, 5]</b>。",
      "out": []
    },
    {
      "line": 3,
      "vars": {
        "cur": "8",
        "best": "8"
      },
      "note": "第 3-4 行：第一个窗口和 = 2+1+5 = <b>8</b>，当前最优也是 8。",
      "out": []
    },
    {
      "line": 4,
      "vars": {
        "cur": "8",
        "best": "8",
        "i": "3"
      },
      "note": "第 5 行开始循环：窗口右边界从下标 3 起一格格往右。",
      "out": []
    },
    {
      "line": 5,
      "vars": {
        "cur": "9",
        "best": "9",
        "i": "4"
      },
      "note": "第 6 行：挪一格 = 减掉离开的、加上进来的。窗口 <b>[5, 1, 3]</b> 的和变成 9，刷新最优。注意<strong>没有重新求和</strong>。",
      "out": []
    },
    {
      "line": 6,
      "vars": {
        "cur": "6",
        "best": "9",
        "i": "5"
      },
      "note": "循环结束：最后一个窗口 <b>[1, 3, 2]</b> 和为 6，但历史最优仍是 9。",
      "out": []
    },
    {
      "line": 7,
      "vars": {
        "cur": "6"
      },
      "note": "第 8 行：打印最后窗口的和。",
      "out": [
        "6"
      ]
    },
    {
      "line": 8,
      "vars": {
        "best": "9"
      },
      "note": "第 9 行：打印全程最大窗口和 <b>9</b>。程序结束 ✔ 复杂度 O(n)，n 再大也不怕。",
      "out": [
        "6",
        "9"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp83"), {
  "title": "前缀和：区间 [l, r] 为什么只要一次减法",
  "sub": "看点：pre 多开一格存 0，pre[r+1] - pre[l] 正好把前 l 项抵消掉",
  "code": [
    "nums = [1, 2, 3, 4, 5]",
    "pre = [0]",
    "for x in nums:",
    "    pre.append(pre[-1] + x)",
    "print(pre)",
    "print(pre[3] - pre[1])",
    "print(pre[5] - pre[2])"
  ],
  "steps": [
    {
      "line": 1,
      "vars": {
        "nums": "[1, 2, 3, 4, 5]",
        "pre": "[0]"
      },
      "note": "pre 先放一个 <b>0</b> 当哨兵，这样 pre[i] 表示「前 i 个元素的和」，下标不会错位。",
      "out": []
    },
    {
      "line": 3,
      "vars": {
        "pre": "[0, 1, 3, 6, 10, 15]",
        "x": "5"
      },
      "note": "逐个累加：pre 变成 <b>[0, 1, 3, 6, 10, 15]</b>。这一步 O(n)，只做一次。",
      "out": []
    },
    {
      "line": 4,
      "vars": {
        "pre": "[0, 1, 3, 6, 10, 15]"
      },
      "note": "第 5 行：打印整张前缀和表。",
      "out": [
        "[0, 1, 3, 6, 10, 15]"
      ]
    },
    {
      "line": 5,
      "vars": {
        "pre": "[0, 1, 3, 6, 10, 15]"
      },
      "note": "第 6 行：pre[3]-pre[1] = 6-1 = <b>5</b>，正是 nums[1..2] = 2+3。",
      "out": [
        "[0, 1, 3, 6, 10, 15]",
        "5"
      ]
    },
    {
      "line": 6,
      "vars": {
        "pre": "[0, 1, 3, 6, 10, 15]"
      },
      "note": "第 7 行：pre[5]-pre[2] = 15-3 = <b>12</b>，正是 nums[2..4] = 3+4+5。程序结束 ✔ 查询 O(1)。",
      "out": [
        "[0, 1, 3, 6, 10, 15]",
        "5",
        "12"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp84"), {
  "title": "动态规划：dp 表是怎么被填出来的",
  "sub": "看点：每一步都只用到前两格，所以可以压成两个变量，空间 O(1)",
  "code": [
    "n = 6",
    "dp = [0] * (n + 1)",
    "dp[0] = 1",
    "dp[1] = 1",
    "for i in range(2, n + 1):",
    "    dp[i] = dp[i - 1] + dp[i - 2]",
    "print(dp)",
    "print(dp[n])"
  ],
  "steps": [
    {
      "line": 1,
      "vars": {
        "n": "6",
        "dp": "[0, 0, 0, 0, 0, 0, 0]"
      },
      "note": "开一张长度 n+1 的表，dp[i] 表示「走到第 i 阶的走法数」。",
      "out": []
    },
    {
      "line": 3,
      "vars": {
        "dp": "[1, 1, 0, 0, 0, 0, 0]"
      },
      "note": "边界：0 阶 1 种（什么都不做），1 阶 1 种（迈一步）。<strong>边界错了整张表全错</strong>。",
      "out": []
    },
    {
      "line": 5,
      "vars": {
        "dp": "[1, 1, 2, 3, 5, 8, 13]",
        "i": "6"
      },
      "note": "循环填表：每次只用到 <b>dp[i-1]</b> 和 <b>dp[i-2]</b>，正是「重叠子问题」——所以暴力递归会重复算爆。",
      "out": []
    },
    {
      "line": 6,
      "vars": {
        "dp": "[1, 1, 2, 3, 5, 8, 13]"
      },
      "note": "第 7 行：打印整张 dp 表，是熟悉的斐波那契数列。",
      "out": [
        "[1, 1, 2, 3, 5, 8, 13]"
      ]
    },
    {
      "line": 7,
      "vars": {
        "dp": "[1, 1, 2, 3, 5, 8, 13]"
      },
      "note": "第 8 行：dp[6] = <b>13</b> 种走法。程序结束 ✔ 只用到前两格，可以压成 a、b 两个变量，空间降到 O(1)。",
      "out": [
        "[1, 1, 2, 3, 5, 8, 13]",
        "13"
      ]
    }
  ]
});

