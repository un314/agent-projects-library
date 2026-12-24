"""用反推出来的机位渲染模型，和照片叠在一起看。

blender -b --factory-startup 模型.blend -P compare_photo.py -- --root 根集合 --photos 照片文件夹 --cams right.json,front.json --out 输出文件夹 [--zoom "600,200,820,380;100,300,260,420"] [--scale 4]

不带 --zoom：每个机位一张，依次是 照片、照片加线、模型（竖图从左到右，横图从上到下）。粉线 = 模型外轮廓，青线 = 模型里面的棱线和分件线。
带 --zoom（照片像素 左,上,右,下）：只渲这几块，放大 --scale 倍，照片和模型左右并排。只看整件轮廓会漏掉凹凸和分层，一定要做这一步。
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rk_common import *

p = parser("照片对比")
p.add_argument("--photos", default=".", help="相机文件里照片路径的起点")
p.add_argument("--cams", required=True); p.add_argument("--out", required=True)
p.add_argument("--zoom", default=""); p.add_argument("--scale", type=int, default=4); p.add_argument("--samples", type=int, default=16)
a = parse(p); s = bpy.context.scene; os.makedirs(a.out, exist_ok=True)
gpu(s); neutral_world(s); only_root(s, a.root)
s.cycles.samples = a.samples; s.cycles.use_denoising = True; s.render.film_transparent = True; s.render.use_persistent_data = True; s.render.resolution_percentage = 100; s.view_settings.view_transform = "AgX"
s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"
cd = bpy.data.cameras.new("rk_cam"); cam = bpy.data.objects.new("rk_cam", cd); s.collection.objects.link(cam); s.camera = cam


def load(f):
    im = bpy.data.images.load(f, check_existing=False); w, h = im.size; b = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(b); bpy.data.images.remove(im)
    return b.reshape(h, w, 4)                       # 第 0 行是最下面一行


def save(arr, f):
    h, w = arr.shape[:2]; im = bpy.data.images.new("rk_out", w, h); im.pixels.foreach_set(np.ascontiguousarray(arr, np.float32).ravel()); im.filepath_raw = f; im.file_format = "JPEG"; im.save(); bpy.data.images.remove(im); say("RK_SAVED", f)


def lines(m):
    al = m[..., 3:4]; md = m.copy(); md[..., :3] = m[..., :3] * al + .93 * (1 - al); md[..., 3] = 1
    k = al[..., 0] > .5; ed = np.zeros_like(k)
    for sh, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)):
        ed |= k != np.roll(k, sh, ax)
    lum = md[..., :3].mean(2); gx = np.abs(np.roll(lum, -1, 1) - np.roll(lum, 1, 1)); gy = np.abs(np.roll(lum, -1, 0) - np.roll(lum, 1, 0))
    inn = (np.maximum(gx, gy) > .13) & k & ~ed
    for z in (ed, inn):                             # 最外一圈是首尾相接算出来的，不算数
        z[[0, -1]] = False; z[:, [0, -1]] = False
    return md, ed, inn


def shot(W, H, scale, box=None):
    s.render.resolution_x, s.render.resolution_y = W * scale, H * scale; s.render.use_border = s.render.use_crop_to_border = bool(box)
    if box:
        l, t, r, b = box; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = l / W, r / W, 1 - b / H, 1 - t / H
    f = os.path.abspath(os.path.join(a.out, "_raw.png")); s.render.filepath = f; bpy.ops.render.render(write_still=True); m = load(f); os.remove(f)
    return m


n = 0
for cf in a.cams.split(","):
    C = json.load(open(cf, encoding="utf8")); ph = load(os.path.abspath(os.path.join(a.photos, C["photo"]))); H, W = ph.shape[:2]; ph[..., 3] = 1
    if (W, H) != (C["width"], C["height"]):
        say("RK_FAIL %s 照片是 %dx%d，相机按 %dx%d 解的，对不上" % (cf, W, H, C["width"], C["height"])); continue
    set_photo_camera(cam, C); nm = os.path.splitext(os.path.basename(cf))[0]
    if a.zoom:
        for i, z in enumerate(a.zoom.split(";")):
            l, t, r, b = (int(float(x)) for x in z.split(",")); m = shot(W, H, a.scale, (l, t, r, b)); md, ed, inn = lines(m); h, w = md.shape[:2]
            yy = np.clip(H - b + (np.arange(h) / a.scale).astype(int), 0, H - 1); xx = np.clip(l + (np.arange(w) / a.scale).astype(int), 0, W - 1); c = ph[yy][:, xx]; e = c.copy(); e[ed, :3] = (1, 0, 1)
            save(np.concatenate([c, e, md], 1), os.path.abspath(os.path.join(a.out, "%s_zoom%d.jpg" % (nm, i)))); n += 1
    else:
        md, ed, inn = lines(shot(W, H, 1)); e = ph.copy(); e[inn, :3] = (0, .9, .9); e[ed, :3] = (1, 0, 1)
        save(np.concatenate([ph, e, md], 1) if W < H * 1.2 else np.concatenate([md, e, ph], 0), os.path.abspath(os.path.join(a.out, nm + ".jpg"))); n += 1
say("RK_DONE compare %d 张，%.1f 秒" % (n, time.time() - T0))
