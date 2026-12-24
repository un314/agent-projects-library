"""出小图自查。

blender -b --factory-startup 模型.blend -P preview.py -- --root 根集合 --out 图片文件夹 --views "-38,9;90,3;180,30,1.2,0,-.4,.9,35" [--size 900,560] [--samples 24]

每个视角：方位,仰角[,距离,目标x,目标y,目标z[,焦距]]。只写前两个数就自动对准整件。方位 0 正前，90 物体左侧，-90 右侧，180 正后。
要的角度一次写全：启动和读文件的时间比多渲一张长得多。
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rk_common import *

p = parser("预览")
p.add_argument("--out", required=True); p.add_argument("--views", default="-38,9;38,9;-90,3;90,3;0,5;180,12")
p.add_argument("--size", default="900,560"); p.add_argument("--samples", type=int, default=24)
a = parse(p); s = bpy.context.scene; os.makedirs(a.out, exist_ok=True)
bb = [o.matrix_world @ Vector(c) for o in bpy.data.collections[a.root].all_objects if o.type in ("MESH", "CURVE") for c in o.bound_box]
lo = Vector([min(v[i] for v in bb) for i in range(3)]); hi = Vector([max(v[i] for v in bb) for i in range(3)]); mid = (lo + hi) / 2; diag = (hi - lo).length
gpu(s); neutral_world(s); only_root(s, a.root)
s.cycles.samples = a.samples; s.cycles.use_denoising = True; s.render.use_persistent_data = True; s.view_settings.view_transform = "AgX"
s.render.resolution_x, s.render.resolution_y = (int(v) for v in a.size.split(",")); s.render.resolution_percentage = 100
me = bpy.data.meshes.new("rk_floor"); q = diag * 6; me.from_pydata([(-q, -q, lo.z), (q, -q, lo.z), (q, q, lo.z), (-q, q, lo.z)], [], [(0, 1, 2, 3)]); s.collection.objects.link(bpy.data.objects.new("rk_floor", me))
cd = bpy.data.cameras.new("rk_cam"); cam = bpy.data.objects.new("rk_cam", cd); s.collection.objects.link(cam); s.camera = cam; cd.clip_start = diag * .002; cd.clip_end = diag * 100
s.render.image_settings.file_format = "JPEG"; s.render.image_settings.quality = 88
V = a.views.split(";")
for i, v in enumerate(V):
    k = [float(x) for x in v.split(",")]; d = view_dir(k[0], k[1]); lens = k[6] if len(k) > 6 else 70
    dist = k[2] if len(k) > 2 else diag * lens / 36 * 1.05; t = Vector(k[3:6]) if len(k) > 5 else mid
    cd.lens = lens; cam.location = t + d * dist; cam.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    s.render.filepath = os.path.abspath(os.path.join(a.out, "%d.jpg" % i)); bpy.ops.render.render(write_still=True); say("RK_SAVED", s.render.filepath)
say("RK_DONE preview %d 张，%.1f 秒" % (len(V), time.time() - T0))
