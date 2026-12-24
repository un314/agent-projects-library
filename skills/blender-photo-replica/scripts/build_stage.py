"""在底子上依次重跑总成脚本，合成一份待检查的新文件。不改底子。

blender -b --factory-startup 上一版.blend --python-exit-code 1 -P build_stage.py -- --root 根集合 --scripts 冻结的脚本文件夹 --order 20_cover.py,30_frame.py --out stage.blend

有一份脚本失败就不保存：少一家的合成文件看起来往往是正常的，最容易误用。
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rk_common import *

p = parser("合成一版")
p.add_argument("--order", required=True, help="脚本执行顺序，逗号分隔。后面的会覆盖前面同名的件")
p.add_argument("--out", required=True)
a = p.parse_args(args())
out = os.path.abspath(a.out)
if bpy.data.filepath and os.path.normcase(out) == os.path.normcase(os.path.abspath(bpy.data.filepath)):
    say("RK_FAIL 输出不能盖掉底子"); sys.exit(3)
if os.path.exists(out):
    say("RK_FAIL 已经有这个文件了，换个版本号：", out); sys.exit(3)
if a.root not in bpy.data.collections:
    bpy.context.scene.collection.children.link(bpy.data.collections.new(a.root))
names = lambda: {o.name for o in bpy.data.collections[a.root].all_objects}
n0 = names(); bad = run_scripts(a.scripts, a.order.split(","), a.root); n1 = names()
say("RK_LOST 少了", sorted(n0 - n1)); say("RK_NEW 多了", sorted(n1 - n0))
say("RK_LEFT 重名残留", sorted(n for n in n1 if n[-4:-3] == "." and n[-3:].isdigit()))
if bad:
    say("RK_FAIL 没保存，这几份失败了：", bad); sys.exit(3)
bpy.ops.wm.save_as_mainfile(filepath=out, copy=True)
say("RK_DONE build %d 件，%.1f 秒 -> %s" % (len(n1), time.time() - T0, out))
