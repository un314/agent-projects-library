"""把检查过的一版换进用户正开着的 Blender。在实时场景里执行，不是后台命令：

    exec(open(r"<本文件>", encoding="utf8").read())
    result = install(src=r"stage12.blend", root="REPLICA", prev=r"v11.blend", copy_to=r"v12_live.blend", label="v12")

只换根集合里的东西：先看用户有没有往里加过东西，有就停下；换之前留撤销点；换完另存副本，不覆盖用户的文件。
"""
import bpy, os, re, time

_KINDS = ("objects", "meshes", "curves", "materials", "collections", "images", "node_groups", "textures")


def _undo(msg):
    """没有撤销点，用户按一次 Ctrl+Z 就可能退回最初的空场景。"""
    if bpy.app.background:
        return False
    for w in bpy.context.window_manager.windows:
        for ar in w.screen.areas:
            if ar.type == "VIEW_3D":
                with bpy.context.temp_override(window=w, area=ar, region=next(r for r in ar.regions if r.type == "WINDOW")):
                    bpy.ops.ed.undo_push(message=msg); return True
    return False


def install(src, root, prev=None, copy_to=None, label="", min_ratio=.7, force=False):
    out = {}; t = time.time(); D = bpy.data; snap = lambda: {k: {x.name for x in getattr(D, k)} for k in _KINDS}
    old = D.collections.get(root); live = {o.name for o in old.all_objects} if old else set()
    now = os.path.normcase(os.path.abspath(D.filepath)) if D.filepath else ""
    for f in (src, prev):                                                  # Blender 不能从正开着的文件里读
        if f and os.path.normcase(os.path.abspath(f)) == now:
            return {"stop": "这个文件正开着，不能从它自己读；换成当时的合成文件，或先复制一份", "path": f}
    if prev and old:
        with D.libraries.load(prev, link=False) as (s, d):
            known = set(s.objects)
        mine = sorted(live - known)
        if mine and not force:
            return {"stop": "根集合里有上一版没有的物体，可能是用户加的，先问再换", "objects": mine}
        out["user_deleted"] = sorted(n for n in known - live if n not in D.objects)[:20]        # 用户删掉的件会跟着新版回来，要告诉用户
    if copy_to and os.path.exists(copy_to):
        return {"stop": "副本已存在，换个版本号", "path": copy_to}
    before = snap()
    with D.libraries.load(src, link=False) as (s, d):
        if root not in s.collections:
            return {"stop": "新文件里没有集合 %s" % root}
        d.collections = [root]
    new = d.collections[0]; n = len(new.all_objects)
    if old and n < min_ratio * len(live) and not force:
        for o in list(new.all_objects):
            D.objects.remove(o, do_unlink=True)
        for c in list(new.children_recursive) + [new]:
            D.collections.remove(c)
        return {"stop": "新版只有 %d 件，旧版 %d 件，像是没装全" % (n, len(live))}
    out["undo_before"] = _undo("换 %s 之前" % (label or root))
    added = {k: snap()[k] - before[k] for k in _KINDS}
    bpy.context.scene.collection.children.link(new)
    if old:                                                                # 先确认新的进来了，再删旧的
        objs = list(old.all_objects); datas = {o.data for o in objs if o.data}; mats = {m for x in datas if hasattr(x, "materials") for m in x.materials if m}; cols = [old] + list(old.children_recursive)
        for o in objs:
            D.objects.remove(o, do_unlink=True)
        for x in datas:
            if x.users == 0:
                (D.meshes if isinstance(x, bpy.types.Mesh) else D.curves).remove(x)
        for c in cols:
            D.collections.remove(c)
        for m in mats:
            if m.users == 0:
                D.materials.remove(m)
        for k in _KINDS:                                                   # 追加进来的会带 .001，把名字还回去
            C = getattr(D, k)
            for nm in added[k]:
                x = C.get(nm); q = re.sub(r"\.\d{3}$", "", nm)
                if x and q != nm and q not in C:
                    x.name = q
    c = D.collections[root]; out.update(objects=len(c.all_objects), leftover=[o.name for o in c.all_objects if re.search(r"\.\d{3}$", o.name)][:8])
    bpy.context.view_layer.update(); out["undo_after"] = _undo("%s 已装入" % (label or root))
    if copy_to:
        bpy.ops.wm.save_as_mainfile(filepath=copy_to, copy=True); out["copy"] = os.path.exists(copy_to)
    out["sec"] = round(time.time() - t, 1)
    return out
