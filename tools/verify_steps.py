# -*- coding: utf-8 -*-
"""Python 动起来 · 建议 17：用 sys.settrace 真实执行 VP 代码，校验手写 steps。
============================================================
- 先用 tools/collect_mounts.js 从页面内联脚本采集 VP/SP 配置（永远与页面同步）
- 再用 sys.settrace 逐行采集局部变量快照与 stdout，得到「真实执行轨迹」
- 与手写 steps 比对：代码能否跑通、最终输出是否一致、变量名是否真实存在
- 产出 data/trace_report.json：sys.settrace 自动生成的步骤骨架（供以后补动画用）
- 校验在临时目录执行，代码里的文件读写不会污染项目

用法：python tools/verify_steps.py
"""
import os
import sys
import io
import re
import json
import subprocess
import tempfile
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(ROOT, "tools")
DATA = os.path.join(ROOT, "data")
MOUNTS = os.path.join(DATA, "mounts.json")
REPORT = os.path.join(DATA, "trace_report.json")

TRACE_LIMIT = 20000          # 防死循环：超过这么多行事件就中止
SKIP_TOKENS = ("random", "time.", "datetime", "input(")  # 非确定性 / 会阻塞的代码跳过输出比对

errors, warns, infos = [], [], []


def collect():
    subprocess.run(["node", os.path.join(TOOLS, "collect_mounts.js"), ROOT, MOUNTS],
                   check=True, stdout=subprocess.PIPE)
    with open(MOUNTS, encoding="utf-8") as f:
        return json.load(f)


def trace(code_lines):
    """真实执行代码，返回 (轨迹, stdout文本, 异常文本)。"""
    src = "\n".join(code_lines)
    cap = io.StringIO()
    trail = []
    counter = [0]
    err_text = ""
    tmp = tempfile.mkdtemp(prefix="pq_trace_")
    cwd = os.getcwd()

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<pq>":
            return tracer
        counter[0] += 1
        if counter[0] > TRACE_LIMIT:
            raise RuntimeError("TRACE_LIMIT_EXCEEDED")
        if event == "line":
            loc = {}
            for k, v in frame.f_locals.items():
                if k.startswith("__"):
                    continue
                try:
                    loc[k] = repr(v)
                except Exception:
                    loc[k] = "<unrepr>"
            trail.append({
                "line": frame.f_lineno - 1,
                "vars": loc,
                "out": cap.getvalue().splitlines()
            })
        return tracer

    old_out, old_in = sys.stdout, sys.stdin
    try:
        os.chdir(tmp)                       # 文件读写落到临时目录，不碰项目
        sys.stdout, sys.stdin = cap, io.StringIO("")
        compiled = compile(src, "<pq>", "exec")
        sys.settrace(tracer)
        try:
            exec(compiled, {"__name__": "__main__"})
        finally:
            sys.settrace(None)
    except BaseException as e:
        err_text = "%s: %s" % (type(e).__name__, e)
    finally:
        sys.stdout, sys.stdin = old_out, old_in
        os.chdir(cwd)
        shutil.rmtree(tmp, ignore_errors=True)
    return trail, cap.getvalue(), err_text


def main():
    mounts = collect()
    report = {"version": 1, "note": "由 sys.settrace 真实执行自动生成；auto_steps 可作为新动画的步骤骨架",
              "players": []}
    vp_count = 0

    for page, items in mounts.items():
        for idx, item in enumerate(items):
            if item.get("kind") != "vp":
                continue
            vp_count += 1
            cfg = item.get("cfg", {})
            title = cfg.get("title", "")
            code = cfg.get("code") or []
            steps = cfg.get("steps") or []
            tag = "%s VP#%d「%s」" % (page, idx, title)
            if not code or not steps:
                warns.append(tag + "：缺 code 或 steps，跳过轨迹校验")
                continue

            trail, stdout, err = trace(code)
            nondet = any(t in "\n".join(code) for t in SKIP_TOKENS)
            real_lines = [x for x in stdout.splitlines() if x.strip()]
            hand_out = steps[-1].get("out") or []

            if err:
                errors.append(tag + "：代码执行异常 -> " + err)
            elif not nondet:
                if len(real_lines) != len(hand_out):
                    errors.append(tag + "：输出行数不符（真实 %d / 手写 %d） 真实=%r 手写=%r"
                                  % (len(real_lines), len(hand_out), real_lines, hand_out))
                else:
                    for i, (a, b) in enumerate(zip(real_lines, hand_out)):
                        if str(a).strip() != str(b).strip():
                            errors.append(tag + "：输出第 %d 行不符（真实 %r / 手写 %r）"
                                          % (i + 1, a, b))

            seen = set()
            for t in trail:
                seen.update(t["vars"].keys())
            missing = []
            for st in steps:
                for k in (st.get("vars") or {}):
                    if k not in seen and k not in missing:
                        missing.append(k)
            if missing:
                warns.append(tag + "：手写变量未在真实轨迹中出现 -> " + ", ".join(missing))

            infos.append(tag + "：真实轨迹 %d 行 / 手写 %d 步 / 输出 %d 行"
                         % (len(trail), len(steps), len(real_lines)))
            report["players"].append({
                "page": page, "index": idx, "title": title,
                "code": code,
                "real_stdout": real_lines,
                "hand_last_out": hand_out,
                "trace_events": len(trail),
                "hand_steps": len(steps),
                "vars_seen": sorted(seen),
                "auto_steps": [{"line": t["line"], "vars": t["vars"], "out": t["out"], "note": ""}
                               for t in trail[:80]]
            })

    # 内存地址脱敏：<function f at 0x000001B4...> 每次运行都不同，
    # 不处理会让本文件每次生成都产生无意义 diff，污染 git 历史。
    _txt = json.dumps(report, ensure_ascii=False, indent=1)
    # 覆盖 function / generator / class 等所有类型；
    # 注意 <function a.<locals>.b at 0x..> 内部含 >，不能用 [^>]* 限制。
    _txt = re.sub(r" at 0x[0-9A-Fa-f]{6,}>", ">", _txt)
    with open(REPORT, "w", encoding="utf-8", newline="") as f:
        f.write(_txt + "\n")

    print("\n=== sys.settrace 轨迹校验（共 %d 个 VP）===" % vp_count)
    for x in infos:
        print("  [信息] " + x)
    for x in warns:
        print("  [提醒] " + x)
    for x in errors:
        print("  [错误] " + x)
    print("\n自动生成的步骤骨架已写入：%s" % REPORT)
    if errors:
        print("结论：发现 %d 处内容错误、%d 处提醒" % (len(errors), len(warns)))
        sys.exit(1)
    print("结论：%d 处内容错误，%d 处提醒（提醒多为教学化变量名，非致命）"
          % (len(errors), len(warns)))


if __name__ == "__main__":
    main()
