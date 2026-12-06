"""Extra orchard details, shared by preview and release renders."""
def orchard_detail():
    colors=['6F9145','8DA74D','A0B956','ABC365','819C45']
    for x,y,s in [(-4.8,-.4,1.07),(-3.2,.1,.87),(-5.6,1.4,.86),(-4,2.6,.91),(-1.8,3.94,.94),(.3,4.45,.79),(2.3,-2.95,.75)]:
        for i in range(135):
            a=random.random()*2*pi;v=random.uniform(-.45,1);u=math.sqrt(1-v*v)
            dx,dy,h,rad=random.choice([(-.5,.08,1.87,.83),(.51,.15,2.15,.87),(0,.42,2.59,.85),(.08,-.38,2.2,.83),(-.36,-.19,2.6,.72)])
            ball((x+s*(dx+rad*u*cos(a)),y+s*(dy+.84*rad*u*sin(a)),.42+s*(h+rad*v)),(.145*s,.068*s,.052*s),random.choice(colors),(.3*sin(a),-.48*v,a))
        for i in range(13):
            a=random.uniform(pi,2*pi)
            ball((x+1.01*s*cos(a),y+.94*s*sin(a),.42+s*(1.89+random.random()*.65)),(.115*s,.108*s,.12*s),'CB5038')
    for i in range(145):
        a=random.random()*2*pi;rr=random.uniform(.82,.93);x=7.15*cos(a)*rr;y=5.1*sin(a)*rr
        if 3.6<x and y<0:continue
        s=random.uniform(.09,.23)
        for k in range(3):ball((x+.06*k,y,.46+s*.37),(s,s*.63,s*.77),random.choice(['7E9B49','8CA653','91A958']))
        if i%3==0:flower(x,y,.45,s*5)
    for i in range(7):
        x=-.7+i*.27;y=-3.5+.22*sin(i)
        rod((x,y,.44),(x,y,1.1+.1*sin(i)),.027,'799455')
        for j in range(8):
            a=j*pi/4
            ball((x+.09*cos(a),y-.015,1.1+.1*sin(i)+.09*sin(a)),(.065,.035,.056),'EDB351')
        ball((x,y-.037,1.1+.1*sin(i)),(.064,.032,.064),'985E37')
    # Fruit stand with striped canvas and a crate of picked fruit.
    x,y=1.80,-1.34
    for dx in [-.57,.57]:
        for dy in [-.28,.28]:rod((x+dx,y+dy,.42),(x+dx,y+dy,1.57),.035,'967646')
    box((x,y,.85),(.64,.35,.095),'A47E52')
    for j in range(7):
        box((x+(j-3)*.19,y,1.60),(.098,.43,.043),'F2D69B' if j%2 else 'BB714F',(.12,0,0))
    for j in range(8):ball((x+(j%4-1.5)*.18,y+(j//4-.5)*.19,1.02),(.093,)*3,'CE6443')
    # Low stone retaining wall around herb terrace.
    for i in range(12):
        xx=-5.75+i*.27;yy=-2.14+.07*sin(i*.35)
        rock((xx,yy,.52),(.18,.13,.13),'B6AB8B',(0,.12,i))

