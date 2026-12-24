"""从一张照片反推相机：给出照片上的点和它们的三维坐标，解出机位、焦距，并算误差。

blender -b --factory-startup --python-exit-code 1 -P solve_camera.py -- 点.json 相机.json        （也可以用装了 numpy 的 python 直接跑）

点.json:
{"photo": "ref/right.png", "width": 1200, "height": 676,
 "guess": {"az": -90, "el": 3, "dist": 6},          大概的机位；拿不准就只给 az
 "fix":   {"dist": 6},                               可选。长焦照片里距离和焦距分不开，就把距离定住
 "offset": [0, 0],                                   可选。照片裁过边时主点相对画面中心的偏移（像素，右、下为正）
 "points": [{"name": "前轴", "uv": [312, 508], "xyz": [-0.1, -0.69, 0.30]}, ...]}
uv 从左上角量。至少 5 个点，最好 8 个以上，而且不能都在一个平面上。
坐标只用查得到或量得准的点（轴心、车把端头、灯角），不要用模型自己的点：那是拿错的去校对错的。

量尺寸：-- 相机.json --query "612,340,x=0.12;700,200,y=-0.3"   像素落在哪个平面上，算出三维坐标
"""
import sys, json, math
import numpy as np

AZ, EL, ROLL, DIST, PU, PV, F = range(7)


def axes(q, c):
    a, e, r = q[AZ], q[EL], q[ROLL]
    d = np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)]); u0 = np.array([math.cos(a), math.sin(a), 0.0]); v0 = np.cross(d, u0)
    u = math.cos(r) * u0 + math.sin(r) * v0; v = -math.sin(r) * u0 + math.cos(r) * v0
    return c + d * q[DIST] + u * q[PU] + v * q[PV], u, v, d          # 相机位置、画面右、画面上、从物体指向相机


def project(q, c, pp, X):
    C, u, v, d = axes(q, c); R = X - C; z = -(R @ d); z = np.where(z > 1e-6, z, 1e-6); f = q[F] * 1000
    return np.stack([pp[0] + f * (R @ u) / z, pp[1] - f * (R @ v) / z], 1)


def solve(X, uv, c, pp, starts, fixed):
    free = [i for i in range(7) if i not in fixed]; best = None
    for q in starts:
        q = q.copy()
        for i, v in fixed.items():
            q[i] = v
        lam = 1e-2; r = (project(q, c, pp, X) - uv).ravel(); e = r @ r
        for _ in range(200):
            J = np.empty((len(r), len(free)))
            for k, i in enumerate(free):
                h = 1e-6 * max(1, abs(q[i])); p = q.copy(); p[i] += h; J[:, k] = ((project(p, c, pp, X) - uv).ravel() - r) / h
            A = J.T @ J; g = J.T @ r
            try:
                s = np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-12), -g)
            except np.linalg.LinAlgError:
                lam *= 10; continue
            p = q.copy(); p[free] += s
            ok = p[DIST] > .05 and p[F] > .02 and abs(p[EL]) < 1.57
            r2 = (project(p, c, pp, X) - uv).ravel() if ok else None; e2 = r2 @ r2 if ok else np.inf
            if e2 < e:
                done = e - e2 < 1e-10 * (e + 1e-12); q, r, e, lam = p, r2, e2, max(lam / 5, 1e-12)
                if done:
                    break
            else:
                lam *= 4
                if lam > 1e12:
                    break
        if best is None or e < best[1]:
            best = (q, e, J)
    return best


def main(argv):
    if "--query" in argv:
        cam = json.load(open(argv[0], encoding="utf8")); q = np.array(cam["q"]); C, u, v, d = axes(q, np.array(cam["center"])); f = q[F] * 1000
        for s in argv[argv.index("--query") + 1].split(";"):
            a, b, pl = s.split(","); k, w = pl.split("="); i = "xyz".index(k.strip()); ray = -d + u * (float(a) - cam["pp"][0]) / f - v * (float(b) - cam["pp"][1]) / f
            if abs(ray[i]) < .05:
                print("RK_NOTE 视线几乎平行于 %s=%s，这样量不准，换一个平面" % (k, w))
            P = C + ray * (float(w) - C[i]) / ray[i]; print("RK_POINT (%s, %s) 在 %s=%s 上 -> (%.4f, %.4f, %.4f)" % (a, b, k, w, *P))
        print("RK_DONE query"); return
    D = json.load(open(argv[0], encoding="utf8")); P = D["points"]; X = np.array([p["xyz"] for p in P], float); uv = np.array([p["uv"] for p in P], float); W, H = D["width"], D["height"]
    if len(P) < 5:
        raise SystemExit("RK_FAIL 至少要 5 个点，现在 %d 个" % len(P))
    flat = np.linalg.svd(X - X.mean(0))[1]
    if flat[2] < .03 * flat[0]:
        print("RK_NOTE 这些点差不多在一个平面上，机位解不稳，再补几个前后错开的点")
    c = (X.min(0) + X.max(0)) / 2; size = np.linalg.norm(X.max(0) - X.min(0)); o = D.get("offset", [0, 0]); pp = (W / 2 + o[0], H / 2 + o[1]); g = D.get("guess", {}); fx = D.get("fix", {})
    fixed = {k: v for k, v in ((DIST, fx.get("dist")), (F, fx["f_px"] / 1000 if "f_px" in fx else None), (ROLL, math.radians(fx["roll"]) if "roll" in fx else None)) if v is not None}
    span = np.linalg.norm(uv.max(0) - uv.min(0)); S = []
    for da in (0, -20, 20):
        for el in ([g["el"]] if "el" in g else [3, 15, 35]):
            for ds in ([g["dist"]] if "dist" in g else [size * 2, size * 4, size * 8]):
                S.append(np.array([math.radians(g.get("az", 0) + da), math.radians(el), 0, ds, 0, 0, span / size * ds / 1000]))
    q, e, J = solve(X, uv, c, pp, S, fixed); R = project(q, c, pp, X) - uv; n = np.linalg.norm(R, axis=1); mm = q[DIST] / (q[F] * 1000) * 1000
    loo = []                                                         # 每次留一个点不参与，看能不能猜中它
    if len(P) >= 7:
        for i in range(len(P)):
            k = np.arange(len(P)) != i; b = solve(X[k], uv[k], c, pp, [q], fixed)[0]; loo.append(float(np.linalg.norm(project(b, c, pp, X[i:i + 1])[0] - uv[i])))
    for i, p in enumerate(P):
        print("RK_RES %-12s 差 %5.1f px（约 %.0f mm）%s" % (p.get("name", i), n[i], n[i] * mm, "，留出它再猜：%.1f px" % loo[i] if loo else ""))
    rms = float((n ** 2).mean() ** .5); cam = {"photo": D.get("photo"), "width": W, "height": H, "pp": list(pp), "center": c.tolist(), "q": q.tolist(), "rms_px": round(rms, 2), "mm_per_px": round(float(mm), 3)}
    print("RK_CAM 方位 %.1f° 仰角 %.1f° 滚转 %.1f° 距离 %.2f m 焦距 %.0f px" % (*np.degrees(q[:3]), q[DIST], q[F] * 1000)); print("RK_CAM 平均差 %.1f px，约 %.0f mm；1 像素约 %.1f mm" % (rms, rms * mm, mm))
    if DIST not in fixed and F not in fixed:
        try:
            cv = np.linalg.inv(J.T @ J); r = abs(cv[DIST, F]) / math.sqrt(cv[DIST, DIST] * cv[F, F]); s = math.sqrt(cv[DIST, DIST]) * max(rms, .5)
            if r > .98 and s > .1 * q[DIST]:
                print("RK_NOTE 距离和焦距分不开（距离误差约 %.1f m）。把距离用 fix 定成一个合理值再解；同一深度上的位置仍然可用" % s)
        except np.linalg.LinAlgError:
            print("RK_NOTE 解不唯一，点太少或太集中")
    if rms > max(W, H) * .008:
        print("RK_NOTE 误差偏大：先查差得最多的点是不是认错了、裁过边没写 offset；这张照片暂时只当旁证，不要拿来定尺寸")
    json.dump(cam, open(argv[1], "w", encoding="utf8"), ensure_ascii=False, indent=1); print("RK_DONE camera ->", argv[1])


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    main(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:])
