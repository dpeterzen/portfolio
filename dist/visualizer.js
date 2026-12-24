import {landscape,flight} from './flight.js?v=2';

const palettes = {
  dune: ['#110e2c','#772559','#ff606e','#ffab4e','#fff6af'],
  keep: ['#090e32','#2d1c72','#8366fe','#46b9ff','#bcf8ff'],
  sunskipper:['#131941','#166080','#11c4c9','#ffc05c','#feffd0'],
  'meteor-mail':['#081131','#243877','#4374ed','#21eaca','#edfbff'],
  rooftops:['#1c1034','#613d82','#cf678b','#ffac79','#fff1b3'],
  tower:['#100f2c','#344576','#7864b1','#8db8ff','#ffeabc'],
  coda: ['#071528','#0c3947','#09b89a','#77d8fa','#d3ffe0'],
  vault:['#130a25','#451354','#fa3e9a','#d389ff','#ffd7a8']
};
const modes=['Sky Cat','Jelly Jam','Star Bloom'];
const {PI,round,sin,cos}=Math;
const tau=2*PI;

// A pixel aquarium. The cap contracts on bass hits while the waveform
// independently curls each strand. Draw a few companions at different depths.
function jelly(g,p,t,bass,mid,high,wave) {
  const {width:w,height:h}=g.canvas;
  const s=Math.min(h,w*.8);
  const cx=w/2, cy=h*.37;
  const haze=g.createRadialGradient(cx,cy,0,cx,cy,s*.75);
  haze.addColorStop(0,p[2]+'9a');haze.addColorStop(.42,p[1]);haze.addColorStop(1,p[0]);
  g.fillStyle=haze;g.fillRect(0,0,w,h);
  for(let i=1;i<100;i++){
    const x=round((i*.618%1)*w+4*sin(i+t*.7));
    const y=h-((i*151+t*(3+i%8))%h)|0;
    g.fillStyle=p[i%2+3];g.globalAlpha=.16+high*.3+.14*sin(i+t);
    g.fillRect(x,y,1,1);
    if(i%7===0) {g.fillRect(x+1,y+1,1,1);g.fillRect(x,y+2,1,1);g.fillRect(x-1,y+1,1,1)}
  }
  function float(x,y,r,offset,face) {
    const pulse=t*2.5+offset;
    const radius=round(r*(.98+sin(pulse)*.055+bass*.12));
    const cap=round(r*(.87-sin(pulse)*.06-bass*.09));
    // Scalloped tentacles with a wake of luminous dots.
    for(let i=-4;i<=4;i++){
      const length=round(r*(1.46+sin(i*4)*.47+mid*.3));
      for(let k=0;k<length;k++){
        const f=k/length;
        const sample=wave[round(260*f)+i*24+100]/128-1;
        const bend=sin(k*.22-pulse+i*.77)*(.14+f*.1)+sin(t*2+i)*.12+sample*.26;
        const dx=radius*(i*.19*(1-f*.34)+bend*f);
        g.fillStyle=p[k%10===0?4:i%2?2:3];
        g.globalAlpha=(1-f*.82)*.85;
        g.fillRect(round(x+dx),y+k,1+(radius>18 && i%2===0?1:0),1);
      }
    }
    for(let k=0;k<=cap;k++) {
      const dy=k/cap;
      const half=round(radius*Math.sqrt(1-(1-dy)**2));
      g.globalAlpha=.94;g.fillStyle=p[dy<.12?4:dy<.32?3:dy<.72?2:1];
      g.fillRect(x-half,y-cap+k,1+half*2,1);
      g.fillStyle=p[4];g.fillRect(x-half,y-cap+k,2,1);
      g.fillStyle=p[3];g.fillRect(x+half-1,y-cap+k,2,1);
      g.globalAlpha=.33;
      g.fillRect(x-round(.72*half),y-cap+k,round(radius*.19),1);
    }
    g.globalAlpha=1;
    for(let k=-radius;k<=radius;k++){
      const crest=round(1.5*cos(5*PI*k/radius+pulse));
      g.fillStyle=p[3];g.fillRect(x+k,y-2+crest,1,3);
      g.fillStyle=p[4];g.fillRect(x+k,y-2+crest,1,1);
    }
    if(face){
      const eye=round(y-cap*.43), gap=round(radius*.33);
      for(const side of [-1,1]){
        g.fillStyle='#100f2b';g.fillRect(x+gap*side-2,eye-2,4,sin(t*2.1)>.98?1:6);
        g.fillStyle='#fffaea';g.fillRect(x+gap*side-1,eye-2,1,1);
        g.fillStyle='#ff9fae';g.fillRect(x+(gap+4)*side-2,eye+3,4,1);
      }
      g.fillStyle='#130e34';g.fillRect(x-2,eye+2,5,1);g.fillRect(x-3,eye+1,1,1);g.fillRect(x+3,eye+1,1,1);
    }
  }
  for(let i=0;i<4;i++) {
    const side=i%2?1:-1;
    float(round(cx+side*w*(.28+i*.04+.033*sin(t+i))),round(h*(.52+.15*cos(t+i*4))),s*(.1-.012*i),i+1,false);
  }
  float(round(cx+sin(t*.8)*s*.07),round(h*(.46+.05*cos(t*2.5)-bass*.02)),s*.2,0,true);
}

// Nested starlight petals woven from the live waveform and spectrum.
function bloom(g,p,t,bass,mid,high,wave,band) {
  const {width:w,height:h}=g.canvas;
  const r=Math.min(w,h)*.36, cx=w/2, cy=h/2;
  const haze=g.createRadialGradient(cx,cy,0,cx,cy,r*1.6);
  haze.addColorStop(0,p[2]);haze.addColorStop(.37,p[1]);haze.addColorStop(1,p[0]);
  g.fillStyle=haze;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='lighter';
  for(let i=0;i<150;i++){
    const a=i*2.4+t*.08, d=(i*.618+t*.052)%1;
    const x=round(cx+cos(a)*w*d*.95),y=round(cy+sin(a)*h*d*.82);
    g.fillStyle=p[3];g.globalAlpha=(.2+high*.65)*(1-d*.66);
    g.fillRect(x,y,i%10===0?3:1,1);if(i%10===0)g.fillRect(x+1,y-1,1,3);
  }
  for(let i=0;i<64;i++){
    const a=i*tau/64+t*.1;
    const bin=Math.floor(1.34**(i%16));
    const strength=band(bin,bin+4);
    const reach=1+round(r*(.07+strength*.38));
    g.fillStyle=p[2+i%2];g.globalAlpha=.58;
    for(let j=0;j<reach;j+=3) {
      const arm=r*(.92+bass*.12)+j;
      g.fillRect(round(cx+cos(a)*arm),round(cy+sin(a)*arm),2,2);
    }
  }
  const count=round(r*7);
  for(let ring=0;ring<21;ring++){
    const f=ring/20;
    g.globalAlpha=ring%5===0?.75:.21;g.fillStyle=p[ring<7?4:ring<14?3:2];
    for(let i=0;i<count;i++) {
      const a=i*tau/count;
      const sample=wave[Math.floor(i/count*512)]/128-1;
      const petal=sin(6*a+t*.88+f*4);
      const radius=r*(.14+f*.51+bass*.12+(.13+mid*.11)*petal+sample*.2);
      const angle=a+sin(f*3+t*.64)*.51;
      g.fillRect(round(cx+cos(angle)*radius),round(cy+sin(angle)*radius),1,1);
    }
  }
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
}

export function createVisualizer(canvas,button) {
  const g=canvas.getContext('2d',{alpha:false});
  const root=document.documentElement;
  const bins=new Uint8Array(512),wave=new Uint8Array(1024);
  let frame,previous=0,t=0,playing=false,analyser,track='dune',mode=0;
  let low=0,mid=0,high=0,view,mini=false,rollStart=-10;
  const band=(from,to)=>{
    let peak=0;
    for(let i=from;i<to;i++)peak=Math.max(peak,bins[i]);
    return peak/255;
  };
  function draw() {
    const palette=palettes[track] || palettes.coda;
    if(mini) {
      g.fillStyle='#131222';g.fillRect(0,0,32,13);
      for (let bar=0;bar<11;bar++) {
        const level=band(1+bar*2,3+bar*2);
        for(let dot=0;dot<=level*6;dot++){
          g.fillStyle=palette[dot>4?4:dot>1?3:2];g.fillRect(bar*3,12-2*dot,2,1);
        }
      }
    } else if(mode===0) {
      const u=Math.min(1,(t-rollStart)/.88);
      flight(g,view,t,low,mid,high,wave,u*u*(3-2*u));
    } else if(mode===1) jelly(g,palette,t,low,mid,high,wave);
    else bloom(g,palette,t,low,mid,high,wave,band);
  }
  function tick(now) {
    frame=requestAnimationFrame(tick);
    if(now-previous<33)return;
    analyser.getByteFrequencyData(bins);
    analyser.getByteTimeDomainData(wave);
    low+=(band(1,5)**3-low)*.52;
    mid+=(band(5,28)**2-mid)*.4;
    high+=(band(28,160)**2-high)*.55;
    t+=Math.min(65,now-previous)*.001;
    previous=now;
    draw();
  }
  function refresh() {
    cancelAnimationFrame(frame);
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||document.hidden)return;
    mini=canvas.closest('.music-window').classList.contains('mini-player');
    const scale=Math.min(.75,430/w,250/h,Math.max(260/w,132/h));
    canvas.width=mini?32:Math.round(w*scale);
    canvas.height=mini?13:Math.round(h*scale);
    g.imageSmoothingEnabled=false;
    if(!mini && mode===0)view=landscape(canvas.width,canvas.height,track);
    wave.fill(128);bins.fill(0);
    low=mid=high=0;rollStart=-10;
    const moving=playing && analyser && root.dataset.motion==='on';
    if(root.dataset.motion!=='on')t=0;
    const stunt=moving && !mini && mode===0;
    canvas.tabIndex=stunt?0:-1;
    canvas.style.cursor=stunt?'pointer':'';
    if(stunt){
      canvas.removeAttribute('aria-hidden');canvas.setAttribute('role','button');
      canvas.setAttribute('aria-label','Make Sky Cat do a barrel roll');
    }else{
      canvas.setAttribute('aria-hidden','true');canvas.removeAttribute('role');canvas.removeAttribute('aria-label');
    }
    draw();
    if(moving)frame=requestAnimationFrame(tick);
  }
  function nextMode(){
    button.textContent=modes[mode];
    button.title='Switch to '+modes[(mode+1)%modes.length];
    button.setAttribute('aria-label',modes[mode]+' visualizer. '+button.title);
  }
  nextMode();
  button.onclick=()=>{mode=(mode+1)%modes.length;nextMode();refresh()};
  canvas.onclick=()=>{if(canvas.tabIndex===0 && t-rollStart>=.88)rollStart=t};
  canvas.onkeydown=event=>{
    if(event.key==='Enter'||event.key===' '){event.preventDefault();canvas.click()}
  };
  new ResizeObserver(refresh).observe(canvas);
  new MutationObserver(refresh).observe(root,{attributeFilter:['data-motion']});
  document.addEventListener('visibilitychange',refresh);
  return {sync(play,source,id) {
    if(playing===play && source===analyser && track===id)return;
    if(track!==id)t=0;
    playing=play;analyser=source;track=id;
    refresh();
  }};
}
