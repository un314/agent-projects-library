"""自测：现造一个埋了毛病的小场景，看检查能不能都报出来、好的件会不会被误报。换了 Blender 版本、改了脚本，先跑它。

blender -b --factory-startup --python-exit-code 1 -P selftest.py -- [--render]      约半分钟；--render 会另外渲两张很小的图，测照片对比
"""
import sys, os, tempfile, subprocess, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from rk_common import *
from modeling_lib import *
import solve_camera
from bpy_extras.object_utils import world_to_camera_view

ROOT = "SELFTEST_X"; T = tempfile.mkdtemp(prefix="rk_selftest_"); PD = os.path.join(T, "parts"); os.makedirs(PD); BAD = []
f = lambda n: os.path.join(T, n)


def ok(name, good, info=""):
    say(("RK_PASS " if good else "RK_FAIL ") + name, "" if good else info)
    if not good:
        BAD.append(name)


def grid(name, x, y0, y1, z0, z1, hole, m):
    """一整张竖板，hole = 挖掉中间一小格"""
    ys = [y0, (y0 + y1) / 2 - .006, (y0 + y1) / 2 + .006, y1]; zs = [z0, (z0 + z1) / 2 - .03, (z0 + z1) / 2 + .03, z1]
    F = [(i * 4 + j, i * 4 + j + 1, i * 4 + j + 5, i * 4 + j + 4) for i in range(3) for j in range(3) if not (hole and i == j == 1)]
    o = mesh(name, [(x, y, z) for z in zs for y in ys], F, "body", m); k = o.modifiers.new("S", "SOLIDIFY"); k.thickness = .003; k.offset = 0
    return o


# ---------- 造场景 ----------
bpy.ops.wm.read_homefile(use_empty=True)
if not bpy.context.scene.world:
    bpy.context.scene.world = bpy.data.worlds.new("w")
set_root(ROOT); bpy.context.scene.unit_settings.system = "METRIC"
box("Frame", (0, 0, .3), (.30, 1.0, .04), "body", "metal")
grid("CoverL_Front", .1525, -.5, -.005, .1, .5, False, "shell"); grid("CoverL_Rear", .1525, .005, .5, .1, .5, False, "shell")      # 之间 10 mm 缝
grid("CoverR", -.1525, -.5, .5, .1, .5, True, "shell")                                                                               # 自己身上一个 12 mm 宽的洞
box("Block", (.05, -.2, .335), (.05, .05, .05), "body", "metal")                                                                     # 插进 Frame
box("Block2", (.05, -.35, .3455), (.05, .05, .05), "body", "metal")
o = box("Rib", (.10, .2, .3305), (.02, .02, .02), "body", "metal"); mirror(o)                                                         # 原件不碰谁，镜像出来的那一半插进 Post
box("Post", (-.10, .2, .3455), (.01, .01, .05), "body", "metal")
box("Loose_1", (0, 0, .60), (.04, .04, .02), "body", "metal"); box("Loose_2", (0, 0, .6205), (.04, .04, .02), "body", "metal")       # 两件互相挨着，但一起悬空
box("Filler", (.05, .1, .3255), (.02, .02, .01), "body", "metal")                                                                    # 没登记
box("Cap_a", (0, .45, .3305), (.06, .02, .02), "body", "shell"); box("Cap_b", (0, .40, .3305), (.06, .02, .02), "body", "shell"); fuse("Cap", ["Cap_a", "Cap_b"], "body")   # 两块捏成一个物体
bolts("Block2_Bolts", [((.05, -.35, .3705), (0, 0, 1))], "body", "metal", r=.004, h=.004)
u = bpy.data.objects.new("UserThing", bpy.data.meshes.new("um")); bpy.context.scene.collection.objects.link(u)
bpy.ops.wm.save_as_mainfile(filepath=f("v1.blend"), copy=True)

R = lambda obj, ref, kind="part", **k: dict(obj=obj, fig="F1", ref=ref, kind=kind, **k)
json.dump([R("Frame", "100"), R("Rib", "110"), R("Post", "120"), R("Loose_1", "130"), R("Loose_2", "131"), R("Ghost", "140")], open(os.path.join(PD, "10_frame.parts.json"), "w"))
json.dump([R("Block", "200"), R("Block2", "200"), R("Block2_Bolts", "210", "fastener"), R("CoverL_Front", "300", "shell"), R("CoverL_Rear", "301", "shell"), R("CoverR", "302", "shell"), R("Cap", "303", "shell")],
          open(os.path.join(PD, "20_cover.parts.json"), "w"))
json.dump({"F1": {"name": "test", "parts": {r: ["P" + r, 1] for r in "100 110 120 130 131 140 200 210 300 301 302 303".split()}}}, open(f("official.json"), "w"))
sc = f("scripts"); os.makedirs(sc)
open(os.path.join(sc, "a.py"), "w").write('from modeling_lib import *\nclear("Block")\nbox("Block", (.05, -.2, .3455), (.05, .05, .05), "body", "metal")\nbox("Block2", (.05, -.35, .3455), (.05, .05, .05), "body", "metal")\nbolts("Block2_Bolts", [((.05, -.35, .3705), (0, 0, 1))], "body", "metal", r=.004, h=.004)\n')
open(os.path.join(sc, "bad.py"), "w").write("raise RuntimeError('x')\n")


# ---------- 并行跑 ----------
def job(blend, script, *args):
    c = [bpy.app.binary_path, "-b", "--factory-startup"] + ([blend] if blend else []) + ["--python-exit-code", "1", "-P", os.path.join(HERE, script), "--"] + list(args)
    return subprocess.Popen(c, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)


def text(p):
    return p.communicate(timeout=300)[0].decode("utf8", "replace")


chk = lambda name, *x: job(f("v1.blend"), "check.py", "--root", ROOT, "--parts", PD, "--official", f("official.json"), "--out", f(name), *x)
J = [chk("c1.json", "--do", "float,clash,parts,size,file", "--expect", "1000,308,600"), chk("g1.json", "--do", "gap", "--views", "left,right"),
     job(f("v1.blend"), "build_stage.py", "--root", ROOT, "--scripts", sc, "--order", "a.py", "--out", f("v2.blend")),
     job(f("v1.blend"), "build_stage.py", "--root", ROOT, "--scripts", sc, "--order", "a.py,bad.py", "--out", f("v3.blend"))]
out = [text(j) for j in J]
try:
    C = json.load(open(f("c1.json"), encoding="utf8"))["checks"]; g = json.load(open(f("g1.json"), encoding="utf8"))["checks"]["gap"]["rows"]
except Exception:
    say(out[0][-3000:]); say(out[1][-3000:]); raise
keys = lambda k: sorted(r["key"] for r in C[k]["rows"])
ok("悬空：整撮悬空的两件报成一条，别的不报", [r["names"] for r in C["float"]["rows"]] == [["Loose_1", "Loose_2"]], C["float"]["rows"])
ok("穿插：报出插进去的一对和镜像那一半的一对，不多报", keys("clash") == ["Block x Frame", "Post x Rib"], keys("clash"))
ok("分件：多做、漏做、没登记、拼片各报一条", keys("parts") == ["EXTRA Filler", "MISS Ghost", "PATCH Cap", "SPLIT 200@F1"], keys("parts"))
ok("尺寸：长宽对，高度差报出来", keys("size") == ["高"], C["size"]["rows"])
ok("文件：没有外部引用", keys("file") == [], keys("file"))
ok("漏空：报出两块之间的缝", any(r["key"] == "CoverL_Front | CoverL_Rear" and abs(r["value"] - 10) <= 4 for r in g), g)
ok("漏空：报出同一件上的洞", any(r["key"] == "CoverR | CoverR" and r["hole"] for r in g), g)
ok("合成：正常时存新文件", os.path.exists(f("v2.blend")) and "RK_DONE build" in out[2], out[2][-1500:])
ok("合成：有脚本失败就不存", not os.path.exists(f("v3.blend")) and "RK_FAIL" in out[3], out[3][-1500:])

# ---------- 前后两版比较 ----------
t = text(job(f("v2.blend"), "check.py", "--root", ROOT, "--parts", PD, "--do", "clash,float", "--out", f("c2.json")))
c2 = json.load(open(f("c2.json"), encoding="utf8"))["checks"]
ok("改好以后穿插少一对", [r["key"] for r in c2["clash"]["rows"]] == ["Post x Rib"], c2["clash"]["rows"])
import io, contextlib, diff_reports
b = io.StringIO()
with contextlib.redirect_stdout(b):
    diff_reports.main([f("c1.json"), f("c2.json")])
ok("比较：没跑的检查会提醒", "RK_MISSING" in b.getvalue() and "clash：2 -> 1 条，新增 0" in b.getvalue(), b.getvalue())

# ---------- 反推相机 ----------
import random
random.seed(3)
true = np.array([np.radians(-52.0), np.radians(7.0), np.radians(1.2), 4.2, .06, -.03, 3.1]); X = np.array([(x, y, z) for x in (-.15, .15) for y in (-.5, 0, .5) for z in (.1, .5)]); W, H = 1200, 800
uv = solve_camera.project(true, np.array([0, 0, .3]), (W / 2, H / 2), X)
json.dump({"photo": "photo.png", "width": W, "height": H, "guess": {"az": -40}, "points": [{"name": "p%d" % i, "uv": [u + random.gauss(0, .5), v + random.gauss(0, .5)], "xyz": list(map(float, x))} for i, ((u, v), x) in enumerate(zip(uv, X))]}, open(f("pts.json"), "w"))
solve_camera.main([f("pts.json"), f("cam.json")]); cam = json.load(open(f("cam.json"), encoding="utf8")); q = np.array(cam["q"])
test = np.array([(.1, -.3, .45), (-.1, .4, .2), (.0, .1, .3)]); e = np.linalg.norm(solve_camera.project(q, np.array(cam["center"]), cam["pp"], test) - solve_camera.project(true, np.array([0, 0, .3]), (W / 2, H / 2), test), axis=1).max()
ok("反推相机：没参与解算的点误差小于 1 像素", e < 1, e)
co = bpy.data.objects.new("c", bpy.data.cameras.new("c")); s = bpy.context.scene; s.collection.objects.link(co); s.render.resolution_x, s.render.resolution_y = W, H; s.render.resolution_percentage = 100
cam["pp"] = [630, 380]; set_photo_camera(co, cam); bpy.context.view_layer.update()
bl = np.array([(v.x * W, (1 - v.y) * H) for v in (world_to_camera_view(s, co, Vector(p)) for p in test.tolist())]); e = np.abs(bl - solve_camera.project(q, np.array(cam["center"]), cam["pp"], test)).max()
ok("Blender 里的相机和公式一致（含主点偏移）", e < .2, e)

p = job(None, "solve_camera.py", f("pts.json"), f("cam2.json")); t = text(p); p = job(None, "solve_camera.py", f("cam2.json"), "--query", "600,400,x=0.1"); t += text(p)
ok("反推相机：从命令行跑、从照片量坐标", os.path.exists(f("cam2.json")) and "RK_POINT" in t and "RK_DONE query" in t, t[-1500:])

# ---------- 建模工具逐个跑 ----------
import bmesh
set_root("SELFTEST_LIB")


def info(n):
    """最终网格：面数、尺寸(mm)、体积(cm3)、有没有破口"""
    me = baked(bpy.data.objects[n]); bm = bmesh.new(); bm.from_mesh(me); c = np.array([v.co for v in bm.verts]); r = (len(bm.faces), ((c.max(0) - c.min(0)) * 1000).round(1).tolist(), bm.calc_volume(signed=True) * 1e6, all(e.is_manifold for e in bm.edges), c.min(0), c.max(0))
    bm.free(); bpy.data.meshes.remove(me); return r


near_ = lambda a, b, t=.6: all(abs(x - y) <= t for x, y in zip(a, b))
lathe("T_Lathe", [(0, 0), (.03, 0), (.03, .02), (0, .02)], (0, 0, 0), (1, 0, 0), "t", "m"); i = info("T_Lathe"); ok("工具 lathe", i[0] > 90 and near_(i[1], (20, 60, 60)), i)
cyl("T_Cyl", (0, 0, 0), (0, 0, .05), .01, "t", "m", bev=.001); i = info("T_Cyl"); ok("工具 cyl + bevel", near_(i[1], (20, 20, 50)) and i[3] and 14 < i[2] < 16, i)
plate("T_Plate", [(0, 0), (.06, 0), (.06, .02), (.02, .02), (.02, .06), (0, .06)], .1, .11, "t", "m", bev=0); i = info("T_Plate"); ok("工具 plate（凹轮廓）", near_(i[1], (10, 60, 60)) and i[3] and abs(i[2] - 20) < .2, i)
box("T_Box", (0, 0, 0), (.02, .04, .06), "t", "m", bev=.002); i = info("T_Box"); ok("工具 box", near_(i[1], (20, 40, 60)) and i[3] and 46 < i[2] < 48, i)
loft("T_Loft", [[(x, y, z) for x, y in ((-w, -w), (w, -w), (w, w), (-w, w))] for z, w in ((0, .02), (.05, .01))], "t", "m"); i = info("T_Loft"); ok("工具 loft（封口，法线朝外）", i[3] and abs(i[2] - 46.7) < .5, i)
loft("T_Open", [[(x, y, .01 * y) for x in (0, .1, .2)] for y in (0, .1)], "t", "m", closed=False); ok("工具 loft（不封口）", info("T_Open")[0] == 2, info("T_Open"))
tube("T_Tube", [(0, 0, 0), (0, .1, .02), (0, .2, 0)], .004, "t", "m"); tube("T_Ring", [(.05, 0, 0), (0, .05, 0), (-.05, 0, 0), (0, -.05, 0)], .003, "t", "m", smooth_path=False, closed=True); ok("工具 tube（曲线、折线闭合）", info("T_Tube")[0] > 50 and info("T_Ring")[0] > 20, (info("T_Tube"), info("T_Ring")))
G_ = [[(x, y, .05 - x * x) for x in (0, .05, .1)] for y in (0, .1, .2)]; o = panel("T_Panel", G_, "t", "m", crease=[("r", 1, 1.0), ("c", 1, .8)], mir=True); i = info("T_Panel"); cr = [d.value for d in o.data.edge_creases.data] if o.data.edge_creases else []
ok("工具 panel（折痕、镜像、细分、板厚）", i[0] > 200 and abs(i[4][0] + i[5][0]) < 1e-4 and i[3] and max(cr or [0]) > .99, (i, cr))
o = box("T_Pair", (.08, 0, 0), (.02, .02, .02), "t", "m"); mirror(o); r = split_lr("T_Pair"); ok("工具 split_lr", r == ["T_Pair_L", "T_Pair_R"] and info("T_Pair_L")[4][0] > .06 and info("T_Pair_R")[5][0] < -.06 and "T_Pair" not in bpy.data.objects and min(info(k)[2] for k in r) > 7.9, r)
try:
    split_lr("T_Box"); r = "没报错"
except ValueError:
    r = ""
ok("工具 split_lr 遇到跨中线的整块会报错", not r, r)
for n_, kw, wd in (("Plain", {}, 10), ("Flange", dict(flange=1.6), 16), ("Hex", dict(hexhead=True), 8.7), ("HexFlange", dict(hexhead=True, flange=1.6), 16)):
    bolts("T_Bolt" + n_, [((0, 0, 0), (0, 0, 1)), ((.05, 0, 0), (0, 0, 1))], "t", "m", r=.005, h=.004, **kw); i = info("T_Bolt" + n_); ok("工具 bolts " + n_, abs(i[1][0] - 50 - wd) < 1 and abs(i[5][2] - .004) < 1e-5, i)
c0 = tuple(mat("m2", (.1, .2, .3)).diffuse_color); ok("工具 mat 不改已有材质", tuple(mat("m2", (.9, .9, .9)).diffuse_color) == c0)
box("Ab_1", (0, 0, 0), (.01, .01, .01), "t", "m"); box("Abc", (0, 0, 0), (.01, .01, .01), "t", "m"); clear("Ab_"); ok("工具 clear 只删自己的前缀", "Ab_1" not in bpy.data.objects and "Abc" in bpy.data.objects)

# ---------- 换进正开着的场景 ----------
shutil.copy(f("v1.blend"), f("open.blend")); bpy.ops.wm.open_mainfile(filepath=f("open.blend")); exec(open(os.path.join(HERE, "install_live.py"), encoding="utf8").read())
x = bpy.data.objects.new("MyNote", None); bpy.data.collections[ROOT].objects.link(x)
r = install(f("v2.blend"), ROOT, prev=f("open.blend")); ok("装入：拿正开着的文件当上一版，会说清楚，不会崩", "stop" in r and "path" in r, r)
r = install(f("v2.blend"), ROOT, prev=f("v1.blend")); ok("装入：根集合里有用户加的东西就停下", "stop" in r and r["objects"] == ["MyNote"] and "Block" in bpy.data.objects, r)
bpy.data.objects.remove(x); n = len(bpy.data.collections[ROOT].all_objects)
r = install(f("v2.blend"), ROOT, prev=f("v1.blend"), copy_to=f("live.blend")); z = [v.co.z for v in bpy.data.objects["Block"].data.vertices]
ok("装入：换成新版，没有重名残留，用户的东西还在", r.get("objects") == n and not r["leftover"] and "UserThing" in bpy.data.objects and min(z) > .3204 and r["copy"], r)
say("RK_NOTE 撤销点：", r.get("undo_before"), "（后台没有窗口时是 False，正常；在用户的场景里应为 True）")

# ---------- 照片对比 ----------
if "--render" in sys.argv:
    cam = json.load(open(f("cam.json"), encoding="utf8")); cam.update(width=600, height=400, pp=[300, 200]); cam["q"][6] /= 2; json.dump(cam, open(f("cam_s.json"), "w"))
    im = bpy.data.images.new("ph", 600, 400); im.filepath_raw = f("photo.png"); im.file_format = "PNG"; im.save()
    o1 = text(job(f("v1.blend"), "compare_photo.py", "--root", ROOT, "--photos", T, "--cams", f("cam_s.json"), "--out", f("cmp"), "--samples", "4"))
    o2 = text(job(f("v1.blend"), "compare_photo.py", "--root", ROOT, "--photos", T, "--cams", f("cam_s.json"), "--out", f("cmp"), "--samples", "4", "--zoom", "200,100,300,180"))
    o3 = text(job(f("v1.blend"), "preview.py", "--root", ROOT, "--out", f("prev"), "--views", "-38,9;90,3", "--size", "300,200", "--samples", "4"))
    ok("照片对比出图", os.path.exists(f("cmp/cam_s.jpg")) and os.path.exists(f("cmp/cam_s_zoom0.jpg")), o1[-1200:] + o2[-1200:]); ok("预览出图", os.path.exists(f("prev/1.jpg")), o3[-1200:])
if BAD:
    say("RK_NOTE 临时文件留着备查：", T)
else:
    shutil.rmtree(T, ignore_errors=True)
say("RK_DONE selftest 失败 %d 项 %s，%.0f 秒，Blender %s" % (len(BAD), BAD, time.time() - T0, bpy.app.version_string))
sys.exit(1 if BAD else 0)
