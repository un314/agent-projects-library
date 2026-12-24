"""各脚本共用的部分：参数、登记表、求值后的网格、装脚本、选显卡、机位。只用 Blender 自带的 Python。

约定：单位米；物体正前朝 -Y，上 +Z；从正前看过去，物体自己的左侧是 +X。
机位角：az 0 = 正前，+90 = 看物体左侧，-90 = 看右侧，180 = 正后；el 向上为正。
所有输出以 RK_ 开头；看到 RK_DONE 才算跑完，没有这一行就是没查成，不能当成“没有问题”。
"""
import bpy, sys, os, json, glob, argparse, time, traceback
from math import sin, cos, radians
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

T0 = time.time()
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


def say(*a):
    print(*a, flush=True)


def parser(desc):
    p = argparse.ArgumentParser(description=desc)
    p.add_argument("--root", required=True, help="模型所在的根集合名")
    p.add_argument("--scripts", help="总成脚本所在文件夹（配合 --with）")
    p.add_argument("--with", dest="with_", default="", help="先装这几份总成脚本再干活，例：20_cover.py,30_frame.py")
    return p


def args():
    """-- 之后的参数。值以负号开头时（--views -38,9）并成一个，不然会被当成另一个选项。"""
    r = []
    for x in sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []:
        if r and r[-1].startswith("--") and "=" not in r[-1] and x[:1] == "-" and x[1:2] in set("0123456789."):
            r[-1] += "=" + x
        else:
            r.append(x)
    return r


def parse(p):
    a = p.parse_args(args())
    if a.with_:
        bad = run_scripts(a.scripts, a.with_.split(","), a.root)
        if bad:
            say("RK_FAIL 有脚本没装上，后面的结果不可信：", bad)
            sys.exit(3)
    if a.root not in bpy.data.collections:
        say("RK_FAIL 没有这个集合：", a.root, "现有：", sorted(c.name for c in bpy.data.collections)[:20])
        sys.exit(3)
    return a


def run_scripts(folder, names, root):
    """依次执行总成脚本。返回失败的名单。"""
    here = os.path.dirname(os.path.abspath(__file__))
    for d in (here, folder):
        if d and d not in sys.path:
            sys.path.insert(0, d)
    import modeling_lib
    modeling_lib.set_root(root)
    bad = []
    for f in names:
        t = time.time(); n0 = count(root)
        try:
            path = os.path.join(folder, f)
            exec(compile(open(path, encoding="utf8").read(), path, "exec"), {"__name__": "part", "__file__": path})
            say("RK_OK %s %d -> %d 件 %.1f 秒" % (f, n0, count(root), time.time() - t))
        except Exception:
            bad.append(f); say("RK_ERR", f); traceback.print_exc(file=sys.stdout)
    bpy.context.view_layer.update()
    return bad


def count(root):
    c = bpy.data.collections.get(root)
    return len(c.all_objects) if c else 0


def registry(folder):
    """读 <负责人>.parts.json。返回 {物体名: 记录}, 重复登记的列表。"""
    reg, dup = {}, []
    for p in sorted(glob.glob(os.path.join(folder, "*.parts.json"))) if folder else []:
        who = os.path.basename(p)[:-len(".parts.json")]
        for r in json.load(open(p, encoding="utf8")):
            r["who"] = who
            if r["obj"] in reg:
                dup.append((r["obj"], reg[r["obj"]]["who"], who))
            else:
                reg[r["obj"]] = r
    return reg, dup


def unhide(root):
    """后台检查用：把根集合里的都显示出来，别的都藏掉，免得射线打到展台、地面。文件不保存，不影响原件。"""
    col = bpy.data.collections[root]
    keep = {o.name for o in col.all_objects}

    def layer(lc):
        if lc.collection == col or lc.collection in col.children_recursive:
            lc.exclude = False; lc.hide_viewport = False; lc.collection.hide_viewport = False
        for c in lc.children:
            layer(c)
    layer(bpy.context.view_layer.layer_collection)
    for o in bpy.context.view_layer.objects:
        inside = o.name in keep
        o.hide_viewport = not inside
        if inside:
            o.hide_set(False)
    bpy.context.view_layer.update()


class Geo:
    """一个物体的最终网格：修改器（镜像、板厚、细分）已生效，世界坐标。

    只拿原始网格去算会漏掉镜像出来的那一半和板厚，得出假的“没有相交”。
    """
    def __init__(self, name, V, T):
        self.name, self.V, self.T = name, V, T
        self.lo, self.hi = V.min(0), V.max(0)
        self._b = None

    @property
    def bvh(self):
        if self._b is None:
            self._b = BVHTree.FromPolygons(self.V.tolist(), self.T.tolist(), all_triangles=True)
        return self._b


def geos(root):
    dg = bpy.context.evaluated_depsgraph_get(); out = {}; empty = []
    for o in bpy.data.collections[root].all_objects:
        if o.type not in ("MESH", "CURVE", "SURFACE", "FONT", "META"):
            continue
        e = o.evaluated_get(dg); m = e.to_mesh()
        n = len(m.vertices) if m else 0
        if m:
            m.calc_loop_triangles()
        if not n or not len(m.loop_triangles):
            empty.append(o.name); e.to_mesh_clear(); continue
        V = np.empty(n * 3, np.float32); m.vertices.foreach_get("co", V); V = V.reshape(-1, 3)
        T = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get("vertices", T); T = T.reshape(-1, 3)
        M = np.array(o.matrix_world, np.float64)
        V = V @ M[:3, :3].T + M[:3, 3]
        out[o.name] = Geo(o.name, V, T); e.to_mesh_clear()
    if empty:
        say("RK_NOTE 空的件（没有面，没参加检查）：", empty)
    return out


def size_of(G):
    lo = np.min([g.lo for g in G.values()], 0); hi = np.max([g.hi for g in G.values()], 0)
    return lo, hi


def view_dir(az, el):
    a, e = radians(az), radians(el)
    return Vector((sin(a) * cos(e), -cos(a) * cos(e), sin(e)))     # 从物体指向相机


def gpu(scene):
    """能用显卡就用，不能就退回处理器。只在 NVIDIA（OPTIX）上实测过。"""
    scene.render.engine = "CYCLES"
    pr = bpy.context.preferences
    if "cycles" not in pr.addons:
        bpy.ops.preferences.addon_enable(module="cycles")
    c = pr.addons["cycles"].preferences
    for t in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
        try:
            c.compute_device_type = t
        except TypeError:
            continue
        c.get_devices(); ds = [d for d in c.devices if d.type == t]
        if ds:
            for d in c.devices:
                d.use = d.type == t
            scene.cycles.device = "GPU"; say("RK_NOTE 渲染设备", t, [d.name for d in ds]); return t
    scene.cycles.device = "CPU"; say("RK_NOTE 没找到能用的显卡，改用处理器，会慢"); return "CPU"


def neutral_world(scene, strength=1.3):
    """中性环境光：只为看清形状。用 Blender 自带的环境图，没有就用灰色。"""
    w = bpy.data.worlds.new("rk_world"); scene.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    nt = w.node_tree; bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
    hdr = os.path.join(bpy.utils.system_resource("DATAFILES") or "", "studiolights", "world", "city.exr")
    if os.path.exists(hdr):
        e = nt.nodes.new("ShaderNodeTexEnvironment"); e.image = bpy.data.images.load(hdr)
        nt.links.new(e.outputs[0], bg.inputs[0])
    else:
        bg.inputs[0].default_value = (.6, .6, .6, 1)
    bg.inputs[1].default_value = strength


def only_root(scene, root):
    """渲染时只留模型本身。"""
    keep = {o.name for o in bpy.data.collections[root].all_objects}
    for o in scene.objects:
        if o.name not in keep:
            o.hide_render = True


def set_photo_camera(cam, C):
    """按 solve_camera.py 解出的机位摆相机。C = 相机.json 的内容。"""
    from solve_camera import axes, F
    from mathutils import Matrix
    q = np.array(C["q"]); W, H = C["width"], C["height"]; P, u, v, d = axes(q, np.array(C["center"])); cd = cam.data
    cam.matrix_world = Matrix([[u[i], v[i], d[i], P[i]] for i in range(3)] + [[0, 0, 0, 1]])
    cd.sensor_fit = "HORIZONTAL"; cd.sensor_width = 36; cd.lens = q[F] * 1000 / W * 36
    cd.shift_x = (W / 2 - C["pp"][0]) / W; cd.shift_y = (C["pp"][1] - H / 2) / W; cd.clip_start = .01; cd.clip_end = 1000
