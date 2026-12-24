"""比较两次检查报告，只说变化：python diff_reports.py 上一版.json 这一版.json [--move 毫米]

一辆整车的漏空检查会报几十处实物本来就有的开口，逐条看不现实；要看的是这一版新冒出来的和变大的。
第一版没有可比的，就得逐条对照片看一遍。
"""
import sys, json, math


def main(argv):
    mv = float(argv[argv.index("--move") + 1]) / 1000 if "--move" in argv else .06
    A, B = (json.load(open(f, encoding="utf8"))["checks"] for f in argv[:2]); total = 0
    for k in sorted(set(A) | set(B)):
        if k not in B:
            print("RK_MISSING 这一版没跑 %s，不能说没问题" % k); total += 1; continue
        if k not in A:
            print("RK_NOTE 上一版没跑 %s，这一版 %d 条要逐条看" % (k, len(B[k]["rows"]))); total += len(B[k]["rows"]); continue
        old = list(A[k]["rows"]); new = grow = 0
        for r in B[k]["rows"]:
            c = [o for o in old if o["key"] == r["key"] and (not r.get("pos") or not o.get("pos") or math.dist(r["pos"], o["pos"]) < mv)]
            if not c:
                new += 1; print("RK_NEW", k, r["key"], r.get("value"), r.get("pos")); continue
            o = min(c, key=lambda o: math.dist(r["pos"], o["pos"]) if r.get("pos") and o.get("pos") else 0); old.remove(o)
            if r.get("value") and o.get("value") and r["value"] > o["value"] * 1.2 + .5:
                grow += 1; print("RK_WORSE", k, r["key"], o["value"], "->", r["value"], r.get("pos"))
        total += new + grow; print("RK_SUM %s：%d -> %d 条，新增 %d，变大 %d，消失 %d" % (k, len(A[k]["rows"]), len(B[k]["rows"]), new, grow, len(old)))
    print("RK_DONE diff 要看的 %d 条" % total)


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    main(sys.argv[1:])
