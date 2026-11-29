# Python 动起来 · 零基础 Python 闯关实验室

<p align="center">
  <img src="assets/readme-banner.png" alt="Python 动起来：不用装环境，12 关把 Python 跑明白" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT%20%2B%20CC%20BY--NC--SA%204.0-2563EB?style=flat-square" alt="license"></a>
  <a href="https://github.com/BUZAI946/python-in-motion/stargazers"><img src="https://img.shields.io/github/stars/BUZAI946/python-in-motion?style=flat-square&color=F5C542" alt="stars"></a>
  <img src="https://img.shields.io/badge/Python-3.8%2B-3776AB?style=flat-square&logo=python&logoColor=white" alt="python">
  <img src="https://img.shields.io/badge/%E5%85%B3%E5%8D%A1-12%20%E5%85%B3-F5C542?style=flat-square" alt="12 levels">
  <img src="https://img.shields.io/badge/%E5%88%A4%E9%A2%98%E7%94%A8%E4%BE%8B-154%20%E6%9D%A1-3DDC84?style=flat-square" alt="154 tests">
</p>

> 不用装环境，12 关把 Python 跑明白：逐行看代码执行动画、写完当场跑真 Python 判题、攒 XP 打 Boss 解锁下一关。零基础 / 计算机二级 / 蓝桥杯备考适用。
> **纯静态站点**：无框架、无后端、无构建依赖。双击 `index.html` 就能用，`file://` 下功能完整。

---

## ✨ 特性

- **12 关全部上线**（零基础篇 M0-M6 + 进阶实战篇 M7-M11），每关含课程正文、选择题、编程题、Boss 战。
- **页面内真判题**：Pyodide 在 Web Worker 里跑真 Python，支持 `stdin` 与函数调用两种测试模式，超时自动终止，不会卡死页面。
- **代码执行可视化**：变量视角播放器（VP）逐行走代码、逐帧看变量；算法视角播放器（SP）演示冒泡 / 选择 / 插入排序。可暂停、回退、调速，支持键盘操作。
- **游戏化进度**：XP / 等级 / 连击 / 徽章 / 按关独立记账，Boss 通关解锁下一关并 +100 XP。
- **存档可迁移**：进度存 `localStorage`，支持导出 / 导入 JSON，带 schema 校验与旧存档自动迁移。
- **双主题**：街机风（默认）与纸媒风一键切换；响应式、键盘可达、尊重 `prefers-reduced-motion`。
- **离线可用**：除首次加载 Pyodide 需联网外，课程内容、动画、主题全部本地。

---

## 🚀 快速开始

三种方式，任选其一：

```bash
# 方式 1：最简单 —— 直接双击 index.html（file:// 协议已验证可用）

# 方式 2：起个本地静态服务（推荐，地址栏更干净）
cd python-in-motion
python -m http.server 8765
# 打开 http://127.0.0.1:8765/

# 方式 3：部署到 GitHub Pages
# 把本目录作为仓库根目录推送，Settings → Pages → 从 main 分支根目录部署即可
```

> 首次点「运行代码 / 提交判题」需联网加载 Pyodide（约 10MB），之后浏览器缓存可离线使用。
> 加载失败不影响看课与看动画，联网后刷新即可重试。

---

## 📁 目录结构

```
python-in-motion/
├── index.html              首页：关卡地图、数据看板、徽章墙、存档管理
├── m0.html … m11.html      12 个关卡页（由工具链生成，勿手改）
├── demo_player.html        变量视角播放器样片
├── demo_sort.html          算法视角播放器样片
├── 404.html                GitHub Pages 自定义 404
├── assets/
│   ├── theme.css           主题层：配色、响应式、可访问性、打印样式
│   ├── engine.js           进度引擎：XP / 徽章 / 存档 / 选择题 / 主题切换
│   ├── judge.js            判题引擎：Pyodide Web Worker、超时、三 CDN 回退
│   ├── boss.js             Boss 计时与通关判定（12 页共用）
│   ├── vp.js / sp.js       两个可视化播放器
│   ├── highlight.js        运行时代码着色（不改动 pre.textContent）
│   └── favicon.svg         站点图标
├── data/
│   ├── pages.json          ★ 单一数据源：12 页标题 / 描述 / 主题色 / 脚本清单
│   ├── content/            36 个内容片段（每关 content / boss / inline）
│   ├── mounts.json         播放器配置快照（自动生成）
│   └── trace_report.json   sys.settrace 真实执行轨迹（自动生成）
└── tools/
    ├── page.template.html  ★ 唯一页面模板（HUD / head / 骨架只有这一份）
    ├── build.py            --check / --build 渲染与零回归校验
    ├── collect_mounts.js   从页面内联脚本采集 VP / SP 配置
    └── verify_steps.py     sys.settrace 校验手写动画步骤并生成骨架
```

---

## 🧩 内容怎么改

12 个关卡页**不是手写维护的**，改内容请走数据源：

| 想改什么 | 改哪里 | 然后执行 |
|---|---|---|
| 标题 / 描述 / 主题色 / 脚本清单 | `data/pages.json` | `python tools/build.py --build` |
| 课程正文、题目、Boss 内容 | `data/content/mX.content.html`、`mX.boss.html` | 同上 |
| 动画配置（VP / SP 挂载） | `data/content/mX.inline.js` | 同上 |
| 全站 HUD / head / 页脚骨架 | `tools/page.template.html` | 同上 |

```bash
python tools/build.py --check   # 渲染 12 页并与磁盘逐字节比对，证明零回归
python tools/build.py --build   # 按数据源重新生成 12 页
```

> `--init` 仅在首次搭建工具链时使用；模板/数据源已存在时会直接拒绝执行，请改用 `--check` / `--build`。
> 首页 `index.html`、两个 demo 页、`404.html` 是独立静态页，不在构建管理范围内，直接改即可。

设计取舍：产物仍是 12 个静态 HTML，**不做运行时单页模板**。这样 `file://` 双击可用、URL 不变（`pageId()` 存档键不变）、首屏无需 JS，且「生成结果 == 现有页面」可逐字节证明零回归。

---

## ⚙️ 判题怎么跑

- Pyodide 运行在 **Blob Web Worker** 中，与主线程隔离；死循环 / 超长输出由 `worker.terminate()` 兜底（初始化 90s、单次运行 10s）。
- CDN 顺序：`cdn.jsdelivr.net` → `fastly.jsdelivr.net` → `unpkg.com`；任一失败清空加载态，下次点击自动重试。
- 每组用例独立 `globals`，`sys.stdout` / `sys.stdin` 临时替换并在 `finally` 还原，用例之间不串状态。
- 支持两种测试：`{"stdin": "...", "expect": "..."}` 比对标准输出，或 `{"call": "f(3)", "expect": "6"}` 用 `repr()` 比对返回值。
- 代码着色只改 DOM 里的 `<span>`，**硬保证 `pre.textContent` 不变**，判题取到的源码永远是原始文本。

---

## 💾 存档说明

进度存在浏览器 `localStorage`（键 `pyquest_save_v1`），仅本机 + 本浏览器有效。清缓存 / 换浏览器会丢档，别用无痕模式学。首页提供「导出存档（JSON）」与「导入存档」，建议定期备份。导入时会做 schema 校验，并把旧版存档里混入的选择题键自动迁移到 `quizDone`。

---

## ✅ 验证

改完内容建议跑一遍（脚本位于工作区，不依赖第三方包）：

| 层 | 检查内容 |
|---|---|
| 静态 | JS 语法、内联脚本、脚本引用、12 页结构、判题用例、引擎接口、数据源一致性、轨迹校验、着色器 |
| 浏览器 | Edge 无头 `--dump-dom`，校验 JS 执行后才出现的 DOM 产物与控制台错误 |
| 着色不变量 | 12 页所有 `<pre>` 着色前后纯文本逐字符一致 |
| 端到端 | 模拟存档 → 刷新 → Boss 通关 → 解锁 / +100 XP / 发徽章全链路 |

另有 `file://` 协议专项验证，确保本地双击打开时 VP、判题、Boss、着色全部正常。

---

## 🗺 路线图

- **零基础篇 M0–M6**：✅ 已上线
- **进阶实战篇 M7–M11**：✅ 已上线（数据结构 / 算法全家桶 / 工程与性能 / 竞赛实战 / 刷题场 OJ）

---

## 📜 License

本项目采用**代码与内容分离的双许可**：

| 范围 | 许可 |
| :--- | :--- |
| **代码**：脚本、样式、构建工具、配置文件 | [MIT](./LICENSE) |
| **讲解文字与内容**：正文、题面、解析、说明文档 | [CC BY-NC-SA 4.0](./LICENSE-CONTENT.md) |

## 🤝 致谢

- **BUZAI946** —— 设计与开发
- 技术支撑：[Pyodide](https://pyodide.org/)（在浏览器里运行真正的 CPython）
- 测试环境：Python 3.13 · Edge / Chrome
- 鸣谢：所有开源贡献者与提出问题、帮忙纠错的朋友

## 🆘 反馈 / 纠错

| 渠道 | 适用场景 | 响应时间 |
| :---: | :--- | :---: |
| **[Issue](https://github.com/BUZAI946/python-in-motion/issues/new)** | 错别字 · 内容错误 · 改进建议（**最推荐**） | 1-3 天 |
| **[Pull Request](https://github.com/BUZAI946/python-in-motion/pulls)** | 直接贡献内容或代码 | 2-5 天 |
| **QQ：3214270981** | 中文用户快速沟通 · 紧急勘误 | 1-3 天 |
| **邮箱：3214270981@qq.com** | 正式合作 · 商务对接 · 需要留痕 | 1-3 天 |

> ⚠️ 加 QQ 前请务必在验证消息里注明「`python-in-motion + 反馈/纠错`」——不写明来意可能被忽略；广告 / 无关申请一律忽略。
>
> 💡 涉及具体关卡 / 代码行号 / 复现步骤时，**优先用 Issue**，这样也能帮到后来遇到同样问题的人。
>
> 🔒 **隐私承诺**：QQ 与邮箱仅用于必要沟通，不会被加入任何群、不会分享给第三方。
