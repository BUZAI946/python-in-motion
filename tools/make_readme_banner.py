# -*- coding: utf-8 -*-
"""生成 README 顶部横幅（GitHub 仓库首屏）。

与 og-image 同一套视觉语言，但比例不同（1280x400），构图更横向：
左侧品牌 + 一句话说明，中间 12 关关卡进度条，右侧关键数字。

配色取 theme.css 的 arcade 真实变量：深夜蓝黑 #0D1220 + 金 #F5C542。

产出：
  assets/readme-banner.svg   矢量源
  assets/readme-banner.png   1280x400（GitHub README 用）

用法：python tools/make_readme_banner.py
"""
import io
import os
import subprocess
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
W, H = 1280, 400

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
    "foot": "#5C6884",
    "foot_cn": "#8FA0BE",
    "gold": "#F5C542",
    "ok": "#3DDC84",
    "info": "#6EC1FF",
}
SANS = "'Microsoft YaHei','PingFang SC','Segoe UI',sans-serif"
MONO = "Consolas,'Cascadia Mono',monospace"

BRAND = "Python 动起来"
SUB = "不用装环境，12 关把 Python 跑明白"
SUB2 = "逐行看代码执行 · 写完当场判题 · 攒 XP 打 Boss"
REPO_GH = "github.com/BUZAI946/python-in-motion"
REPO_GC = "gitcode.com/SUXI946/python-in-motion"

# 12 关：前 6 关零基础篇，后 6 关进阶篇
LV = ["M0", "M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11"]

STATS = [("12", "关卡"), ("154", "判题用例"), ("51", "动画"), ("2", "主题")]


def build_svg():
    p = []
    a = p.append
    a('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">' % (W, H, W, H))
    a('<rect width="%d" height="%d" fill="%s"/>' % (W, H, C["bg"]))

    # 细网格
    a('<g stroke="rgba(255,255,255,0.026)" stroke-width="1">')
    for x in range(0, W + 1, 40):
        a('<line x1="%d" y1="0" x2="%d" y2="%d"/>' % (x, x, H))
    for y in range(0, H + 1, 40):
        a('<line x1="0" y1="%d" x2="%d" y2="%d"/>' % (y, W, y))
    a("</g>")

    # 上下金线
    a('<rect x="0" y="0" width="%d" height="3" fill="%s"/>' % (W, C["gold"]))
    a('<rect x="0" y="%d" width="%d" height="3" fill="%s" opacity="0.55"/>' % (H - 3, W, C["gold"]))

    # ---------- 左侧：品牌 ----------
    L = 60
    a('<text x="%d" y="72" font-family="%s" font-size="18" font-weight="600" '
      'letter-spacing="2.6" fill="%s">P Y T H O N   ·   零 基 础 到 进 阶</text>'
      % (L, SANS, C["gold"]))

    a('<text x="%d" y="172" font-family="%s" font-size="54" font-weight="700" '
      'fill="%s">%s</text>' % (L, SANS, C["text"], BRAND))

    a('<rect x="%d" y="200" width="86" height="4" fill="%s"/>' % (L, C["gold"]))

    a('<text x="%d" y="254" font-family="%s" font-size="23" fill="%s">%s</text>'
      % (L, SANS, C["text2"], SUB))
    a('<text x="%d" y="296" font-family="%s" font-size="17" fill="%s">%s</text>'
      % (L, SANS, C["muted"], SUB2))
    # 双平台地址：国内镜像在上（受众主要在国内），国际镜像在下。
    # 用中文标签而非缩写，避免读者分不清哪个是国内。
    for _y, _label, _url in ((330, "国内镜像", REPO_GC), (352, "国际镜像", REPO_GH)):
        a('<text x="%d" y="%d" font-family="%s" font-size="13" fill="%s">%s</text>'
          % (L, _y, SANS, C["foot_cn"], _label))
        a('<text x="%d" y="%d" font-family="%s" font-size="13" fill="%s">%s</text>'
          % (L + 62, _y, MONO, C["foot"], _url))

    # ---------- 右侧：12 关进度条 ----------
    rx = 700
    a('<text x="%d" y="72" font-family="%s" font-size="13" letter-spacing="1.6" '
      'fill="%s">12 关 · 零基础篇 M0-M6 ＋ 进阶实战篇 M7-M11</text>' % (rx, SANS, C["muted"]))

    # 两排，每排 6 个
    bw, gap = 76, 14
    for row in range(2):
        for i in range(6):
            idx = row * 6 + i
            x = rx + i * (bw + gap)
            y = 96 + row * 62
            done = True  # 12 关全部上线
            fill = "rgba(245,197,66,0.12)" if done else C["panel"]
            a('<rect x="%d" y="%d" width="%d" height="46" rx="6" fill="%s" stroke="%s"/>'
              % (x, y, bw, fill, C["line2"]))
            a('<text x="%d" y="%d" font-family="%s" font-size="14" font-weight="600" '
              'fill="%s" text-anchor="middle">%s</text>'
              % (x + bw // 2, y + 28, MONO, C["gold"], LV[idx]))

    # ---------- 右下：关键数字 ----------
    sx = rx
    sy = 288
    for val, name in STATS:
        a('<text x="%d" y="%d" font-family="%s" font-size="30" font-weight="700" '
          'fill="%s">%s</text>' % (sx, sy, MONO, C["gold"], val))
        a('<text x="%d" y="%d" font-family="%s" font-size="13" fill="%s">%s</text>'
          % (sx + (len(val) * 18) + 8, sy, SANS, C["muted"], name))
        sx += 150

    a("</svg>")
    return "\n".join(p)


def find_edge():
    for c in EDGE_CANDIDATES:
        if os.path.isfile(c):
            return c
    raise SystemExit("未找到 Edge / Chrome")


def main():
    os.makedirs(ASSETS, exist_ok=True)
    svg = build_svg()
    svg_path = os.path.join(ASSETS, "readme-banner.svg")
    io.open(svg_path, "w", encoding="utf-8", newline="").write(svg)
    print("✔ SVG  %s  (%d 字节)" % (svg_path, len(svg.encode())))

    html = (
        '<!DOCTYPE html><html><head><meta charset="utf-8">'
        '<style>html,body{margin:0;padding:0;background:%s;overflow:hidden}'
        'svg{display:block}</style></head><body>%s</body></html>' % (C["bg"], svg)
    )
    tmp = tempfile.mkdtemp(prefix="banner_")
    hp = os.path.join(tmp, "b.html")
    io.open(hp, "w", encoding="utf-8", newline="").write(html)

    png = os.path.join(ASSETS, "readme-banner.png")
    edge = find_edge()
    subprocess.run([edge, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--window-size=%d,%d" % (W, H),
                    "--screenshot=" + png, "file:///" + hp.replace("\\", "/")],
                   capture_output=True, timeout=180)
    if not os.path.isfile(png):
        raise SystemExit("PNG 生成失败")
    print("✔ PNG  %s  (%d 字节)" % (png, os.path.getsize(png)))


if __name__ == "__main__":
    main()
