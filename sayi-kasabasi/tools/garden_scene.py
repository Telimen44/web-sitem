"""Render the garden at the child's eye level using the existing village model library."""
from pathlib import Path
library=Path(__file__).with_name('render_art.py').read_text().split("exec((Path(__file__)")[0]
exec(compile(library,"render_art.py","exec"))
light()
box((0,0,-.24),(50,45,.24),'A9B972')
for j in range(3):
    for i in range(8):
        x=-19+i*5.3+j*1.8;y=14+j*5+random.uniform(-1,1)
        ball((x,y,-.4),(4.7,4,1.7+j*.34),['879D7C','95AE92','ADBC9A'][j])
for x,y,s in [(-7,2.3,1.5),(-5.2,6,1.4),(-2.8,7.9,1.3),(1.2,9,.96),(6,6,1.48),(8,1.5,1.74)]:
    tree(x,y,s,True,z=.02)
    for j in range(60):
        a=random.random()*2*pi;v=random.uniform(-.5,1);u=math.sqrt(1-v*v)
        dx,dy,h,rad=random.choice([(-.5,.08,1.87,.83),(.51,.15,2.15,.87),(0,.42,2.59,.85),(.08,-.38,2.2,.83)])
        ball((x+s*(dx+rad*u*cos(a)),y+s*(dy+.84*rad*u*sin(a)),s*(h+rad*v)),(.15*s,.075*s,.052*s),'9DB45A',(0,-.5,a))
house(2.3,7,.02,2.6,1.8,1.55,'B65E41','F0D4A1')
fence([(x,2.7+.15*cos(x*.63),.01) for x in range(-10,11) if x<=-2])
fence([(x,3.0+.1*cos(x),.01) for x in range(2,11)])
for i in range(75):
    x=random.uniform(-9,9);y=random.uniform(1.4,4.7)
    if abs(x)<1.6:continue
    flower(x,y,.02,random.uniform(.55,1.5))
    if i%3==0:ball((x,y,.15),(.35,.26,.25),'839E50')
# Winding lower path approaching the garden gate.
pts=[(-4,-10),(-3,-6),(-1,-3),(0,0),(.48,2),(.25,4),(1.1,5.4),(2.2,6.1)]
vs=[]
for i,(x,y) in enumerate(pts):
    w=1.2-.07*i
    vs.extend([(x-w,y,.018),(x+w,y,.018)])
mesh("Crushed limestone",vs,[(i,i+1,i+3,i+2) for i in range(0,len(vs)-2,2)],'CFB98A')
# Opaque sky for soft horizon transitions.
sc.render.film_transparent=False
world.node_tree.nodes['Background'].inputs[0].default_value=(.68,.88,.93,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.8
render('orchard',(0,2.9,1.2),(1.1,-16,4.05),14.5,1440,760)

