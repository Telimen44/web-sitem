"""Two interaction poses derived from Ada's original model; existing neutral render is kept."""
from pathlib import Path
from mathutils import Matrix
exec(compile(Path(__file__).with_name('render_art.py').read_text().split("exec((Path(__file__)")[0],"render_art.py","exec"))
light()
gardener()
sc.view_layers[0].update()
eyes=[o for o in objects if o.location.y<-.30 and o.location.z>1.67 and o.location.z<1.73 and o.scale.x<.06]
for o in eyes:o.scale.z*=.12
render('ada-blink',(0,0,1.15),(1.3,-7,2.2),2.55,470,640)
for o in eyes:o.scale.z/=.12
shoulder=Vector((.36,0,1.14))
pose=Matrix.Translation(shoulder)@Matrix.Rotation(-1.6,4,'Y')@Matrix.Rotation(-.27,4,'X')@Matrix.Translation(-shoulder)
for o in objects:
    if .39<o.location.x<.53 and .75<o.location.z<1.15:
        o.matrix_world=pose@o.matrix_world
render('ada-reach',(0,0,1.15),(1.3,-7,2.2),2.55,470,640)

