# -*- coding: utf-8 -*-
"""Python 动起来 · 构建期工具链（建议 16）
============================================================
单一数据源：data/pages.json（12 关的标题 / 描述 / 主题色 / 脚本清单 / 内容引用）
唯一模板  ：tools/page.template.html（HUD、head、页脚导航骨架只有这一份）
内容片段  ：data/content/*.html / *.js（各关课程正文、Boss、动画配置）

用法（在 python-in-motion/ 目录下执行）：
  python tools/build.py --init    首次从现有 12 页切分出数据源与模板（仅建工具链时跑一次）
  python tools/build.py --check   渲染 12 页并与磁盘页面逐字节比对（零回归校验）
  python tools/build.py --build   渲染并写入 12 页（改了数据源 / 模板后重新生成）

设计取舍：产物仍是 12 个静态 HTML，不做运行时单页模板。
  这样 file:// 双击可用、URL 不变（pageId() 存档键不变）、首屏无需 JS，
  且「生成结果 == 现有页面」可逐字节证明零回归。

建议 22：页脚导航由构建器按 IDS 顺序生成（{{PAGENAV}}），
  改顺序只动 IDS，12 页自动跟着变，不需要手改任何一页。
"""
import os
import re
import json
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
CONTENT = os.path.join(DATA, "content")
TOOLS = os.path.join(ROOT, "tools")
TPL = os.path.join(TOOLS, "page.template.html")
PJSON = os.path.join(DATA, "pages.json")
IDS = ["m%d" % i for i in range(12)]
KEYS = ["TITLE", "DESC", "BODY_ATTR", "H1", "SUB", "SCRIPTS", "CONTENT", "BOSS", "INLINE", "PAGENAV", "PAGE"]
INIT_KEYS = [k for k in KEYS if k != "PAGENAV"]
# 只对模板本身做一次性替换：内容片段里出现字面 {{x}}（Python f-string 教学）不会被误伤
TOKEN_RE = re.compile(r"\{\{(" + "|".join(KEYS) + r")\}\}")


def read(p):
    with open(p, encoding="utf-8", newline="") as f:
        return f.read()


def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="") as f:
        f.write(s)


def split(s):
    """把一页切成「配置字段」+「内容片段」+「用于模板替换的原文块」。"""
    d = {}
    d["TITLE"] = re.search(r"<title>(.*?)</title>", s, re.S).group(1)
    d["DESC"] = re.search(r'<meta name="description" content="(.*?)">', s, re.S).group(1)
    d["BODY_ATTR"] = re.search(r"<body([^>]*)>", s).group(1)
    d["H1"] = re.search(r'<h1 class="page-title">(.*?)</h1>', s, re.S).group(1)
    d["SUB"] = re.search(r'<p class="page-sub">(.*?)</p>', s, re.S).group(1)

    i_main = s.index('<main class="wrap">')
    # 第一个「章节注释」也在 <div class="sec"> 之前，且每关不同，必须一并归入内容片段
    i_c = s.index('<!-- ========== ', i_main)
    i_b = s.index('<!-- ========== BOSS 战 ========== -->')
    if i_c >= i_b:
        raise SystemExit("split(): 未找到第一个章节注释")
    i_me = s.index('</main>')
    d["CONTENT"] = s[i_c:i_b]
    d["BOSS"] = s[i_b:i_me]

    i_s = s.index('<script src="assets/engine.js"></script>')
    i_i = s.index('<script>', i_s)
    scripts_block = s[i_s:i_i]
    d["scripts"] = re.findall(r'<script src="assets/([^"]+)\.js"></script>', scripts_block)
    i_ie = s.index('</script>', i_i)
    d["INLINE"] = s[i_i + len('<script>'):i_ie]

    d["_raw"] = {
        "TITLE": '<title>' + d["TITLE"] + '</title>',
        "DESC": 'content="' + d["DESC"] + '"',
        "BODY_ATTR": '<body' + d["BODY_ATTR"] + '>',
        "H1": '<h1 class="page-title">' + d["H1"] + '</h1>',
        "SUB": '<p class="page-sub">' + d["SUB"] + '</p>',
        "CONTENT": d["CONTENT"],
        "BOSS": d["BOSS"],
        "SCRIPTS": scripts_block,
        "INLINE": '<script>' + d["INLINE"] + '</script>'
    }
    return d


def do_init():
    """以 m0.html 为基底生成唯一模板；把 12 页内容切到 data/content/。"""
    # 工具链建好后，模板与数据源由人工维护（含 og meta / 页脚导航等手工内容）。
    # 误跑 --init 会覆盖它们，因此这里直接拒绝，引导改用 --check / --build。
    if os.path.exists(TPL) or os.path.exists(PJSON):
        raise SystemExit("--init 仅用于首次搭建工具链；模板/数据源已存在，请改用 --check / --build")
    base = read(os.path.join(ROOT, "m0.html"))
    b = split(base)
    tpl = base
    # 保留标签、只把「值」换成占位符；内容大段整块替换。
    # 顺序上先大段后小段，避免短片段误命中大段内部。
    repl = [
        ("CONTENT", b["_raw"]["CONTENT"], "{{CONTENT}}"),
        ("BOSS", b["_raw"]["BOSS"], "{{BOSS}}"),
        ("INLINE", b["_raw"]["INLINE"], "<script>{{INLINE}}</script>"),
        ("SCRIPTS", b["_raw"]["SCRIPTS"], "{{SCRIPTS}}"),
        ("TITLE", b["_raw"]["TITLE"], "<title>{{TITLE}}</title>"),
        ("DESC", b["_raw"]["DESC"], 'content="{{DESC}}"'),
        ("BODY_ATTR", b["_raw"]["BODY_ATTR"], "<body{{BODY_ATTR}}>"),
        ("H1", b["_raw"]["H1"], '<h1 class="page-title">{{H1}}</h1>'),
        ("SUB", b["_raw"]["SUB"], '<p class="page-sub">{{SUB}}</p>')
    ]
    for k, raw, token in repl:
        n = tpl.count(raw)
        if n != 1:
            raise SystemExit("模板基底中 %s 原文块命中 %d 次（应为 1）" % (k, n))
        tpl = tpl.replace(raw, token, 1)
    # 页脚导航由构建器按 IDS 顺序生成，模板里只留一个占位符
    m = re.search(r"<!-- PAGENAV -->.*?<!-- /PAGENAV -->", tpl, re.S)
    if m:
        tpl = tpl.replace(m.group(0), "{{PAGENAV}}", 1)
    if not all(("{{" + k + "}}") in tpl for k in INIT_KEYS):
        raise SystemExit("模板占位符不齐")
    write(TPL, tpl)

    pages = {}
    for pid in IDS:
        d = split(read(os.path.join(ROOT, pid + ".html")))
        write(os.path.join(CONTENT, pid + ".content.html"), d["CONTENT"])
        write(os.path.join(CONTENT, pid + ".boss.html"), d["BOSS"])
        write(os.path.join(CONTENT, pid + ".inline.js"), d["INLINE"])
        pages[pid] = {
            "TITLE": d["TITLE"],
            "DESC": d["DESC"],
            "BODY_ATTR": d["BODY_ATTR"],
            "H1": d["H1"],
            "SUB": d["SUB"],
            "scripts": d["scripts"],
            "CONTENT": "@file:content/%s.content.html" % pid,
            "BOSS": "@file:content/%s.boss.html" % pid,
            "INLINE": "@file:content/%s.inline.js" % pid
        }
    meta = {
        "version": 1,
        "note": "Python 动起来 · 单一数据源。改标题/描述/主题色/脚本清单改这里；改课程内容改 data/content/；改全站骨架改 tools/page.template.html，然后 python tools/build.py --build",
        "template": "tools/page.template.html",
        "pages": pages
    }
    write(PJSON, json.dumps(meta, ensure_ascii=False, indent=2) + "\n")
    print("[init] 已生成 %s 与 %s（%d 页）" % (TPL, PJSON, len(IDS)))


def load_meta():
    meta = json.loads(read(PJSON))
    if meta.get("version") != 1:
        raise SystemExit("pages.json 版本不符")
    if set(meta.get("pages", {})) != set(IDS):
        raise SystemExit("pages.json 页集合与 IDS 不一致：%s" % sorted(meta.get("pages", {})))
    return meta


def page_nav(pid, meta):
    """按 IDS 顺序生成「上一关 / 关卡地图 / 下一关」；首尾关用禁用态占位，保证三栏对齐。"""
    cfg = meta["pages"]
    i = IDS.index(pid)

    def item(cls, href, key, text, disabled=False):
        if disabled:
            return ('<span class="pn-item %s pn-disabled"><span class="pn-k">%s</span>'
                    '<span class="pn-t">%s</span></span>' % (cls, key, text))
        return ('<a class="pn-item %s" href="%s"><span class="pn-k">%s</span>'
                '<span class="pn-t">%s</span></a>' % (cls, href, key, text))

    prev = (item("pn-prev", IDS[i - 1] + ".html", "← 上一关", cfg[IDS[i - 1]]["H1"])
            if i > 0 else item("pn-prev", "", "← 上一关", "已经是第一关", True))
    nxt = (item("pn-next", IDS[i + 1] + ".html", "下一关 →", cfg[IDS[i + 1]]["H1"])
           if i < len(IDS) - 1 else item("pn-next", "", "下一关 →", "12 关全部通关 🎉", True))
    mid = item("pn-map", "index.html", "🗺 关卡地图", "返回首页")
    return ("<!-- PAGENAV -->\n"
            '<nav class="page-nav" aria-label="关卡导航">\n'
            "  " + prev + "\n  " + mid + "\n  " + nxt + "\n"
            "</nav>\n<!-- /PAGENAV -->")


def render(tpl, pid, cfg, meta):
    vals = {k: cfg[k] for k in ["TITLE", "DESC", "BODY_ATTR", "H1", "SUB"]}
    lines = []
    for x in cfg["scripts"]:
        # 脚本名只写主干（engine / boss / ...），扩展名由构建器补；
        # 同时校验文件真实存在，避免「数据源与页面一起错、--check 却显示一致」。
        if "." in x:
            raise SystemExit("%s：脚本名不应带扩展名（%s），构建器会自动补 .js" % (pid, x))
        if not os.path.exists(os.path.join(ROOT, "assets", x + ".js")):
            raise SystemExit("%s：脚本文件不存在 assets/%s.js" % (pid, x))
        lines.append('<script src="assets/%s.js"></script>\n' % x)
    vals["SCRIPTS"] = "".join(lines)
    for k in ["CONTENT", "BOSS", "INLINE"]:
        ref = cfg[k]
        if not ref.startswith("@file:"):
            raise SystemExit("%s 的 %s 引用格式错误" % (pid, k))
        vals[k] = read(os.path.join(DATA, ref[len("@file:"):]))
    vals["PAGE"] = pid
    vals["PAGENAV"] = page_nav(pid, meta)
    # 一次性替换模板中的占位符，不扫描已插入的内容片段
    out = TOKEN_RE.sub(lambda m: vals[m.group(1)], tpl)
    left = TOKEN_RE.findall(out)
    if left:
        raise SystemExit("%s：渲染后仍有未替换占位符 %s" % (pid, left))
    return out


def first_diff(a, b):
    n = min(len(a), len(b))
    for i in range(n):
        if a[i] != b[i]:
            return i, a[max(0, i - 40):i + 40], b[max(0, i - 40):i + 40]
    return n, "", ""


def main():
    import argparse
    ap = argparse.ArgumentParser(description="Python 动起来 · 构建期工具链")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--init", action="store_true", help="首次搭建工具链（拒绝覆盖已有模板）")
    g.add_argument("--check", action="store_true", help="渲染并与磁盘逐字节比对（默认）")
    g.add_argument("--build", action="store_true", help="按数据源重新生成 12 页")
    args = ap.parse_args()
    mode = "--init" if args.init else ("--build" if args.build else "--check")
    if mode == "--init":
        do_init()
        return
    meta = load_meta()
    tpl = read(TPL)
    bad = 0
    for pid in IDS:
        got = render(tpl, pid, meta["pages"][pid], meta)
        target = os.path.join(ROOT, pid + ".html")
        # 新增关卡时目标文件尚不存在：--build 应直接创建，--check 则如实报不一致
        cur = read(target) if os.path.exists(target) else None
        if got == cur:
            print("  [OK] %-8s 与数据源一致（%d 字节）" % (pid + ".html", len(got.encode("utf-8"))))
        elif mode == "--build":
            write(target, got)
            print("  [OK] %-8s 已按数据源同步（%d 字节）" % (pid + ".html", len(got.encode("utf-8"))))
        else:
            bad += 1
            if cur is None:
                print("  [!!] %-8s 目标文件尚不存在（先跑 --build 创建）" % (pid + ".html",))
            else:
                i, ga, gb = first_diff(got, cur)
                print("  [!!] %-8s 不一致，首个差异 @%d\n       生成: %r\n       磁盘: %r"
                      % (pid + ".html", i, ga, gb))
    if mode == "--build":
        print("\n[build] 完成。请再跑一次 --check 确认一致。")
    elif bad == 0:
        print("\n[check] 全部通过：12 页与「单一数据源 + 唯一模板」逐字节一致，零回归。")
    else:
        print("\n[check] %d 页不一致" % bad)
        sys.exit(1)


if __name__ == "__main__":
    main()
