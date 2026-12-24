// Painted in whole pixels. Cache the sky and two seamless layers of clouds
// so the moving landscape is just three image draws and a few glints.
const skies = {
  dune: ['#292555','#804079','#f47970','#ffbc71','#ffe995','#ffeeb2','#ff9972','#ba525f','#6e375e','#331e49'],
  keep: ['#070e33','#272965','#6351a2','#bd6db4','#ffb486','#fff0be','#f4a5bc','#8d60a4','#493c80','#211d4c'],
  sunskipper: ['#19528b','#228aba','#65d5db','#ffeba7','#ffb976','#fffaca','#ffdc9f','#fb9872','#b55a78','#542f62'],
  'meteor-mail':['#080e32','#12357a','#2365a2','#6be4cd','#fff7b1','#affffa','#58ceff','#4270b8','#27387e','#121945'],
  rooftops: ['#342359','#774683','#cf678b','#ffac79','#ffdc96','#fff1b3','#ffc08a','#b9587c','#86446a','#331e48'],
  tower: ['#0d1231','#25275d','#4c5086','#9398d5','#fed7ad','#fff1cd','#f7b9bd','#75649b','#344576','#141934'],
  vault: ['#1a0c32','#662270','#bf338d','#ff6276','#ffd074','#ffe69b','#fc85cf','#a348ad','#5c287f','#230e41'],
  coda: ['#05172c','#0d3952','#176273','#4ca699','#ccf4b8','#e0ffcf','#80d8c6','#4b98a2','#255377','#10283f']
};
const ink='#251831';
const {sin,cos,round,sqrt,PI}=Math;
const loop=(n,d)=>(n%d+d)%d;
const hash=i=>loop(sin(i*72.17+5)*4583.1,1);

function surface(w,h) {
  const layer=document.createElement('canvas');
  layer.width=w;layer.height=h;
  return layer.getContext('2d');
}
function disc(g,x,y,r,color) {
  g.fillStyle=color;
  for(let j=-r;j<=r;j++){
    const dx=round(sqrt(r*r-j*j));
    g.fillRect(x-dx,y+j,dx*2+1,1);
  }
}
function clouds(w,h,p,near) {
  const g=surface(w,h);
  const tone=near ? [p[7],p[8],p[9]] : [p[5],p[6],p[7]];
  const width=Math.max(13,round(h*.16));
  const spans=Math.ceil(w/width);
  const ridges=[];
  for(let i=0;i<spans;i++) {
    const seed=i+(near?83:3);
    ridges.push([i*w/spans,h*(near?.97:.81)+hash(seed)*h*.12,width*(.56+hash(seed+20)*.69)]);
  }
  for(let x=0;x<w;x++){
    let rim=h;
    for(const [cx,cy,r] of ridges) {
      const dx=Math.min(Math.abs(x-cx),w-Math.abs(x-cx));
      if (dx<r) rim=Math.min(rim,cy-.81*sqrt(r*r-dx*dx));
    }
    const top=round(rim+sin(x*.31)*1.5+sin(x*.69)*.65);
    const lower=top+round(4+sin(x*.19)*2+sin(x*.08)*2);
    g.fillStyle=tone[0];g.fillRect(x,top,1,h);
    g.fillStyle=tone[1];g.fillRect(x,top+1+(sin(x*.17)>0?1:0),1,h);
    g.fillStyle=tone[2];g.fillRect(x,lower+4,1,h);
    if(hash(x+30)>.83) g.fillRect(x,lower+2,2,1);
  }
  for(let i=0;i<28;i++){
    g.fillStyle=tone[0];g.globalAlpha=.53;
    g.fillRect(round(hash(i+501)*w),round(h*((near?.87:.59)+hash(i+299)*.19)),round(2+hash(220+i)*11),1);
  }
  return g.canvas;
}

export function landscape(w,h,id) {
  const p=skies[id] || skies.coda;
  const sky=surface(w,h);
  const gradient=sky.createLinearGradient(0,0,0,h*.83);
  p.slice(0,5).forEach((color,i)=>gradient.addColorStop(i/4,color));
  sky.fillStyle=gradient;sky.fillRect(0,0,w,h);
  const x=round(w*.76),y=round(h*.44),r=round(Math.min(h*.20,w*.112));
  const glow=sky.createRadialGradient(x,y,0,x,y,r*2.36);
  glow.addColorStop(0,p[5]+'bd');glow.addColorStop(1,p[5]+'00');
  sky.fillStyle=glow;sky.fillRect(0,0,w,h);
  for(let i=0;i<w*h/135;i++) {
    sky.fillStyle=p[5];sky.globalAlpha=.09+hash(i+88)*.74;
    sky.fillRect(round(hash(i+50)*w),round(hash(i+80)*h*.64),1,1);
  }
  sky.globalAlpha=1;
  disc(sky,x,y,r,p[5]);
  if(id==='dune'||id==='vault'||id==='sunskipper'||id==='rooftops'){
    for(let j=1;j<r;j+=4) {
      const a=round(sqrt(r*r-j*j));
      sky.fillStyle=p[3];sky.fillRect(x-a,y+j,a*2+1,1+Math.floor(j/r*2));
    }
  } else {
    for(const [dx,dy,size] of [[-.46,.28,.19],[-.18,.55,.08],[.48,-.36,.13],[.33,-.6,.06]]) {
      disc(sky,x+round(r*dx),y+round(r*dy),round(r*size),p[6]+'77');
    }
  }
  for(let i=0;i<32;i++){
    sky.globalAlpha=.12+hash(402+i)*.28;sky.fillStyle=p[5];
    const a=round(hash(i+600)*w),b=round(h*(.29+.4*hash(i+76)));
    sky.fillRect(a,b,round(5+hash(i+86)*23),1);
    if(i%3===2) sky.fillRect(a+7,b-1,7,1);
  }
  sky.globalAlpha=1;
  // Distant peaks in three planes, separated by haze.
  for(let layer=0;layer<3;layer++){
    sky.fillStyle=p[7+layer];sky.globalAlpha=.46+.16*layer;
    for(let i=0;i<w;i++){
      const f=i/h+layer*3;
      const m=Math.abs(sin(f*6.7))*.11+Math.abs(sin(f*17))*.044+sin(f*43)*.019+hash(i)*.012;
      sky.fillRect(i,round(h*(.54+layer*.073+m)),1,h);
    }
  }
  return {sky:sky.canvas, far:clouds(w,h,p,false), near:clouds(w,h,p,true), light:p[5]};
}

// A small courier in flight goggles. Row lengths may omit trailing air.
const fur = {
  x:ink, o:'#ed842e', s:'#c24929', a:'#ffb548', y:'#ffdc75', w:'#fff2ce',
  p:'#ff8c77', b:'#452549', t:'#147489', c:'#65e7e2', h:'#dcffff',
  r:'#db3034', f:'#ff6241', d:'#801f3b', m:'#854556', k:'#373659', g:'#8292ad'
};
const pilot=[
  '   xxx             xxx',
  '   xyox           xyox',
  '   xysoxxxxxxxxxxxaosx',
  '   xypoyyaaossaayyoopx',
  '   xaooyyaaoooaayaaoox',
  '  xoaoyyyaaaaaaaayaaoox',
  '  xaooyaaaxxxxxaaaxxxxx',
  '  xaxxxxxxkthccxxkthccxx',
  '  xxkkbbxkthcttxkthcttxx',
  '  xxxxxxxkcccttxkcccttxx',
  '  xoooooxkcttttxkcttttxx',
  '  xaaaaooxktttxwaxktttx',
  '  xsoaaaooxxxxwwwwxxxx',
  '   xsoppaawwwwwxxwwwwx',
  '   xsooooawwwwwwwwwwwx',
  '    xsoooowwwwwwwwwwx',
  '     xxxxxxxxxxxxxxx',
  '    xdrrrrrfffffffrrx',
  '    xrrrddrrrrrrrddx',
  '    xxxxxxxxxxxxxxx',
  '    xoooooxwwwxooowx',
  '    xoaaaxwyywxyaayx'
];
const hull=[
  '   xxxxxx                                         xxxxxxx',
  '   xfffrxx                         xxxxxxx       xgwwwwggx',
  '   xfyyrdxx                       xxwwwyyxxxxxxxxxgwwwwggxx',
  '   xfffrddxx               xxxxxxxwwwwwwwwwywwwwwwwwwwwwggx',
  '   xwwwrrrrxxxxxxxxxxxxxxxxfffffffwwwwwwwwwyfffffffffffwggxx',
  '   xwwwfffffrrrrfffffffffyfffffyffffffffffyfffffrffffffwggkx',
  'xxxxxrrrwwwffffffffffffyyfffffyfffffffffyyffffffrrffrrrwggkx',
  'xffffffwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwggkx',
  ' xxxxxxrrrfffffrffffyffffffffffffffffffffffffffffrrffrrrwggkx',
  '       xxxxxxxxxrrryffffrrrrrrrrrrrrrrrrrrrrrrrrrrrddrrgkkx',
  '                xxxxxxxxxrrrxxxxxxxxxxxxxxxxxxrrrddddrrgkkx',
  '                         xxxxfffyyyyyyyyyyrrrfxdddddddgkkx',
  '                           xffyyyyyyyyyyrrrfffxddddddgkkx',
  '                         xfffwwwwwwwwrrrffffxxddddddkkxx',
  '                        xrrrffffffffffffrrxxddddddxxxx',
  '                        xddddddddddddddxxxxxxxxxxx',
  '                         xxxxxxxxxxxxx'
];
function sprite(rows) {
  const g=surface(Math.max(...rows.map(r=>r.length)),rows.length);
  rows.forEach((line,y)=>[...line].forEach((c,x)=>{
    if(fur[c]){g.fillStyle=fur[c];g.fillRect(x,y,1,1)}
  }));
  return g.canvas;
}
const cat=sprite(pilot),plane=sprite(hull);
function pilotAndPlane(g,t,bass,mid) {
  g.translate(-32,-19);
  // Scarf and propeller move independently of the fuselage.
  for(let i=0;i<21;i++){
    const y=19+round((1+i/10)*sin(i*.43-t*9));
    g.fillStyle=fur.d;g.fillRect(32-i,y,1,4);
    g.fillStyle=fur.f;g.fillRect(32-i,y,1,2);
    if(i<18){g.fillStyle=fur.r;g.fillRect(32-i,y+1,1,2)}
  }
  g.drawImage(cat,25,2-round(bass));
  g.drawImage(plane,0,19);
  g.fillStyle=ink;g.fillRect(57,25,6,3);
  const blade=round(11*cos(t*40+.44));
  for(const side of [-1,1]){
    g.fillStyle='#ffefc98a';g.fillRect(61,15,1,23);
    g.fillStyle=ink;g.fillRect(60,26,3,side*blade);
    g.fillStyle=fur.g;g.fillRect(61,26,1,side*blade);
    g.fillStyle=fur.y;g.fillRect(60,26+side*blade,3,side*2);
  }
  g.fillStyle=ink;g.fillRect(60,24,5,5);
  g.fillStyle=fur.y;g.fillRect(61,25,3,3);
  g.fillStyle=fur.w;g.fillRect(62,25,1,1);
  // Undercarriage.
  for(const x of [39,48]){
    g.fillStyle=ink;g.fillRect(x,34,2,3);
    disc(g,x+1,37,2,ink);g.fillStyle=fur.g;g.fillRect(x,36,2,2);
  }
  if(mid>.56) {g.fillStyle=fur.h;g.fillRect(38,9,3,1);g.fillRect(39,8,1,3)}
}

export function flight(g,view,t,bass,mid,high,wave,spin) {
  const {width:w,height:h}=g.canvas;
  g.drawImage(view.sky,0,0);
  for(let i=0;i<20;i++) {
    const x=round(loop(hash(i+96)*w-t*1.5,w)),y=round(hash(i+20)*h*.54);
    const shine=sin(t*2.4+i*21)+high;
    if(shine<.3) continue;
    g.fillStyle=view.light;
    g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3);
    if(shine>1.24)g.fillRect(x,y-2,1,5);
  }
  for(const [layer,speed] of [[view.far,5],[view.near,16]]){
    const offset=round(t*speed)%w;
    g.drawImage(layer,-offset,0);g.drawImage(layer,w-offset,0);
  }
  const size=Math.min(h/123,w/178);
  const x=round(w*(.443+.025*sin(t*1.15)));
  const y=round(h*(.485+.045*sin(t*2.3)-bass*.023));
  const tail=x-26*size;
  const colors=['#ff585f','#ffad50','#ffe980','#70ffcb','#45bdfb','#a678ed'];
  const band=Math.max(1,round(size*1.55));
  for(let dx=0;dx<=tail;dx++){
    const f=dx/tail;
    const v=wave[round(400*f)]/128-1;
    const y0=round(y+size*7+(v*20+sin(t*5-dx*.08)*4)*size*f*(.6+mid));
    const k=round(tail-dx);
    g.globalAlpha=.91-.42*f;
    for(let j=0;j<colors.length;j++){
      g.fillStyle=colors[j];
      g.fillRect(k,y0+band*(j-3),1,band);
    }
    if ((dx+round(t*37))%13===0){
      g.fillStyle='#fff9d3';g.fillRect(k,y0+round(sin(dx)*h*.14),3,1);
    }
  }
  g.globalAlpha=1;
  g.save();
  g.translate(x,y);
  g.rotate(-.04+sin(t*2.3)*.046+spin*2*PI);
  g.scale(size,size);
  pilotAndPlane(g,t,bass,mid);
  g.restore();
  // High notes appear as little retro eighth notes behind the pilot.
  for(let i=0;i<3;i++){
    const age=loop(t*.54+i/3,1);
    const ax=round(x-size*(16+age*37)),ay=round(y-size*(10+age*25+sin(8*age)*3));
    g.fillStyle=view.light;g.globalAlpha=sin(age*PI)*(.73+high*.27);
    g.fillRect(ax,ay,3,2);g.fillRect(ax+2,ay-5,1,6);g.fillRect(ax+3,ay-4,2,2);
  }
  g.globalAlpha=1;
}
