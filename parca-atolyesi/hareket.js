// Yer işaretleri 210 birimlik çizim alanında tanımlı.
// Gözler (x,y,r), ağız (x,y,yarı genişlik,eğim,tür), boyun ve hareketli parçaların eklemleri.
const rigs = {
  1: [[54,71,7,100,79,7],[74,97,9,9],[81,110,'M0 0H135L146 81Q150 118 70 117L0 103Z'],[117,175,8,'M112 118L143 63H210V210H106Q166 168 112 118']],
  2: [[83,59,7,136,54,7],[114,75,10,-5],[103,101,'M0 0H210V83Q108 135 0 80Z']],
  3: [[51,101,6,95,110,6],[68,123,8,10],[77,141,'M0 0H210V53L121 99Q148 170 0 141Z'],[52,71,8,'M0 0H104L87 67L19 79Z']],
  5: [[103,53,7,148,41,7],[135,78,13,-14,'tongue'],[124,91,'M21 0H210V94Q123 121 19 94Z'],[56,181,10,'M0 90H49L69 138L42 148L50 210H0Z']],
  6: [[83,59,7,133,66,7],[105,86,10,8],[104,107,'M0 0H210V88Q115 143 0 92Z']],
  7: [[149,76,8,188,66,5],[175,91,6,-10],[143,110,'M96 0H210V111L175 99L151 120L102 104Z'],[60,166,7,'M0 0H100L110 107Q52 137 70 207H0Z']],
  8: [[85,64,12,146,59,12],[120,72,11,77,'bill'],[106,94,'M0 0H210V83L155 105L116 98L67 105L0 82Z'],[48,109,13,'M0 95L44 103Q58 166 9 202H0Z']],
  9: [[25,96,5,69,104,7],[40,126,8,8],[75,133,'M0 53Q92 40 106 114L83 152L0 148Z']],
  10:[[98,82,7,146,73,7],[128,105,13,-9],[115,124,'M0 0H210V131L111 168L0 128Z']],
  11:[[109,71,7,157,58,5],[135,102,10,33,'tongue'],[110,111,'M0 0H210V125L163 127L84 111L0 117Z'],[76,76,8,'M0 0H98L80 101Q42 173 0 90Z']],
  12:[[36,55,5,70,73,7],[38,106,9,-13],[78,99,'M0 0H140L102 86Q91 129 0 115Z']],
  13:[[113,55,6,141,43,5],[145,74,7,-9],[110,75,'M0 0H210V97L136 85L80 74L0 75Z']],
  14:[[107,52,7,150,39,5],[150,108,15,-6,'tongue'],[118,123,'M50 0H210V160L97 140Q44 108 50 0Z']],
  15:[[51,52,7,96,64,7],[66,85,10,9],[74,98,'M0 0H150L149 70L116 103L0 108Z'],[158,149,8,'M152 0H210V170L173 154L146 91Z']],
  16:[[118,64,6,150,51,5],[164,90,20,-8,'tongue'],[103,103,'M84 0H210V133L109 118L87 100Z']],
  17:[[73,63,6,117,73,7],[90,98,14,8],[92,105,'M0 0H210V113L128 107L91 122L0 98Z'],[130,185,9,'M131 118L177 108H210V210H141L140 170Z']],
  18:[[74,85,6],[47,116,10,-22],[95,111,'M0 0H120Q152 142 0 134Z']],
  19:[[156,57,6,194,40,4],null,[143,83,'M115 0H210V90L151 99L130 68Z'],[123,104,16,'M103 99L136 102Q128 196 55 196L68 150Z']],
  20:[[81,85,8,132,85,8],null,null,[54,106,12,'M0 0H83L86 54L42 104L0 101Z'],[155,103,-12,'M126 0H210V111L161 106L128 44Z']],
  21:[[16,92,5,74,96,6],[42,113,11,5,'tongue'],null,[162,103,9,'M114 0H210V120L149 107L153 80Z']],
  22:[[91,79,7,136,65,7],null,null,[59,99,14,'M0 59L39 57L71 108L0 150Z'],[175,101,-14,'M148 42H210V145L148 106Z']],
  23:[[18,88,5,61,93,7],[34,111,8,3,'tongue'],null,[166,102,13,'M167 72L210 62V162L165 142Z']],
  24:[[37,41,5,78,55,6],[47,72,9,15,'tongue'],[64,82,'M0 0H113L112 85L0 107Z'],[148,137,9,'M135 39H210V114L141 154L125 98Z']],
  25:[[150,42,7],[177,63,11,22,'tongue'],null,[45,147,11,'M0 162L45 143L100 175L98 210H0Z']],
  26:[[122,48,6],null,[97,70,'M26 0H210V84L100 76L43 95Z'],[75,114,14,'M0 70L64 92L64 133L0 171Z']],
  27:[[85,52,6,135,55,6],null,null,[60,89,11,'M0 77L68 97L59 210H0Z'],[155,95,-11,'M149 93L210 76V210H156Z']],
  28:[[70,33,7],[52,51,19,145,'bill'],[77,69,'M0 0H147L115 69L0 82Z'],[82,82,-12,'M72 77Q119 53 146 92L196 162Q94 160 72 77Z']],
  29:[[116,76,5],[121,77,10,0,'bill'],[112,98,'M94 83Q100 49 158 70L143 89L123 94L123 105L102 105Z']],
  30:[[96,42,6,137,30,5],[113,46,11,9,'bill'],[108,74,'M0 0H210L164 75L46 85Z'],[69,93,13,'M0 80L66 84L39 167H0Z']],
  31:[[131,41,7],[149,52,17,-7,'bill'],[118,79,'M50 0H210V87L82 91Z']],
  32:[[118,45,7],[134,54,30,-8,'bill'],[94,68,'M17 0H210V73L110 64L34 82Z'],[79,91,9,'M0 68Q123 42 95 100L0 191Z']],
  33:[[86,46,7],[105,57,22,19,'bill'],[79,80,'M0 0H210V94L27 85Z']],
  34:[[144,22,5],[156,35,14,35,'bill'],[132,55,'M81 0H210V77L143 51L94 47Z']],
  35:[[161,30,5],[168,44,19,46,'bill'],[121,55,'M102 0H210V87L132 61L104 66Z']],
  36:[[50,35,5],[40,37,10,174,'bill'],[55,72,'M0 0H114L91 78L0 105Z'],[122,132,8,'M96 9H210V177L150 153L117 87Z']],
  37:[[81,31,14,163,30,14],[125,72,23,0],[110,101,'M0 0H210V90Q107 142 0 82Z']],
  38:[[44,58,5,87,68,7],[46,107,9,9],[87,99,'M0 0H154L128 67L89 121L0 124Z']],
  39:[[50,69,6,94,77,6],[65,97,8,12],[75,107,'M0 0H129L154 105L55 121L0 96Z']],
  40:[[155,62,7,188,54,4],[184,97,8,0],[135,88,'M90 0H210V116L123 91L89 72Z'],[61,117,9,'M0 71L68 94L53 158L0 188Z']],
  41:[[136,129,10,188,119,9],null,[137,151,'M95 63L210 28V188H116L97 137Z']],
  42:[[76,64,7,132,72,7],[101,97,9,3],[101,107,'M0 0H210V93Q101 139 0 94Z']],
  43:[[164,63,9],null,[132,86,'M119 0H210V112L127 109Z']],
  44:[[95,68,4,117,67,4],null,null,[96,101,10,'M0 0L70 0L98 111L91 210H0Z'],[117,101,-10,'M210 0H139L116 111L122 210H210Z']],
  45:[[54,68,6,95,74,6],[72,93,8,5],[83,103,'M0 0H155L142 103L61 112L0 97Z'],[132,147,-6,'M147 75H210V210L88 210L91 151Z']]
};

const rad=Math.PI/180;
function pivot(ctx,x,y,angle){
    ctx.translate(x,y);
    ctx.rotate(angle*rad);
    ctx.translate(-x,-y);
}

// Eklem parçalarını bir kez ayır. Sabit gövde ile eklemin birleşiminde
// ince bir pay bırak, döndüğünde boyunda şeffaf çizgi oluşmasın.
function layer(source,path){
    const image=document.createElement('canvas');
    image.width=image.height=420;
    const paint=image.getContext('2d');
    paint.scale(2,2);
    if(path) paint.clip(new Path2D(path));
    paint.drawImage(source,0,0,210,210);
    return image;
}

function mouth(ctx,[x,y,r,angle,kind],amount){
    if(amount<.035) return;
    ctx.save();
    ctx.translate(x,y); ctx.rotate(angle*rad);
    ctx.scale(r,r*amount);
    if(kind==='bill'){
        ctx.fillStyle='#58241a';
        ctx.fill(new Path2D('M0 0L1.9 .13Q.82 .8 0 0'));
        ctx.fillStyle='#da7f27';
        ctx.fill(new Path2D('M0 .04Q.6 .37 1.87 .7Q.62 .98 0 .04'));
    }else if(kind==='tongue'){
        ctx.fillStyle='#d96156';
        ctx.fill(new Path2D('M-.67 .44Q0 -.04 .67 .44C.92 1.62 -.83 1.62 -.67 .44'));
        ctx.strokeStyle='#a33f39';ctx.lineWidth=.085;
        ctx.stroke(new Path2D('M0 .39v.4'));
    }else{
        ctx.fillStyle='#552721';
        ctx.fill(new Path2D('M-1 -.16Q0 .08 1 -.16C.86 1.6 -.86 1.6 -1 -.16'));
        ctx.fillStyle='#f68f7f';
        ctx.fill(new Path2D('M-.63 .72Q0 .37 .63 .72Q0 1.53 -.63 .72'));
    }
    ctx.restore();
}
function eyes(ctx,marks,blink){
    if(!blink) return;
    for(let i=0;i<marks.length;i+=3){
        const [x,y,r]=marks.slice(i,i+3);
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(r,r);
        ctx.globalAlpha=blink;
        ctx.lineWidth=.31;
        ctx.lineCap='round';
        ctx.strokeStyle='#35251d';
        ctx.stroke(new Path2D('M-1.08 .12Q0 .97 1.08 .12'));
        ctx.restore();
    }
}
export function animal(ctx,source,level){
    const [marks,lips,neck,...parts]=rigs[level];
    const body=layer(source);
    const cut=body.getContext('2d');
    cut.resetTransform();
    const head=neck && layer(source,neck[2]);
    const limbs=parts.map(([x,y,angle,path])=>({x,y,angle,image:layer(source,path)}));
    cut.globalCompositeOperation='destination-out';
    for(const image of [head,...limbs.map(p=>p.image)]) if(image) cut.drawImage(image,0,0);
    // Dönüş sırasında eklemin iki yanında kalan dar alanı aynı dokuyla kapat.
    cut.globalCompositeOperation='source-over';
    cut.scale(2,2);
    for(const path of [neck?.[2],...parts.map(p=>p[3])]){
        if(!path) continue;
        const seam=document.createElement('canvas');
        seam.width=seam.height=420;
        const brush=seam.getContext('2d');
        brush.scale(2,2);
        brush.lineWidth=16;
        brush.stroke(new Path2D(path));
        brush.globalCompositeOperation='source-in';
        brush.drawImage(source,0,0,210,210);
        cut.drawImage(seam,0,0,210,210);
    }
    // Göz kapaklarının rengini göz çevresindeki dokudan örnekle.
    const lids=document.createElement('canvas');
    lids.width=lids.height=420;
    const skin=lids.getContext('2d');
    const pixels=source.getContext('2d').getImageData(0,0,420,420).data;
    skin.scale(2,2);
    for(let i=0;i<marks.length;i+=3){
        const [x,y,r]=marks.slice(i,i+3);
        const g=skin.createLinearGradient(x-r,y-r,x+r,y+r);
        for(const j of [-1,1]){
            const index=4*(Math.round(2*(y-1.13*r))*420+Math.round(2*(x+j*r)));
            const skinColor=pixels[index+3]>128
                ? 'rgb('+Array.from(pixels.slice(index,index+3)).join(',')+')'
                : (level===20?'#dc3928':'#bc8856');
            g.addColorStop((j+1)/2,skinColor);
        }
        skin.fillStyle=g;
        skin.beginPath();skin.ellipse(x,y,r*1.18,r*1.23,0,0,Math.PI*2);skin.fill();
    }
    const pulse=(t,at)=>Math.max(0,1-Math.abs(t-at)/.13);
    return (t,jump,voice)=>{
        // Dalgalar ve yaprak hışırtısı ağız hareketini tetiklemez.
        if([19,22,26,27,41,43].includes(level)) voice=0;
        ctx.save();
        ctx.scale(2,2);
        ctx.clearRect(0,0,210,210);
        ctx.drawImage(body,0,0,210,210);
        for(const {x,y,angle,image} of limbs){
            ctx.save();
            const swing=Math.sin(t*(level===44?12:5.5))*(level===44?1:.55)+voice*.38;
            pivot(ctx,x,y,angle*swing);
            if(level===44){
                ctx.translate(x,0);ctx.scale(.86+.14*Math.cos(t*12),1);ctx.translate(-x,0);
            }
            ctx.drawImage(image,0,0,210,210);
            ctx.restore();
        }
        if(neck){
            const [x,y]=neck;
            const tilt=(Math.sin(2.7*t)*2.2+voice*3.3-jump*2)*(level%2?1:-1);
            pivot(ctx,x,y,tilt);
            ctx.translate(x,y);ctx.scale(1.025,1.025);ctx.translate(-x,-y);
            ctx.drawImage(head,0,0,210,210);
        }
        const blink=pulse(t,.49)+pulse(t,3.45+level%5*.15);
        if(blink){
            ctx.globalAlpha=Math.min(1,blink*1.55);
            ctx.drawImage(lids,0,0,210,210);
            ctx.globalAlpha=1;
            eyes(ctx,marks,blink);
        }
        if(lips) mouth(ctx,lips,voice);
        ctx.restore();
    };
}
