"""装配检查：悬空 / 穿插 / 漏空 / 分件 / 尺寸 / 文件。不渲染，不保存。

blender -b --factory-startup 模型.blend --python-exit-code 1 -P check.py -- --root 根集合 --parts 登记表文件夹 --do float,clash --out 报告.json

  float  悬空：有没有零件（或一小撮零件）没接到主体上
  clash  穿插：哪两件的表面相交
  gap    漏空：两块外壳之间、或同一块外壳上，有没有能看到深处的窄缝和洞。用 --views 选方向，几个方向可以分开同时跑
  parts  分件：登记表、场景、官方零件表三方对不对得上；外壳是不是一张连续的面
  size   总尺寸
  file   交付前：外部贴图、外部库、重名件

阈值默认按整件最长边 L 缩放，2 米的东西大约是：缝 3～40 mm，深 15 mm，贴合 4 mm。小物件不用改。
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rk_common import *
import bmesh, collections

ORTHO = {"front": (0, 0), "back": (180, 0), "left": (90, 0), "right": (-90, 0), "top": (0, 90), "bottom": (0, -90)}
GROUPS = {"ortho": ["front", "back", "left", "right", "top"],
          "FL": [(35, -14), (35, 24), (65, -14), (65, 24)], "FR": [(-35, -14), (-35, 24), (-65, -14), (-65, 24)],
          "RL": [(115, -14), (115, 24), (145, -14), (145, 24)], "RR": [(-115, -14), (-115, 24), (-145, -14), (-145, 24)]}

p = parser("装配检查")
p.add_argument("--parts", help="登记表文件夹，里面是 <负责人>.parts.json")
p.add_argument("--official", help="官方零件表 official_parts.json")
p.add_argument("--do", default="float,clash,parts,size")
p.add_argument("--out", help="把结果写成 JSON，给 diff_reports.py 比较")
p.add_argument("--tol", type=float, help="悬空：多近算接上，毫米")
p.add_argument("--views", default="ortho", help="漏空方向：ortho FL FR RL RR，或 az/el，逗号分隔")
p.add_argument("--region", help="漏空只扫一块：中心x,y,z,半宽,半高（米）")
p.add_argument("--step", type=float, help="漏空射线间距，毫米")
p.add_argument("--gap", help="漏空缝宽范围，毫米，例 3,40")
p.add_argument("--depth", type=float, help="漏空：深下去多少才算，毫米")
p.add_argument("--expect", help="尺寸：长,宽,高 毫米（长沿 Y，宽沿 X，高沿 Z）")
p.add_argument("--exclude", default="", help="尺寸：量宽度时不算的件名前缀，逗号分隔")
p.add_argument("--all", action="store_true", help="穿插：紧固件也查")
a = parse(p)
unhide(a.root)
REG, DUP = registry(a.parts)
G = geos(a.root); LO, HI = size_of(G); L = float(max(HI - LO)); REPORT = {}
if not G:
    say("RK_FAIL 集合里没有可检查的件"); sys.exit(3)
kind = lambda n: REG.get(n, {}).get("kind", "?")
who = lambda n: REG.get(n, {}).get("who", "?")


def finish(name, checked, rows, note=""):
    REPORT[name] = {"checked": checked, "rows": rows}
    say("RK_DONE %s 查了 %d %s，报 %d 条，%.1f 秒" % (name, checked, note or "件", len(rows), time.time() - T0))


def near(A, B, lim):
    """两件的最近距离，超过 lim 就返回 None。"""
    if (A.lo - lim > B.hi).any() or (B.lo - lim > A.hi).any():
        return None
    best = None
    for P, Q in ((A, B), (B, A)):
        S = P.V[((P.V >= Q.lo - lim) & (P.V <= Q.hi + lim)).all(1)]
        for v in S[::max(1, len(S) // 3000)].tolist():
            r = Q.bvh.find_nearest(v, lim if best is None else best)
            if r[0] is not None and (best is None or r[3] < best):
                best = r[3]
                if best < 1e-4:
                    return best
    return 0.0 if A.bvh.overlap(B.bvh) else best


def do_float():
    tol = a.tol / 1000 if a.tol else L * .002
    N = list(G); up = {n: n for n in N}

    def f(x):
        while up[x] != x:
            up[x] = up[up[x]]; x = up[x]
        return x
    for i, x in enumerate(N):
        for y in N[i + 1:]:
            if f(x) != f(y):
                d = near(G[x], G[y], tol)
                if d is not None:
                    up[f(x)] = f(y)
    C = collections.defaultdict(list)
    for n in N:
        C[f(n)].append(n)
    groups = sorted(C.values(), key=len, reverse=True); rows = []
    for g in groups[1:]:                       # 一撮互相挨着、但整撮离主体有距离的，也算悬空
        ds = [(near(G[x], G[m], L * .03), x, m) for x in g for m in groups[0]]
        ds = [d for d in ds if d[0] is not None]
        d = min(ds) if ds else (None, g[0], None)
        rows.append({"key": sorted(g)[0], "names": sorted(g), "value": round(d[0] * 1000, 1) if ds else None,
                     "pos": [round(float(v), 3) for v in (G[d[1]].lo + G[d[1]].hi) / 2]})
        say("RK_FLOAT %s 离主体 %s（最近的是 %s）" % ("、".join(sorted(g)[:6]), "%.1f mm" % (d[0] * 1000) if ds else "%.0f mm 以上" % (L * 30), d[2]))
    finish("float", len(N), rows)


def do_clash():
    N = [n for n in G if a.all or kind(n) != "fastener"]; rows = []
    for i, x in enumerate(N):
        for y in N[i + 1:]:
            A, B = G[x], G[y]
            if (A.lo > B.hi).any() or (B.lo > A.hi).any():
                continue
            q = A.bvh.overlap(B.bvh)
            if not q:
                continue
            P = A.V[A.T[sorted({k for k, _ in q})]].reshape(-1, 3)
            P = P[((P >= B.lo - .002) & (P <= B.hi + .002)).all(1)] if len(P) else P
            if not len(P):
                P = A.V[A.T[[q[0][0]]]].reshape(-1, 3)
            ex = sorted(P.max(0) - P.min(0)); ok = y in REG.get(x, {}).get("touch", []) or x in REG.get(y, {}).get("touch", [])
            rows.append({"key": " x ".join(sorted((x, y))), "value": round(float(ex[1]) * 1000, 1), "long": round(float(ex[2]) * 1000, 1),
                         "n": len(q), "pos": [round(float(v), 3) for v in P.mean(0)], "same_owner": who(x) == who(y) != "?", "allowed": ok})
    rows.sort(key=lambda r: (r["allowed"], r["same_owner"], -r["value"]))
    show = [r for r in rows if not r["allowed"]]
    for r in show[:60]:
        say("RK_CLASH %s 相交带 %.0fx%.0f mm，%d 处，中心 %s%s" % (r["key"], r["value"], r["long"], r["n"], r["pos"], "（同一负责人）" if r["same_owner"] else ""))
    if len(show) > 60:
        say("RK_NOTE 只列了前 60 对，还有 %d 对在 --out 的报告里" % (len(show) - 60))
    say("RK_NOTE 穿插：跨负责人 %d 对，同一负责人 %d 对，登记过允许插接的 %d 对%s" % (
        sum(not r["same_owner"] and not r["allowed"] for r in rows), sum(r["same_owner"] and not r["allowed"] for r in rows),
        sum(r["allowed"] for r in rows), "" if a.all else "；紧固件没查（--all 才查）"))
    finish("clash", len(N), rows)


def do_gap():
    body = {n for n in G if kind(n) == "shell"} or set(G)
    if not any(kind(n) == "shell" for n in G):
        say("RK_NOTE 登记表里没有 shell，把所有件都当外壳，会多报")
    st = a.step / 1000 if a.step else L * .0015
    g0, g1 = [float(v) / 1000 for v in a.gap.split(",")] if a.gap else (st, L * .02)
    dp = a.depth / 1000 if a.depth else L * .0075
    dg = bpy.context.evaluated_depsgraph_get(); sc = bpy.context.scene
    V = []
    for k in a.views.split(","):
        V += [ORTHO[x] if isinstance(x, str) else x for x in GROUPS[k]] if k in GROUPS else [ORTHO[k] if k in ORTHO else tuple(float(v) for v in k.split("/"))]
    box = [Vector((x, y, z)) for x in (LO[0], HI[0]) for y in (LO[1], HI[1]) for z in (LO[2], HI[2])]
    hits = {}; rays = 0; kmax = int(round(g1 / st)) + 1
    for az, el in V:
        w = view_dir(az, el); up = Vector((0, 0, 1)) if abs(w.z) < .99 else Vector((0, 1, 0))
        u = up.cross(w).normalized(); v = w.cross(u)
        if a.region:
            q = [float(x) for x in a.region.split(",")]; C = Vector(q[:3]); hu, hv = q[3], q[4]
        else:
            C = Vector(((LO + HI) / 2).tolist()); hu = max(abs((b - C).dot(u)) for b in box); hv = max(abs((b - C).dot(v)) for b in box)
        nu, nv = int(2 * hu / st), int(2 * hv / st); S = []; far = w * (L * 1.2)
        for j in range(nv):
            r = []
            base = C + far + v * (-hv + j * st) - u * hu
            for i in range(nu):
                o = base + u * (i * st); ok, l, _, _, ob, _ = sc.ray_cast(dg, o, -w); rays += 1
                r.append((ob.name, (l - o).length, l) if ok else (None, 9e9, None))
            S.append(r)

        def scan(row):
            i, m = 0, len(row)
            while i < m - 2:
                if row[i][0] in body and row[i + 1][1] > row[i][1] + dp:      # 从外壳上突然掉下去
                    z = row[i][1]
                    for k in range(i + 2, min(m, i + 1 + kmax)):
                        if row[k][0] in body and abs(row[k][1] - z) < 2 * dp and min(q[1] for q in row[i + 1:k]) > max(z, row[k][1]) + dp * .8:
                            wd = (k - i - 1) * st
                            if wd >= g0 * .99:
                                hits.setdefault(tuple(sorted((row[i][0], row[k][0]))), []).append((wd, (row[i][2] + row[k][2]) / 2, az, el, {q[0] or "空" for q in row[i + 1:k]}))
                            i = k - 1; break
                i += 1
        for r in S:
            scan(r)
        for i in range(nu):
            scan([S[j][i] for j in range(nv)])
    rows = []; few = 0
    for key, H in hits.items():
        while H:                                                               # 同一对外壳，离得近的归成一处
            m = max(H, key=lambda x: x[0]); cl = [x for x in H if (x[1] - m[1]).length < L * .03]; H = [x for x in H if (x[1] - m[1]).length >= L * .03]
            few += len(cl) < 6
            if len(cl) >= 6:
                rows.append({"key": " | ".join(key), "value": round(m[0] * 1000, 1), "n": len(cl), "pos": [round(x, 3) for x in m[1]], "hole": key[0] == key[1],
                             "views": sorted({"%g/%g" % x[2:4] for x in cl}), "see": sorted(set().union(*(x[4] for x in cl)))[:6]})
    rows.sort(key=lambda r: -r["n"])
    for r in rows:
        say("RK_GAP %s%s 最宽 %.0f mm，命中 %d，位置 %s，方向 %s，露出 %s" % (r["key"], " [同一件里的洞]" if r["hole"] else "", r["value"], r["n"], r["pos"], r["views"][:4], r["see"]))
    say("RK_NOTE 漏空：另有 %d 处命中不到 6 条射线，太小没列；要看就用 --region 加小 --step 重扫" % few)
    finish("gap", rays, rows, "条射线（外壳 %d 件，方向 %s）" % (len(body), a.views))


def do_parts():
    rows = []

    def bad(tag, key, text):
        rows.append({"key": tag + " " + key, "value": None, "pos": None}); say("RK_" + tag, text)
    if not REG:
        say("RK_FAIL 没读到登记表，--parts 对不对？"); return
    OFF = json.load(open(a.official, encoding="utf8")) if a.official else None
    if OFF is None:
        say("RK_NOTE 没给官方零件表，数量没核对")
    for n, x, y in DUP:
        bad("DUP", n, "%s 被 %s 和 %s 都登记了" % (n, x, y))
    use = collections.defaultdict(list)
    for n, r in REG.items():
        if r["kind"] == "extra":
            if not r.get("note"):
                bad("NOREASON", n, "%s（%s）没有官方编号，也没写依据" % (n, r["who"]))
        elif OFF is not None:
            q = OFF.get(str(r.get("fig")), {}).get("parts", {}).get(r.get("ref"))
            if not q:
                bad("REF", n, "%s（%s）图 %s 里没有编号 %s" % (n, r["who"], r.get("fig"), r.get("ref")))
            elif r["kind"] != "fastener":
                use[(str(r["fig"]), r["ref"])].append(n)
    for (f, k), names in use.items():
        q = OFF[f]["parts"][k]
        if len(names) > q[1]:
            bad("SPLIT", k + "@" + f, "官方 %s[%s] 只有 %d 件，做成了 %d 个：%s" % (q[0], k, q[1], len(names), names))
    have = {o.name for o in bpy.data.collections[a.root].all_objects}
    for n in sorted(have - set(REG)):
        bad("EXTRA", n, "%s 在场景里，没登记（填缝件？旧件？）" % n)
    for n in sorted(set(REG) - have):
        bad("MISS", n, "%s（%s）登记了，场景里没有" % (n, who(n)))
    for n in sorted(G):
        if kind(n) != "shell":
            continue
        bm = bmesh.new(); me = bpy.data.meshes.new("t"); me.from_pydata(G[n].V.tolist(), [], G[n].T.tolist()); bm.from_mesh(me); bpy.data.meshes.remove(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=L * 1e-4); bm.faces.ensure_lookup_table(); seen = set(); A = []
        for s in bm.faces:
            if s.index in seen:
                continue
            st = [s]; seen.add(s.index); ar = 0
            while st:
                h = st.pop(); ar += h.calc_area()
                for e in h.edges:
                    for t in e.link_faces:
                        if t.index not in seen:
                            seen.add(t.index); st.append(t)
            A.append(ar)
        bm.free(); T = sum(A); big = [round(x / T * 100) for x in sorted(A, reverse=True) if x > .06 * T]
        if len(big) > 1:
            bad("PATCH", n, "%s（%s）外壳表面不是一张，是 %d 块拼的，面积占比 %s" % (n, who(n), len(big), big[:6]))
    finish("parts", len(have), rows)


def do_size():
    ex = tuple(x for x in a.exclude.split(",") if x); core = [g for n, g in G.items() if not (ex and n.startswith(ex))]
    w = max(g.hi[0] for g in core) - min(g.lo[0] for g in core); d = (HI - LO) * 1000; rows = []
    say("RK_SIZE 长 %.0f 宽 %.0f%s 高 %.0f，最低点 %.1f mm" % (d[1], w * 1000, "（全宽 %.0f）" % d[0] if ex else "", d[2], LO[2] * 1000))
    if a.expect:
        for nm, got, want in zip(("长", "宽", "高"), (d[1], w * 1000, d[2]), [float(x) for x in a.expect.split(",")]):
            if abs(got - want) > max(3, want * .01):
                rows.append({"key": nm, "value": round(float(got - want), 1), "pos": None}); say("RK_SIZE_OFF %s 差 %+.0f mm（应 %.0f）" % (nm, got - want, want))
    finish("size", len(G), rows)


def do_file():
    rows = []

    def bad(k, t):
        rows.append({"key": k, "value": None, "pos": None}); say("RK_FILE", t)
    for l in bpy.data.libraries:
        bad("lib " + l.name, "引用了外部文件 %s" % l.filepath)
    for i in bpy.data.images:
        if i.source == "FILE" and not i.packed_file:
            bad("img " + i.name, "贴图没打包进文件：%s" % i.name)
    for o in bpy.data.collections[a.root].all_objects:
        if o.name[-4:-3] == "." and o.name[-3:].isdigit():
            bad("dup " + o.name, "重名残留：%s" % o.name)
    say("RK_NOTE 根集合以外还有：", sorted(o.name for o in bpy.data.objects if o.name not in {x.name for x in bpy.data.collections[a.root].all_objects})[:12])
    finish("file", len(bpy.data.objects), rows)


for k in a.do.split(","):
    {"float": do_float, "clash": do_clash, "gap": do_gap, "parts": do_parts, "size": do_size, "file": do_file}[k]()
if a.out:
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    json.dump({"blend": bpy.data.filepath, "root": a.root, "checks": REPORT}, open(a.out, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    say("RK_NOTE 报告写到", a.out)
