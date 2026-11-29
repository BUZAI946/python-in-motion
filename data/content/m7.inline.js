VP.mount(document.getElementById("vp71"), {
  "title": "栈实战：括号是怎么被「接住」的",
  "sub": "看点：左括号一律入栈，右括号必须和栈顶配对，配对成功就弹出——最后栈空才算合法",
  "code": [
    "s = \"([{}])\"",
    "stack = []",
    "pairs = {')': '(', ']': '[', '}': '{'}",
    "for ch in s:",
    "    if ch in \"([{\":",
    "        stack.append(ch)",
    "    elif stack and stack[-1] == pairs[ch]:",
    "        stack.pop()",
    "print(stack)",
    "print(len(stack) == 0)"
  ],
  "steps": [
    {
      "line": 0,
      "vars": {
        "s": "([{}])"
      },
      "note": "第 1 行：准备要检查的括号串 <b>([{}])</b>，栈一开始是空的。",
      "out": []
    },
    {
      "line": 2,
      "vars": {
        "s": "([{}])",
        "stack": "[]",
        "pairs": "配对表"
      },
      "note": "第 3 行：建一张 <b>右括号 → 左括号</b> 的配对表，等会儿靠它认亲。",
      "out": []
    },
    {
      "line": 5,
      "vars": {
        "stack": "['(', '[', '{']",
        "ch": "{",
        "pairs": "配对表"
      },
      "note": "扫描前半段：遇到 ( [ { 三个左括号，依次 <b>入栈</b>，栈顶现在是 {。",
      "out": []
    },
    {
      "line": 7,
      "vars": {
        "stack": "[]",
        "ch": ")",
        "pairs": "配对表"
      },
      "note": "扫描后半段：} ] ) 每个右括号都刚好和栈顶配对，配一个 <b>弹一个</b>，栈被清空。",
      "out": []
    },
    {
      "line": 8,
      "vars": {
        "stack": "[]"
      },
      "note": "第 9 行：打印栈 → <b>空列表</b>，说明没有落单的左括号。",
      "out": [
        "[]"
      ]
    },
    {
      "line": 9,
      "vars": {
        "stack": "[]"
      },
      "note": "第 10 行：栈空 → <b>True</b>，这串括号合法。程序结束 ✔ 要是中途配对不上或最后栈不空，就是非法。",
      "out": [
        "[]",
        "True"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp72"), {
  "title": "最小堆：push 四个数，堆顶一直是最小值",
  "sub": "看点：内部数组不是有序的，但 h[0] 永远是最小；heappop 弹出的也一定是最小",
  "code": [
    "import heapq",
    "h = []",
    "for x in [5, 2, 9, 1]:",
    "    heapq.heappush(h, x)",
    "print(h)",
    "print(heapq.heappop(h))",
    "print(heapq.nlargest(2, h))"
  ],
  "steps": [
    {
      "line": 1,
      "vars": {
        "h": "[]"
      },
      "note": "第 2 行：空堆起步。注意 heapq 不是类，就是一堆操作普通 list 的函数。",
      "out": []
    },
    {
      "line": 3,
      "vars": {
        "h": "[1, 2, 9, 5]",
        "x": "1"
      },
      "note": "第 3-4 行依次 push 5、2、9、1：每塞一个都会 <b>上浮</b>，保证父 ≤ 子。最终数组看起来乱，但 <b>h[0]=1</b> 确实最小。",
      "out": []
    },
    {
      "line": 4,
      "vars": {
        "h": "[1, 2, 9, 5]"
      },
      "note": "第 5 行：打印堆内部数组——它<strong>不是</strong>排序结果，只满足堆序，别被顺序骗了。",
      "out": [
        "[1, 2, 9, 5]"
      ]
    },
    {
      "line": 5,
      "vars": {
        "h": "[2, 5, 9]"
      },
      "note": "第 6 行：heappop 弹出 <b>1</b>（最小值），剩下的元素自动重整成新堆。",
      "out": [
        "[1, 2, 9, 5]",
        "1"
      ]
    },
    {
      "line": 6,
      "vars": {
        "h": "[2, 5, 9]"
      },
      "note": "第 7 行：nlargest(2) 取最大的两个并按降序返回。程序结束 ✔ 记牢：<b>heapq 是最小堆</b>。",
      "out": [
        "[1, 2, 9, 5]",
        "1",
        "[9, 5]"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp73"), {
  "title": "并查集：三次合并之后谁和谁连通",
  "sub": "看点：union 只改根节点的父指针；find 带路径压缩，查一次就把沿途节点压平",
  "code": [
    "parent = list(range(6))",
    "def find(x):",
    "    while parent[x] != x:",
    "        parent[x] = parent[parent[x]]",
    "        x = parent[x]",
    "    return x",
    "def union(a, b):",
    "    ra, rb = find(a), find(b)",
    "    if ra != rb:",
    "        parent[rb] = ra",
    "union(1, 2)",
    "union(2, 3)",
    "print(find(1) == find(3))",
    "print(parent)"
  ],
  "steps": [
    {
      "line": 0,
      "vars": {
        "parent": "[0, 1, 2, 3, 4, 5]"
      },
      "note": "第 1 行：6 个点，每个点的父节点先指向自己——各自为王。",
      "out": []
    },
    {
      "line": 6,
      "vars": {
        "parent": "[0, 1, 2, 3, 4, 5]"
      },
      "note": "第 2-9 行：写好 find（带<b>路径压缩</b>）和 union（根不同才合并）。",
      "out": []
    },
    {
      "line": 10,
      "vars": {
        "parent": "[0, 1, 1, 3, 4, 5]"
      },
      "note": "union(1, 2)：2 的根挂到 1 下面，1 和 2 成一派。",
      "out": []
    },
    {
      "line": 11,
      "vars": {
        "parent": "[0, 1, 1, 1, 4, 5]"
      },
      "note": "union(2, 3)：find(2) 会压平到 1，再把 3 的根挂到 1 下面——<b>1、2、3 全成一派</b>。",
      "out": []
    },
    {
      "line": 12,
      "vars": {
        "parent": "[0, 1, 1, 1, 4, 5]"
      },
      "note": "第 13 行：find(1) 和 find(3) 都返回 1 → <b>True</b>，连通成立。",
      "out": [
        "True"
      ]
    },
    {
      "line": 13,
      "vars": {
        "parent": "[0, 1, 1, 1, 4, 5]"
      },
      "note": "第 14 行：打印 parent 数组。程序结束 ✔ 数 <b>parent[i]==i</b> 的个数就是连通分量数。",
      "out": [
        "True",
        "[0, 1, 1, 1, 4, 5]"
      ]
    }
  ]
});

VP.mount(document.getElementById("vp74"), {
  "title": "Counter：一行搞定频次统计",
  "sub": "看点：不用先判空再 +1，Counter 直接把整串吃进去；most_common 按频次降序返回",
  "code": [
    "from collections import Counter",
    "s = \"abracadabra\"",
    "c = Counter(s)",
    "print(c['a'])",
    "print(c['z'])",
    "print(c.most_common(2))"
  ],
  "steps": [
    {
      "line": 1,
      "vars": {
        "s": "abracadabra"
      },
      "note": "第 2 行：准备字符串。手写计数要 <b>if ch not in d: d[ch]=0</b> 再 +1，挺啰嗦。",
      "out": []
    },
    {
      "line": 2,
      "vars": {
        "s": "abracadabra",
        "c": "Counter(...)"
      },
      "note": "第 3 行：Counter(s) 一次扫完，得到 <b>字符 → 次数</b> 的字典。",
      "out": []
    },
    {
      "line": 3,
      "vars": {
        "c": "Counter(...)"
      },
      "note": "第 4 行：c['a'] → <b>5</b>，a 出现了 5 次。",
      "out": [
        "5"
      ]
    },
    {
      "line": 4,
      "vars": {
        "c": "Counter(...)"
      },
      "note": "第 5 行：查不存在的 'z' 返回 <b>0</b> 而不是 KeyError——这是 Counter 比普通 dict 省心的地方。",
      "out": [
        "5",
        "0"
      ]
    },
    {
      "line": 5,
      "vars": {
        "c": "Counter(...)"
      },
      "note": "第 6 行：most_common(2) 返回频次最高的两个。程序结束 ✔ 找第一个不重复字符，就是先 Counter 再扫一遍。",
      "out": [
        "5",
        "0",
        "[('a', 5), ('b', 2)]"
      ]
    }
  ]
});

