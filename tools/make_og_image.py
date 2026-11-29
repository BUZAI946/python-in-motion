# -*- coding: utf-8 -*-
"""生成首页社交分享图（og:image）+ 站点横幅。

设计约束（老大偏好，见长期记忆）：
  - 编辑部纸媒感：不要渐变、不要 3D、不要霓虹光晕
  - 配色取站点 arcade 真实变量：深夜蓝黑 #0D1220 + 金色 #F5C542
  - 文字全部程序化绘制，保证 100% 准确（不用 AI 生图）

产出：
  assets/og-image.svg   矢量源文件（可再编辑）
  assets/og-image.png   1200x630，社交平台用（SVG 不被支持）

用法：python tools/make_og_image.py
"""
import io
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
W, H = 1200, 630

EDGE_CANDIDATES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]

C = {
    "bg": "#0D1220",
    "panel": "#121A2E",
    "panel2": "#0A0F1B",
    "line": "rgba(255,255,255,0.10)",
    "line2": "rgba(255,255,255,0.18)",
    "text": "#E8ECF4",
    "text2": "#B4BDD0",
    "muted": "#8A94A8",
    "gold": "#F5C542",
    "gold2": "#A8862A",
    "ok": "#3DDC84",
    "info": "#6EC1FF",
}
SANS = "'Microsoft YaHei','PingFang SC','Segoe UI',sans-serif"
MONO = "Consolas,'Cascadia Mono',monospace"

# ---- 左侧文案 ----
BRAND = "Python 动起来"
SUB = "不用装环境，12 关把代码看明白"
KICKER = "P Y T H O N   ·   零 基 础 到 进 阶"
TAGS = ["12 关闯关", "真 Python 判题", "双击就能用"]
FOOT = "github.com/BUZAI946/python-in-motion"

# ---- 右侧代码窗口 ----
CODE = [
    ("1", [("total", C["text"]), (" = ", C["text2"]), ("0", C["gold"])]),
    ("2", [("for ", C["gold"]), ("n", C["text"]), (" in ", C["gold"]),
           ("[", C["text2"]), ("3", C["gold"]), (", ", C["text2"]),
           ("8", C["gold"]), (", ", C["text2"]), ("5", C["gold"]), ("]:", C["text2"])]),
    ("3", [("    total", C["text"]), (" += ", C["text2"]), ("n", C["text"])]),
    ("4", [("print", C["info"]), ("(", C["text2"]), ("total", C["text"]), (")", C["text2"])]),
]
VARS = [("n", "5"), ("total", "16")]
OUT = "16"


def build_svg():
    p = []
    a = p.append
    a('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">' % (W, H, W, H))
    a('<rect width="%d" height="%d" fill="%s"/>' % (W, H, C["bg"]))

    # 极淡的方格底纹，替代渐变（克制、纸媒感）
    a('<g stroke="%s" stroke-width="1">' % "rgba(255,255,255,0.028)")
    for x in range(0, W + 1, 40):
        a('<line x1="%d" y1="0" x2="%d" y2="%d"/>' % (x, x, H))
    for y in range(0, H + 1, 40):
        a('<line x1="0" y1="%d" x2="%d" y2="%d"/>' % (y, W, y))
    a("</g>")

    # 顶部金色细线
    a('<rect x="0" y="0" width="%d" height="4" fill="%s"/>' % (W, C["gold"]))

    # ---------- 左侧 ----------
    L = 72
    a('<text x="%d" y="150" font-family="%s" font-size="15" font-weight="600" '
      'letter-spacing="2.2" fill="%s">%s</text>' % (L, SANS, C["gold"], KICKER))

    a('<text x="%d" y="248" font-family="%s" font-size="66" font-weight="700" '
      'fill="%s">%s</text>' % (L, SANS, C["text"], BRAND))

    a('<rect x="%d" y="278" width="92" height="5" fill="%s"/>' % (L, C["gold"]))

    a('<text x="%d" y="340" font-family="%s" font-size="27" fill="%s">%s</text>'
      % (L, SANS, C["text2"], SUB))

    # 三个标签
    x = L
    for t in TAGS:
        w = 24 + len(t) * 15
        a('<rect x="%d" y="378" width="%d" height="40" rx="6" fill="%s" stroke="%s"/>'
          % (x, w, C["panel"], C["line2"]))
        a('<text x="%d" y="404" font-family="%s" font-size="16" fill="%s">%s</text>'
          % (x + 12, SANS, C["text2"], t))
        x += w + 12

    # 底部来源
    a('<text x="%d" y="558" font-family="%s" font-size="16" fill="%s">%s</text>'
      % (L, MONO, C["muted"], FOOT))

    # ---------- 右侧代码窗口 ----------
    px, py, pw, ph = 700, 132, 428, 366
    a('<rect x="%d" y="%d" width="%d" height="%d" rx="10" fill="%s" stroke="%s"/>'
      % (px, py, pw, ph, C["panel"], C["line2"]))
    # 标题栏
    a('<path d="M%d %d h%d a10 10 0 0 1 10 10 v30 h-%d z" fill="%s"/>'
      % (px, py, pw, pw, C["panel2"]))
    a('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s"/>'
      % (px, py + 40, px + pw, py + 40, C["line"]))
    for i, col in enumerate(["#FF6B6B", C["gold"], C["ok"]]):
        a('<circle cx="%d" cy="%d" r="5" fill="%s"/>' % (px + 22 + i * 18, py + 20, col))
    a('<text x="%d" y="%d" font-family="%s" font-size="13" fill="%s">main.py</text>'
      % (px + pw - 68, py + 25, MONO, C["muted"]))

    # 代码行
    y = py + 82
    for no, parts in CODE:
        a('<text x="%d" y="%d" font-family="%s" font-size="14" fill="%s">%s</text>'
          % (px + 20, y, MONO, "#3E4864", no))
        cx = px + 52
        for txt, col in parts:
            esc = txt.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            a('<text x="%d" y="%d" font-family="%s" font-size="17" fill="%s" '
              'xml:space="preserve">%s</text>' % (cx, y, MONO, col, esc))
            cx += len(txt) * 9.6
        y += 34

    # 分隔
    a('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s"/>'
      % (px + 20, py + 226, px + pw - 20, py + 226, C["line"]))

    # 变量监视
    a('<text x="%d" y="%d" font-family="%s" font-size="12" letter-spacing="1.4" '
      'fill="%s">变量</text>' % (px + 22, py + 254, SANS, C["muted"]))
    vx = px + 22
    for name, val in VARS:
        a('<rect x="%d" y="%d" width="128" height="54" rx="6" fill="%s" stroke="%s"/>'
          % (vx, py + 264, C["panel2"], C["line"]))
        a('<text x="%d" y="%d" font-family="%s" font-size="13" fill="%s">%s</text>'
          % (vx + 12, py + 283, MONO, C["muted"], name))
        a('<text x="%d" y="%d" font-family="%s" font-size="18" font-weight="600" '
          'fill="%s">%s</text>' % (vx + 12, py + 309, MONO, C["gold"], val))
        vx += 140

    # 输出
    a('<text x="%d" y="%d" font-family="%s" font-size="12" letter-spacing="1.4" '
      'fill="%s">输出</text>' % (px + pw - 92, py + 254, SANS, C["muted"]))
    a('<rect x="%d" y="%d" width="70" height="54" rx="6" fill="rgba(61,220,132,.12)" '
      'stroke="rgba(61,220,132,.35)"/>' % (px + pw - 92, py + 264))
    a('<text x="%d" y="%d" font-family="%s" font-size="20" font-weight="600" '
      'fill="%s">%s</text>' % (px + pw - 63, py + 300, MONO, C["ok"], OUT))

    # 右侧竖排标注
    a('<text x="%d" y="%d" font-family="%s" font-size="12" fill="%s">'
      '逐行执行 · 变量实时变化</text>' % (px, py + ph + 34, SANS, C["muted"]))

    a("</svg>")
    return "\n".join(p)


def find_edge():
    for c in EDGE_CANDIDATES:
        if os.path.isfile(c):
            return c
    raise SystemExit("未找到 Edge / Chrome，无法渲染 PNG。")


def main():
    os.makedirs(ASSETS, exist_ok=True)
    svg = build_svg()
    svg_path = os.path.join(ASSETS, "og-image.svg")
    io.open(svg_path, "w", encoding="utf-8", newline="").write(svg)
    print("✔ SVG  %s  (%d 字节)" % (svg_path, len(svg.encode())))

    # 用 HTML 包一层，保证 1200x630 精确截图
    html = (
        '<!DOCTYPE html><html><head><meta charset="utf-8">'
        '<style>html,body{margin:0;padding:0;background:%s;overflow:hidden}'
        'svg{display:block}</style></head><body>%s</body></html>' % (C["bg"], svg)
    )
    tmp = tempfile.mkdtemp(prefix="ogsrc_")
    html_path = os.path.join(tmp, "og.html")
    io.open(html_path, "w", encoding="utf-8", newline="").write(html)

    png_path = os.path.join(ASSETS, "og-image.png")
    edge = find_edge()
    cmd = [edge, "--headless=new", "--disable-gpu", "--hide-scrollbars",
           "--force-device-scale-factor=1",
           "--window-size=%d,%d" % (W, H),
           "--screenshot=" + png_path,
           "file:///" + html_path.replace("\\", "/")]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
    if not os.path.isfile(png_path):
        print(r.stdout[-800:]); print(r.stderr[-800:])
        raise SystemExit("PNG 生成失败。")
    print("✔ PNG  %s  (%d 字节)" % (png_path, os.path.getsize(png_path)))


if __name__ == "__main__":
    main()
