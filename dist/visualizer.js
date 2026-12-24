// Low-resolution light trails. Each world gets a different shape and palette.
const skies = {
  dune: ['#100c20','#401839','#fb6935','#ffb353','#ffdaa0'],
  keep: ['#070d21','#172760','#765bff','#44afff','#9deaff'],
  coda: ['#07151e','#103c46','#08a993','#68b9f6','#adfadc'],
  vault: ['#100a20','#3b1358','#9a46f9','#fc448a','#ffc58d']
};
const tau = Math.PI*2;

export function createVisualizer(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false});
  const root=document.documentElement;
  const bins=new Uint8Array(512), wave=new Uint8Array(1024);
  let frame, previous=0, phase=0, playing=false, analyser, world='dune';
  let sky, radius, cx, cy, low=0, melody=0, high=0;
  function background() {
    const w=canvas.width,h=canvas.height;
    cx=w/2; cy=h*.44;
    radius=Math.min(w*.22,h*.32);
    const colors=skies[world];
    sky=document.createElement('canvas');
    sky.width=w; sky.height=h;
    const paint=sky.getContext('2d');
    const glow=paint.createRadialGradient(cx,cy,0,cx,cy,radius*2.6);
    glow.addColorStop(0,colors[2]);
    glow.addColorStop(.19,colors[1]);
    glow.addColorStop(1,colors[0]);
    paint.fillStyle=glow;
    paint.fillRect(0,0,w,h);
    let seed=117;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    for (let i=0;i<w*h/140;i++) {
      const x=random()*w|0,y=random()*h|0;
      paint.fillStyle=colors[4];
      paint.globalAlpha=random()*.65+.12;
      paint.fillRect(x,y,1,1);
      if (!(i%31)) {
        paint.globalAlpha=.35;
        paint.fillRect(x-2,y,5,1);
        paint.fillRect(x,y-2,1,5);
      }
    }
  }
  function band(from,to) {
    let peak=0;
    for(let i=from;i<to;i++) peak=Math.max(peak,bins[i]);
    return peak/255;
  }
  function draw() {
    const colors=skies[world];
    if (canvas.width===32) {
      ctx.fillStyle='#0a0c1d';
      ctx.fillRect(0,0,32,13);
      for (let bar=0;bar<11;bar++) {
        const level=playing && root.dataset.motion==='on' ? band(1+bar*2,3+bar*2) : 0;
        for (let dot=0;dot<=level*6;dot++) {
          ctx.fillStyle=colors[dot>4?4:dot>1?3:2];
          ctx.fillRect(bar*3,12-2*dot,2,1);
        }
      }
      return;
    }
    ctx.drawImage(sky,0,0);
    const lobes=world==='dune'?3:world==='keep'?5:world==='vault'?6:2;
    const t=phase;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    // The bonus track has a pair of brick walls driven by the bass and hats.
    if (world==='vault') {
      for (let i=0;i<14;i++) {
        const hzBin=Math.floor(1.45**i);
        const strength=playing && root.dataset.motion==='on' ? band(hzBin,hzBin*2) : .3;
        const count=1+Math.floor(10*strength**2);
        const x=Math.round(cx*(.88-.019*i));
        for(let j=0;j<count;j++) {
          ctx.globalAlpha=.25+.55*j/count;
          ctx.fillStyle=colors[j===count-1?4:j>4?3:2];
          const y=Math.round(cy+(i-7)*radius*.066);
          const w=Math.max(1,Math.round(radius*.073));
          const dx=x-j*(w+1);
          ctx.fillRect(Math.floor(cx-dx-w),y,w,Math.max(1,Math.round(radius*.04)));
          ctx.fillRect(Math.floor(cx+dx),y,w,Math.max(1,Math.round(radius*.04)));
        }
      }
    }
    // Fold the waveform around the star, one ribbon for each orbit.
    for (let ring=0;ring<15;ring++) {
      const q=ring/14;
      ctx.fillStyle=colors[ring<6?2:ring<11?3:4];
      ctx.globalAlpha=ring%5===0 ? .6 : .2;
      const count=Math.max(192,Math.round(radius*6));
      for (let i=0;i<count;i++) {
        const angle=i/count*tau;
        const sample=wave[Math.floor(i/count*512)]/128-1;
        const flare=Math.sin(angle*lobes+t+q*2.6);
        const pulse=.56+.19*low+q*.35+(.18+melody*.1)*flare+.07*Math.sin(angle*7-t*2+q);
        const r=radius*(pulse+sample*.45);
        const a=angle+t*.13+q*.85;
        const x=cx+r*Math.cos(a)*(1.33+.23*Math.sin(t*.55+q*4));
        const y=cy+r*Math.sin(a)*(.8+.12*Math.cos(t*.7+q*3));
        ctx.fillRect(Math.round(x),Math.round(y),1,1);
      }
    }
    // Light from the upper register scatters into the surrounding starfield.
    for (let i=0;i<96;i++) {
      const distance=(i*.618+t*.065)%1;
      const a=i*2.4+.25*t+distance;
      const r=radius*(.17+2.5*distance)*(1+high*.35);
      ctx.globalAlpha=(1-distance)*.8;
      ctx.fillStyle=colors[3+i%2];
      ctx.fillRect(Math.round(cx+r*1.8*Math.cos(a)),Math.round(cy+r*.86*Math.sin(a)),i%7?1:2,1);
    }
    ctx.fillStyle=colors[4];ctx.globalAlpha=.85;
    for (let i=-2;i<3;i++) {
      const length=i===0 ? 8+melody*7 : 4-Math.abs(i);
      ctx.fillRect(Math.round(cx-length),Math.round(cy+i),Math.round(2*length+1),1);
      ctx.fillRect(Math.round(cx+i),Math.round(cy-length),1,Math.round(2*length+1));
    }
    ctx.restore();
  }
  function tick(now) {
    frame=requestAnimationFrame(tick);
    if (now-previous<40) return;
    analyser.getByteFrequencyData(bins);
    analyser.getByteTimeDomainData(wave);
    low+=(band(1,6)-low)*.28;
    melody+=(band(6,28)-melody)*.28;
    high+=(band(28,160)-high)*.28;
    phase+=Math.min(80,now-previous)*(.00035+.0007*melody+(world==='vault' ? .0017*low : 0));
    previous=now;
    draw();
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame=null;
    if (!canvas.clientWidth || document.hidden) return;
    const mini=canvas.clientWidth===64;
    const scale=mini ? .5 : Math.min(.58,480/canvas.clientWidth,320/canvas.clientHeight);
    canvas.width=Math.round(canvas.clientWidth*scale);
    canvas.height=Math.round(canvas.clientHeight*scale);
    if (!mini) background();
    if (root.dataset.motion!=='on') {
      wave.fill(128);
      low=melody=high=phase=0;
    }
    draw();
    if (playing && analyser && root.dataset.motion==='on') frame=requestAnimationFrame(tick);
  }
  wave.fill(128);
  new ResizeObserver(()=>requestAnimationFrame(refresh)).observe(canvas);
  new MutationObserver(refresh).observe(root,{attributeFilter:['data-motion']});
  document.addEventListener('visibilitychange',refresh);
  return {sync(play,source,theme) {
    if (playing===play && source===analyser && world===theme) return;
    playing=play; analyser=source; world=theme;
    refresh();
  }};
}
