"""零件建模工具库。总成脚本开头写：

    from modeling_lib import *
    clear("Cover_", "CoverBolts")        # 先删自己负责的旧件（旧名字也要列），脚本才能反复运行

坐标：单位米，正前 -Y，上 +Z，物体左侧 +X。名字以自己的前缀开头，左右件用 _L / _R 分开。
"""
import bpy, bmesh
from math import sin, cos, pi, radians
from mathutils import Vector

ROOT = "REPLICA"


def set_root(name):
    global ROOT
    ROOT = name


# ---------- 集合 / 材质 ----------
def col(name):
    root = bpy.data.collections.get(ROOT)
    if root is None:
        root = bpy.data.collections.new(ROOT); bpy.context.scene.collection.children.link(root)
    full = ROOT + "_" + name; c = bpy.data.collections.get(full)
    if c is None:
        c = bpy.data.collections.new(full); root.children.link(c)
    return c


def mat(name, color=(.5, .5, .5), metal=0.0, rough=.5, coat=0.0, alpha=1.0, trans=0.0):
    """同名材质已存在就直接用，不改它的参数：几份脚本共用一个材质时，谁都不会悄悄改掉别人的。"""
    full = ROOT + "_" + name; m = bpy.data.materials.get(full)
    if m:
        return m
    m = bpy.data.materials.new(full)
    try:
        m.use_nodes = True
    except Exception:
        pass
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs
    for k, v in (("Base Color", (*color, 1)), ("Metallic", metal), ("Roughness", rough), ("Coat Weight", coat), ("Alpha", alpha), ("Transmission Weight", trans)):
        if k in b:
            b[k].default_value = v
    m.diffuse_color = (*color, alpha); m.metallic = metal; m.roughness = rough
    return m


def _m(x):
    return mat(x) if isinstance(x, str) else x


# ---------- 增删 ----------
def rm(name):
    o = bpy.data.objects.get(name)
    if o:
        d = o.data; bpy.data.objects.remove(o, do_unlink=True)
        if d and d.users == 0:
            {bpy.types.Mesh: bpy.data.meshes}.get(type(d), bpy.data.curves).remove(d)


def clear(*prefixes):
    """只删根集合里、名字以这些前缀开头的件，根集合以外的不碰。

    前缀带上下划线：clear("Block") 会把别人的 Block2 一起删掉，clear("Block_") 不会。
    """
    root = bpy.data.collections.get(ROOT)
    for n in [o.name for o in (root.all_objects if root else [])]:
        if n.startswith(tuple(prefixes)):
            rm(n)


def smooth(me, angle=35):
    """平滑着色，夹角大于 angle 的边保持硬棱。实物的折线要留住，别全磨圆。"""
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    try:
        me.set_sharp_from_angle(angle=radians(angle))
    except AttributeError:
        pass


def mesh(name, verts, faces, c, m, ang=35):
    rm(name); me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces); me.validate(); me.materials.append(_m(m))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    smooth(me, ang); o = bpy.data.objects.new(name, me); col(c).objects.link(o)
    return o


def bevel(o, w, seg=2, ang=30):
    b = o.modifiers.new("Bevel", "BEVEL"); b.width = w; b.segments = seg; b.limit_method = "ANGLE"; b.angle_limit = radians(ang)
    return o


def mirror(o, merge=.0008):
    """跨中线的一整件用它；左右各一件的不要用，改用 split_lr 或直接建两件。"""
    k = o.modifiers.new("Mirror", "MIRROR"); k.use_axis = (True, False, False); k.use_clip = True; k.merge_threshold = merge
    return o


# ---------- 基本形体 ----------
def _axes(d):
    d = Vector(d).normalized(); up = Vector((1, 0, 0)) if abs(d.x) < .9 else Vector((0, 0, 1)); a = d.cross(up).normalized()
    return a, d.cross(a).normalized(), d


def loft(name, sections, c, m, closed=True, caps=True, ang=30):
    """把一串点数相同的截面连成一张面：辐条、横梁、灯框、带棱的面板都用它。

    同一列的点连成一条贯通的棱。要硬折线就用它，不要靠细分曲面加折痕去“捏”，那样棱会发软、中途糊掉。
    """
    n = len(sections[0]); V = [p for s in sections for p in s]; F = []
    for i in range(len(sections) - 1):
        for j in range(n if closed else n - 1):
            k = (j + 1) % n; F.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j))
    if closed and caps:
        F += [tuple(range(n))[::-1], tuple(range(len(V) - n, len(V)))]
    return mesh(name, V, F, c, m, ang)


def lathe(name, prof, center, axis, c, m, segs=96, ang=35):
    """回转体。prof = [(半径, 沿轴位置), ...]"""
    a, b, d = _axes(axis); o = Vector(center); n = len(prof); V = []; F = []
    for i in range(segs):
        t = 2 * pi * i / segs; r_ = a * cos(t) + b * sin(t); V += [o + r_ * r + d * x for r, x in prof]
    for i in range(segs):
        j = (i + 1) % segs; F += [(i * n + k, i * n + k + 1, j * n + k + 1, j * n + k) for k in range(n - 1)]
    return mesh(name, V, F, c, m, ang)


def cyl(name, p0, p1, r, c, m, segs=32, bev=0.0):
    p0, p1 = Vector(p0), Vector(p1); L = (p1 - p0).length
    o = lathe(name, [(0, 0), (r, 0), (r, L), (0, L)], p0, p1 - p0, c, m, segs)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(o.data); bm.free()
    return bevel(o, bev, 2, 50) if bev else o


def box(name, ctr, size, c, m, bev=0.0):
    x, y, z = (s / 2 for s in size); q = Vector(ctr); S = [(-x, -y), (x, -y), (x, y), (-x, y)]
    o = loft(name, [[q + Vector((u, v, w)) for u, v in S] for w in (-z, z)], c, m)
    return bevel(o, bev) if bev else o


def plate(name, outline, x0, x1, c, m, bev=.003):
    """侧视轮廓 [(y, z), ...] 沿 X 拉伸成板。"""
    o = loft(name, [[(x, y, z) for y, z in outline] for x in (x0, x1)], c, m)
    return bevel(o, bev) if bev else o


def tube(name, pts, r, c, m, smooth_path=True, closed=False):
    """管、线、软管。两头要接到真实的接头上，不能停在半空。"""
    rm(name); cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.resolution_u = 10; cu.use_fill_caps = True
    if smooth_path:
        s = cu.splines.new("BEZIER"); s.bezier_points.add(len(pts) - 1)
        for q, p in zip(s.bezier_points, pts):
            q.co = p; q.handle_left_type = q.handle_right_type = "AUTO"
    else:
        s = cu.splines.new("POLY"); s.points.add(len(pts) - 1)
        for q, p in zip(s.points, pts):
            q.co = (*p, 1)
    s.use_cyclic_u = closed; cu.materials.append(_m(m)); o = bpy.data.objects.new(name, cu); col(c).objects.link(o)
    return o


def panel(name, rows, c, m, sub=2, th=.003, crease=(), mir=False):
    """真的是圆滑曲面的壳体（油箱、坐垫、圆角外壳）。rows = 若干行控制点，每行点数相同；crease = [("r", 行, 0~1), ("c", 列, 0~1)]。

    板厚由 Solidify 给。平面加折线的外壳用 loft，不要用这个。
    """
    nr, nc = len(rows), len(rows[0]); V = [tuple(p) for r in rows for p in r]
    F = [(i * nc + j, i * nc + j + 1, (i + 1) * nc + j + 1, (i + 1) * nc + j) for i in range(nr - 1) for j in range(nc - 1)]
    o = mesh(name, V, F, c, m, 180); me = o.data
    if crease:
        at = me.edge_creases_ensure(); R = {k: v for t, k, v in crease if t == "r"}; K = {k: v for t, k, v in crease if t == "c"}
        for e in me.edges:
            p, q = e.vertices
            if p // nc == q // nc and p // nc in R:
                at.data[e.index].value = R[p // nc]
            if p % nc == q % nc and p % nc in K:
                at.data[e.index].value = K[p % nc]
    if mir:
        mirror(o)
    if sub:
        k = o.modifiers.new("Subdivision", "SUBSURF"); k.levels = k.render_levels = sub
    if th:
        k = o.modifiers.new("Solidify", "SOLIDIFY"); k.thickness = th; k.offset = -1
    return o


def bolts(name, items, c, m, r=.005, h=.005, flange=0.0, hexhead=False, segs=24):
    """同一零件上同一规格的螺栓合成一个物体。items = [(贴合面上的点, 朝外方向), ...]；flange = 法兰外径与头径之比，0 = 没有。
    hexhead 外六角时 r 是到角的半径，扳手开口（对边）= r × 1.73；否则是带内六角孔的圆头。

    头径、颜色、有没有垫圈都看照片：凭感觉加的螺丝几乎总是偏大、偏亮、偏多。
    """
    V, F = [], []
    for p, d in items:
        a, b, d = _axes(d); p = Vector(p)
        prof = ([(r * flange, 0), (r * flange, h * .22), (r, h * .22)] if flange else [(r, -h * .3)]) + [(r, h * .82), (r * .88, h)]
        rings = [[p + d * z + (a * cos(2 * pi * i / segs) + b * sin(2 * pi * i / segs)) * (q * (cos(pi / 6) / cos((2 * pi * i / segs) % (pi / 3) - pi / 6) if hexhead and q <= r else 1)) for i in range(segs)] for q, z in prof]
        if not hexhead:                                   # 内六角孔
            rings += [[p + d * z + (a * cos(t) + b * sin(t)) * (r * .5 * cos(pi / 6) / cos(t % (pi / 3) - pi / 6)) for t in (2 * pi * i / segs for i in range(segs))] for z in (h, h * .35)]
        o = len(V); V += [q for ring in rings for q in ring]
        F += [(o + j * segs + i, o + j * segs + (i + 1) % segs, o + (j + 1) * segs + (i + 1) % segs, o + (j + 1) * segs + i) for j in range(len(rings) - 1) for i in range(segs)]
        F.append(tuple(o + (len(rings) - 1) * segs + i for i in range(segs)))
    return mesh(name, V, F, c, m, 30)


# ---------- 合并 / 拆分 ----------
def baked(o, dg=None):
    """修改器生效后的网格，世界坐标。"""
    if dg is None:
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); me.transform(o.matrix_world)
    if o.matrix_world.determinant() < 0:
        me.flip_normals()
    return me


def fuse(name, srcs, c):
    """把同一个真实零件的主体和它一体成型的筋、凸台、翻边并成一个物体，保留各自材质。srcs 可写 "前缀*"。

    只用在实物本来就是一件的东西上。看得见的外表面要先建成一张连续的面；
    拿它把几片拼起来的外壳捏成一个物体，接缝和台阶还在，只是检查不容易发现了。
    """
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); al = {o.name: o for o in bpy.data.collections[ROOT].all_objects}; use = []
    for s in srcs:
        hit = [n for n in al if (n.startswith(s[:-1]) if s.endswith("*") else n == s)]
        if not hit:
            raise KeyError("fuse %s：找不到 %s" % (name, s))
        use += [n for n in hit if n not in use]
    bm = bmesh.new(); mats = []
    for n in use:
        me = baked(al[n], dg); idx = []
        for m in (list(me.materials) or [None]):
            if m not in mats:
                mats.append(m)
            idx.append(mats.index(m))
        me.polygons.foreach_set("material_index", [idx[min(p.material_index, len(idx) - 1)] for p in me.polygons]); bm.from_mesh(me); bpy.data.meshes.remove(me)
    out = bpy.data.meshes.new(name); bm.to_mesh(out); bm.free()
    for m in mats:
        out.materials.append(m)
    for n in use:
        rm(n)
    rm(name); o = bpy.data.objects.new(name, out); out.name = name; col(c).objects.link(o)
    return o


def split_lr(name):
    """左右镜像做在一个物体里的两件，拆成 name_L（+X）和 name_R（-X）。有跨中线的整块就报错：那是一件，不该拆。"""
    o = bpy.data.objects[name]; base = baked(o); cs = list(o.users_collection); res = []
    for tag, sg in (("_L", 1), ("_R", -1)):
        bm = bmesh.new(); bm.from_mesh(base); seen = set(); kill = []
        for v in bm.verts:
            if v in seen:
                continue
            st = [v]; seen.add(v); isl = []
            while st:
                q = st.pop(); isl.append(q)
                for e in q.link_edges:
                    w = e.other_vert(q)
                    if w not in seen:
                        seen.add(w); st.append(w)
            xs = [q.co.x for q in isl]
            if min(xs) < -.002 and max(xs) > .002:
                bm.free(); bpy.data.meshes.remove(base); raise ValueError("split_lr %s：有跨中线的整块" % name)
            if sg * sum(xs) < 0:
                kill += isl
        bmesh.ops.delete(bm, geom=kill, context="VERTS"); me = bpy.data.meshes.new(name + tag); bm.to_mesh(me); bm.free()
        for m in base.materials:
            me.materials.append(m)
        res.append((name + tag, me))
    bpy.data.meshes.remove(base); rm(name)
    for n, me in res:
        rm(n); me.name = n; q = bpy.data.objects.new(n, me)
        for c in cs:
            c.objects.link(q)
    return [n for n, _ in res]
