"""Build original orchard miniatures. Run from the game directory with Blender -b -P."""
import bpy, math, random, os
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi
random.seed(18)
OUT=Path(os.getcwd())/'assets'
OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=20
sc.cycles.use_denoising=False
sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
world=bpy.data.worlds.new('Overcast skylight')
sc.world=world
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.79,.9,1,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.43
def linear(x):
    x=int(x,16)/255
    return ((x+.055)/1.055)**2.4 if x>.04045 else x/12.92
palette={}
def paint(h):
    if h not in palette:
        m=bpy.data.materials.new(h)
        m.diffuse_color=tuple(linear(h[i:i+2]) for i in (0,2,4))+(1,)
        m.use_nodes=True
        bs=m.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=m.diffuse_color
        bs.inputs['Roughness'].default_value=.79
        palette[h]=m
    return palette[h]
geos={}
objects=[]
def finish(o,p,s,col,rot=(0,0,0)):
    o.location=p;o.scale=s;o.rotation_euler=rot
    if not o.data.materials:o.data.materials.append(paint(col))
    o.material_slots[0].link='OBJECT';o.material_slots[0].material=paint(col)
    objects.append(o)
    return o
def primitive(kind,p,s,col,rot=(0,0,0)):
    if kind not in geos:
        if kind=='ball':bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10)
        elif kind=='stone':bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1)
        elif kind=='cyl':bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=1,depth=2)
        elif kind=='cone':bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=1,depth=2)
        else:
            bpy.ops.mesh.primitive_cube_add(size=2)
            bevel=bpy.context.object.modifiers.new('Soft edges','BEVEL')
            bevel.width=.085;bevel.segments=3
            bpy.ops.object.modifier_apply(modifier=bevel.name)
        o=bpy.context.object;geos[kind]=o.data
        if kind in ('ball','cyl'):
            for poly in o.data.polygons:poly.use_smooth=True
    else:
        o=bpy.data.objects.new(kind,geos[kind]);sc.collection.objects.link(o)
    return finish(o,p,s,col,rot)
def box(p,s,c,r=(0,0,0)):return primitive('box',p,s,c,r)
def ball(p,s,c,r=(0,0,0)):return primitive('ball',p,s,c,r)
def rock(p,s,c,r=(0,0,0)):return primitive('stone',p,s,c,r)
def cyl(p,s,c,r=(0,0,0)):return primitive('cyl',p,s,c,r)
def rod(a,b,r,c):
    a,b=Vector(a),Vector(b)
    return cyl((a+b)/2,(r,r,(b-a).length/2),c,(b-a).to_track_quat('Z','Y').to_euler())
def wire(points,r,c,cyclic=False):
    cu=bpy.data.curves.new('Bent wire','CURVE');cu.dimensions='3D';cu.resolution_u=1;cu.bevel_depth=r;cu.bevel_resolution=2
    spl=cu.splines.new('POLY');spl.points.add(len(points)-1)
    for i,p in enumerate(points):spl.points[i].co=(*p,1)
    spl.use_cyclic_u=cyclic;o=bpy.data.objects.new('Line',cu);sc.collection.objects.link(o)
    return finish(o,(0,0,0),(1,1,1),c)
def mesh(name,vs,faces,c):
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],faces);me.update()
    ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob);return finish(ob,(0,0,0),(1,1,1),c)
def terrace(rx,ry,level,base,offset,color,phase):
    ring=[]
    for i in range(64):
        a=2*pi*i/64
        j=1+.049*sin(3*a+phase)+.024*sin(7*a+1)
        ring.append((offset[0]+rx*cos(a)*j,offset[1]+ry*sin(a)*j))
    vs=[(x,y,base) for x,y in ring]+[(x,y,level) for x,y in ring]
    mesh('Garden terrace',vs,[(i,(i+1)%64,(i+1)%64+64,i+64) for i in range(64)]+[tuple(range(64,128))],color)
    return ring
def tree(x,y,s=1,fruit=False,pine=False,z=.42):
    bark='855B3A'
    rod((x+.10*s,y,z),(x,y,z+1.8*s),.14*s,bark)
    if pine:
        for h,w in [(1.3,1),(1.95,.78),(2.45,.53)]:
            primitive('cone',(x,y,z+h*s),(w*s,w*s,1.0*s),'467C59')
        return
    for dx,dy,h,rad,col in [(-.5,.08,1.87,.83,'68944B'),(.51,.15,2.15,.87,'80A348'),(0,.42,2.59,.85,'93AE4D'),(.08,-.38,2.2,.83,'86A648'),(-.36,-.19,2.6,.72,'9DB850')]:
        rod((x,y,z+1.05*s),(x+dx*s,y+dy*s,z+h*s),.085*s,bark)
        ball((x+dx*s,y+dy*s,z+h*s),(rad*s,.84*rad*s,rad*s),col)
    for i in range(15 if fruit else 7):
        a=i*2.4
        px=x+s*(.93*cos(a));py=y+s*(.83*sin(a));pz=z+s*(2.28+.35*sin(i*1.4))
        if fruit:ball((px,py,pz),(.105*s,)*3,'D85032')
        else:ball((px,py,pz),(.19*s,.09*s,.10*s),'AAC462',(0,.4,a))
def fence(points):
    for a,b in zip(points,points[1:]):
        a,b=Vector(a),Vector(b)
        for z in (.22,.52):rod(a+Vector((0,0,z)),b+Vector((0,0,z)),.052,'B58B5C')
    for x,y,z in points:
        box((x,y,z+.34),(.078,.078,.36),'E7C59B')
def house(x,y,z,w,d,h,roof,wall):
    walltop=z+h; pitch=.70
    box((x,y,z+h/2),(w/2,d/2,h/2),wall)
    for dx in [-w/2,w/2]:
        mesh('gable',[(x+dx,y-d/2,walltop),(x+dx,y+d/2,walltop),(x+dx,y,walltop+pitch*d/2)],[(0,1,2)],wall)
    for sign in [-1,1]:
        rr=-sign*math.atan(pitch)
        box((x,y+sign*d*.26,walltop+d*.18),(w*.58,d*.355,.075),roof,(rr,0,0))
        for j in range(5):
            yy=(j+.4)*d*.11
            n=round(w/.24)
            for i in range(n):
                xx=(i+.5)*w*1.13/n-w*.565
                box((x+xx,y+sign*yy,walltop+pitch*(d*.56-yy)+.06),(.56*w*1.13/n,d*.072,.055),random.choice([roof,roof,'C76C4E' if roof!='507D75' else '6C9488']),(rr,0,0))
    rod((x-w*.59,y,walltop+d*.41+.04),(x+w*.59,y,walltop+d*.41+.04),.09,roof)
    cy=y-d/2-.035
    box((x,cy,z+.45),(w*.12,.053,.45),'57887C')
    ball((x+.1,cy-.07,z+.43),(.035,)*3,'EAC883')
    for dx in [-.31,.31]:
        wx=x+w*dx
        box((wx,cy-.015,z+h*.6),(w*.108,.05,.28),'5D594B')
        box((wx,cy-.071,z+h*.6),(w*.078,.025,.22),'A0CBC4')
        box((wx,cy-.104,z+h*.6),(.019,.012,.23),'EEE0BB')
        box((wx,cy-.103,z+h*.6),(w*.079,.012,.019),'EEE0BB')
        for side in [-1,1]:
            box((wx+side*w*.133,cy-.07,z+h*.6),(w*.027,.026,.26),'538779')
        box((wx,cy-.11,z+h*.6-.29),(w*.14,.11,.055),'A6734B')
        for j in range(5):ball((wx+(j-2)*.1,cy-.13,z+h*.6-.20),(.065,)*3,random.choice(['D66953','839D52','DBA45A']))
    for xx in [x-w*.48,x+w*.48]:box((xx,cy,z+h/2),(.046,.048,h/2),'B79B72')
    box((x+w*.31,y+.12,walltop+d*.39),(.15,.16,.49),'C2A68B')
    box((x+w*.31,y+.12,walltop+d*.39+.49),(.20,.20,.075),'9E745B')
    # Gable-end attic window, stone threshold and entry awning
    box((x+w*.5+.02,y,walltop-.12),(.035,.17,.22),'648F83')
    box((x,cy-.27,z+.06),(w*.18,.25,.065),'B9AB90')
    box((x,cy-.24,z+1.04),(w*.18,.29,.052),roof,(.18,0,0))
def flower(x,y,z=.43,scale=1):
    rod((x,y,z),(x,y,z+.24*scale),.018*scale,'60884C')
    for a in range(5):ball((x+.052*scale*cos(a*2*pi/5),y+.052*scale*sin(a*2*pi/5),z+.245*scale),(.055*scale,.05*scale,.044*scale),'FFF0B2')
    ball((x,y,z+.27*scale),(.046*scale,)*3,'E8AB48')
def path(points,width,level=.437):
    vs=[]
    for i,p in enumerate(points):
        t=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(i-1,0)])
        normal=Vector((-t.y,t.x)).normalized()*width
        for sign in [-1,1]:vs.append((p[0]+sign*normal.x,p[1]+sign*normal.y,level))
    mesh('Sand path',vs,[(i,i+1,i+3,i+2) for i in range(0,len(vs)-2,2)],'DCC297')
def light():
    bpy.ops.object.light_add(type='AREA',location=(-6,-8,15));l=bpy.context.object
    l.data.energy=3100;l.data.shape='DISK';l.data.size=8;l.rotation_euler=(Vector((0,0,0))-l.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add();sc.camera=bpy.context.object;sc.camera.data.type='ORTHO'
def render(name,focus,direction,size,w,h):
    cam=sc.camera;cam.location=Vector(focus)+Vector(direction)
    cam.rotation_euler=(-Vector(direction)).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=size;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.resolution_percentage=100
    sc.render.filepath=str(OUT/(name+'.png'));bpy.ops.render.render(write_still=True)
def clear():
    for o in objects:bpy.data.objects.remove(o,do_unlink=True)
    objects.clear()
def village():
    ring=terrace(7.55,5.5,.11,-.95,(0,0),'AA9271',.6)
    terrace(7.52,5.48,.29,.08,(0,0),'C6A77B',.6)
    terrace(7.48,5.44,.42,.27,(0,0),'A6BB6D',.6)
    for i,(x,y) in enumerate(ring):
        if i%2==0:rock((x,y,-.37),(.42,.29,.46),random.choice(['A3987B','BAAA8A','B59F7D']),(0,.2,i))
    path([(-6,-1.8),(-4,-1.4),(-2,-1.7),(0,-1.5),(1,-.8),(2.4,-.6),(4.3,-1.5),(6,-2.5)],.48)
    path([(-.1,-1.5),(-.8,0),(-.7,1.1),(.2,2.3),(1.6,3.6)],.39,.449)
    house(.7,2.05,.42,2.65,1.75,1.64,'B95C40','F2D29F')
    house(-2.2,2.25,.42,1.9,1.45,1.16,'507D75','F3D6A7')
    house(3.75,.65,.42,2.0,1.5,1.27,'B96546','E9BC80')
    house(2.75,3.23,.42,1.2,1.1,.95,'B8674B','EFCEAA')
    for x,y,s in [(-4.8,-.4,1.07),(-3.2,.1,.87),(-5.6,1.4,.86),(-4.0,2.6,.91),(4.9,2.35,.81),(5.8,.4,.8),(-1.8,3.94,.94),(.3,4.45,.79),(2.3,-2.95,.75)]:
        tree(x,y,s,x<0,x>4.5)
    for x in [-4.5,-3.8,-3.1]:
        box((x,-3.1,.47),(.25,.92,.06),'95714B')
        for j in range(6):
            yy=-3.85+j*.29
            for a in range(4):ball((x+.10*cos(a*pi/2),yy+.08*sin(a*pi/2),.57),(.12,.065,.13),random.choice(['72954C','91AE60']),(0,.55,a*pi/2))
    fence([(x,-2.06,.42) for x in [-6,-5.2,-4.4,-3.6]])
    fence([(x,-4.12,.42) for x in [-4.9,-4.1,-3.3,-2.5]])
    fence([(x,1.0,.42) for x in [3.95,4.72,5.49]])
    for i in range(45):
        a=random.random()*2*pi;x=6.2*cos(a);y=4.1*sin(a)
        if x>1 and y>0:continue
        flower(x+random.uniform(-.24,.24),y+random.uniform(-.2,.2),scale=random.uniform(.6,1.4))
    # Little jetty, paired posts, foot planks, a tied-in rowboat.
    for i in range(12):box((4.55,-3.4-i*.18,.42),(.55,.084,.075),'A47750' if i%4 else 'BB9161')
    for yy in [-3.65,-4.45,-5.22]:
        for xx in [4.02,5.08]:cyl((xx,yy,-.04),(.073,.073,.69),'8A6D50')
    ball((5.73,-4.87,-.48),(.38,.89,.21),'AE6040',(0,0,-.24))
    ball((5.73,-4.87,-.37),(.29,.72,.10),'D9AE74',(0,0,-.24))
    for j in [-.27,.23]:box((5.73+j*.24,-4.87+j,-.25),(.28,.05,.028),'835C41',(0,0,-.24))
    # Town well with spindle and roof
    cyl((.2,-.35,.70),(.45,.45,.27),'B4A183')
    cyl((.2,-.35,.98),(.35,.35,.025),'776E59')
    for xx in [-.24,.64]:box((xx,-.35,1.29),(.05,.052,.48),'8E6F4D')
    for sign in [-1,1]:box((.2,-.35+sign*.20,1.82),(.56,.29,.05),'B96546',(-sign*.47,0,0))
def apple():
    # Revolved silhouette with shallow top and bottom dimples.
    profile=[(.005,-.36),(.16,-.41),(.28,-.30),(.39,-.09),(.405,.14),(.34,.27),(.21,.31),(.085,.24),(.004,.23)]
    vs=[];faces=[];n=36
    for rr,z in profile:
        for i in range(n):
            a=2*pi*i/n;k=rr*(1+.038*cos(5*a));vs.append((k*cos(a),k*sin(a),z+.014*cos(5*a)*rr/.4))
    for j in range(len(profile)-1):
        for i in range(n):faces.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    o=mesh('Russet apple',vs,faces,'D84E34')
    for p in o.data.polygons:p.use_smooth=True
    wire([(0,0,.23),(.012,0,.36),(.08,.013,.52)],.029,'765238')
    ball((.17,.04,.433),(.15,.068,.026),'739847',(0,-.36,.2))
def basket():
    for i in range(14):
        t=i/13;r=.52+.20*t
        pts=[]
        for j in range(100):
            a=j*2*pi/100;k=r+.014*sin(16*a+i*pi);pts.append((k*cos(a),k*.78*sin(a),.05+.037*i))
        wire(pts,.031,'BA8453' if i%3 else 'D6A469',True)
    for j in range(16):
        a=j*2*pi/16;rod((.52*cos(a),.40*sin(a),.04),(.73*cos(a),.57*sin(a),.55),.033,'BB8957')
    cyl((0,0,.06),(.53,.42,.055),'AD7C4F')
    wire([(.70*cos(i*pi/32),.06*sin(i*pi/32),.54+.75*sin(i*pi/32)) for i in range(33)],.055,'AA7749')
def pear():
    ball((0,0,-.07),(.34,.33,.35),'C4B650');ball((0,0,.15),(.23,.21,.28),'C4B650')
    rod((0,0,.37),(.06,0,.54),.028,'816442')
    ball((.13,0,.43),(.12,.047,.026),'739847',(0,-.27,0))
def pot():
    cyl((0,0,.12),(.36,.36,.26),'BE7654')
    cyl((0,0,.38),(.4,.4,.065),'D59063');cyl((0,0,.445),(.34,.34,.012),'806045')
    rod((0,0,.44),(0,0,.89),.026,'69914B')
    for i in range(4):ball(((-1)**i*.12,0,.55+.09*i),(.18,.068,.045),'80A356',(0,(-1)**i*.48,0))
def gardener():
    # Face, freckles, ears, curls and an embroidered denim bib.
    for x in [-.235,.235]:
        ball((x,-.07,.18),(.20,.29,.135),'855D41')
        ball((x,0,.46),(.17,.175,.31),'456F66')
    ball((0,0,.91),(.39,.26,.39),'E9BD6F')
    ball((0,-.09,.79),(.35,.22,.27),'507F75')
    box((0,-.23,1.01),(.237,.052,.17),'53867D')
    for x in [-.19,.19]:
        box((x,-.219,1.19),(.046,.052,.17),'58877A',(0,.13*(1 if x>0 else -1),0))
        ball((x,-.283,1.10),(.034,.021,.033),'D6AB60')
    box((0,-.29,.995),(.11,.018,.071),'679186')
    for x in [-1,1]:
        ball((x*.405,0,1.05),(.15,.17,.21),'E7B96A',(0,x*.3,0))
        ball((x*.48,-.035,.92),(.123,.132,.18),'C78B62',(0,x*.25,0))
        ball((x*.49,-.056,.82),(.12,.133,.125),'DF9D70')
    ball((0,-.02,1.315),(.244,.204,.095),'B95E46')
    ball((.145,-.184,1.26),(.10,.055,.12),'BE6045',(0,-.5,0))
    skin='E3A47B'
    ball((0,0,1.64),(.39,.337,.385),skin)
    for x in [-1,1]:
        ball((x*.378,0,1.64),(.083,.069,.10),skin)
        ball((x*.186,-.285,1.60),(.087,.027,.046),'DB937D')
        ball((x*.147,-.31,1.70),(.046,.028,.058),'433C36')
        ball((x*.147-.012,-.332,1.718),(.014,.008,.015),'FFF1CE')
        wire([(x*.21,-.287,1.782),(x*.155,-.313,1.80),(x*.11,-.319,1.786)],.014,'6E4C36')
        for j in range(3):ball((x*(.176+.027*j),-.307+.009*j,1.61+.012*(j%2)),(.008,)*3,'B97955')
    ball((0,-.334,1.622),(.067,.061,.049),'DA9870')
    wire([(-.088,-.312,1.541),(-.043,-.331,1.521),(0,-.338,1.515),(.043,-.33,1.519),(.083,-.318,1.54)],.009,'955C49')
    for i in range(15):
        a=i*2*pi/15;zz=1.84-.055*sin(a)
        ball((.33*cos(a),.259*sin(a),zz),(.105,.096,.11),'704B35')
    ball((0,.018,1.928),(.51,.452,.064),'D7AC6E',(-.09,.06,0))
    ball((.01,.04,2.02),(.336,.304,.222),'E1BA7F')
    cyl((.01,.032,1.977),(.343,.311,.041),'71978B',(-.06,.04,0))
    for j in range(3):
        wire([(.46*cos(i*2*pi/64),.40*sin(i*2*pi/64),1.932+j*.006+.038*sin(i*2*pi/64)) for i in range(64)],.007,'BD945E',True)
exec((Path(__file__).parent/'refine_art.py').read_text())
light()
village()
orchard_detail()
render('town',(0,0,1.1),(9,-16,10.8),17.2,1440,960)
if 'town-only' in __import__('sys').argv: __import__('sys').exit(0)
clear()
tree(0,0,1,True,z=0)
render('tree',(0,0,1.55),(1,-7,2.0),3.65,520,580)
clear()
gardener()
render('ada',(0,0,1.15),(1.3,-7,2.2),2.55,470,640)
clear()
for name,func,focus,size in [('apple',apple,(0,0,.05),1.12),('pear',pear,(0,0,.09),1.12),('basket',basket,(0,0,.58),1.68),('seedling',pot,(0,0,.36),1.45)]:
    func();render(name,focus,(1.9,-6,2.9),size,280,280);clear()

