// Land bands sampled at 2° latitude from Natural Earth 1:110m land (public domain).
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
window.PortfolioGlobe = (() => {
  'use strict';
  // Each row lists the longitudes where a latitude band crosses the coast.
  const rows = [
    [-180,180],
    [-180,180],
    [-180,-162.9,-143.1,180],
    [-153.2,-58.5,-57.5,166.5],
    [-148.7,-70,-60.2,-60.2,-51.5,-50.2,-35.2,160],
    [-162.9,-159.6,-155.4,-78,-50.1,-43.6,-35.9,164.5],
    [-158.3,-157.8,-149.2,-77,-29.6,163.5],
    [-139.3,-108.3,-105.2,-103.3,-100.3,-63.9,-17.2,165.2],
    [-103.5,-98.8,-89.7,-88.4,-68.9,-60.8,-14.7,170],
    [-72,-68.4,-67.8,-61.6,-7,-6.1,2.9,69,72.5,168.6],
    [-71,-70.1,-68,-63.8,33.1,35.3,40.6,69.7,78.2,155.6],
    [-67.4,-64.6,50.3,58.1,87.1,89,100.2,117.8,121.3,145.7],
    [-63.8,-62.4],
    [],
    [],
    [],
    [],
    [-71.1,-67,-66.8,-65.3],
    [-74.5,-74,-73.4,-70.9,-70.3,-68.3],
    [-75,-69.1],
    [-75.6,-67.3,68.8,70],
    [-74.2,-66.6],
    [-74.5,-65.5,167.2,171.1],
    [-74.3,-73.6,-72.9,-64.5,145.7,147.5,147.6,147.9,170.6,173.2],
    [-73.9,-65,-64.2,-62.7,144.7,146,146.9,148.3,172.1,173.1,173.8,174,174.8,176.2],
    [-73.3,-62.3,146.3,146.4,174.2,178.1],
    [-73.1,-56.9,139.9,150,174.5,175.2,175.3,175.8],
    [-72.3,-57.7,116.6,118.1,137.1,137.8,138.4,150.8,172.9,173.5],
    [-71.6,-52.6,18.1,27.8,115.7,124.2,134.3,137.7,137.8,151.8],
    [-71.7,-50.7,17.8,30.2,115.4,153.1],
    [-71.5,-49.3,16.6,31.9,114.8,153.5],
    [-70.8,-48.5,15.2,32.7,113.8,153.1],
    [-70.6,-47.7,14.7,33.8,44.1,46.9,113.7,152.6],
    [-70.3,-43.2,14.4,35.5,43.4,47.8,113.8,150.8],
    [-70.1,-40.8,13.4,35,43.9,48.4,116.1,149.1,164.7,165.7],
    [-70.3,-39.7,12.6,35.7,44.3,49.1,121.5,146.5],
    [-72.2,-39.1,11.7,38.8,44.2,49.6,122.5,123.3,123.8,139,141,145.9,178.7,178.8],
    [-75.6,-38.9,12.1,40.6,47.2,50.4,125,135.5,141.7,145.4,166.6,167.1],
    [-76.6,-38.4,12.9,40.6,48.8,49.8,130.3,136.6,141.6,143.5],
    [-77.8,-37,13.7,40.5,142.2,142.7],
    [-78.7,-35.1,12.9,39.5,116.8,117.5,124.7,126.2,140.9,143.4,146.6,148.7,160.9,161.2],
    [-80,-34.8,12.8,39.5,106.3,112.6,138.6,147.1,156.7,157.1],
    [-81.3,-36.7,11.9,39.1,103.8,105.8,119.5,120.4,122.4,123.2,137,145.9,151.3,152.2],
    [-80,-39.8,10.1,40.2,101.6,106.1,110.7,111.6,111.7,116.4,118.9,120.3,120.9,122.3,128.1,130.1,132.3,134.8,135.7,142,151.3,151.8],
    [-80.8,-48.6,-48.3,-46.4,8.8,42,100.3,103.9,109.4,117.2,119.4,120.5,121.4,122.8,123,123.3,130.6,134.1],
    [-79.5,-50,9.5,44,99,102.8,109,118.9,120.5,121.8,124.2,124.9,127.4,128.7],
    [-77.7,-50.9,9.8,46.7,97.4,99.8,101.3,103.5,112.4,117.5],
    [-77.4,-52.4,-9.2,-5.8,-3.4,-1.1,5.3,48.3,95.4,97.7,100.4,103.3,114.8,118.9],
    [-77.7,-58.5,-12,49.5,79.8,81.7,99.6,100.9,122,122.2,124,125.6,125.9,126.5],
    [-83.6,-82.2,-81.8,-81.7,-80.7,-77.8,-76.4,-60.8,-13.3,50.5,76.6,78.5,79.9,81,98.3,100,104.9,105.7,117.6,118.1,125.5,126.3],
    [-85.8,-83.7,-75,-71.6,-71.3,-68.4,-15.1,43.6,47.2,51,75.9,79.9,98.6,99.5,103.2,108.4,119.3,119.6,122,122.9,123.9,124.1,124.4,125],
    [-87.6,-87.5,-87.3,-83.5,-16.8,42.6,43.3,45.3,74.8,80.3,98.5,100.1,100.9,109.3,120.6,121.5,123.3,124.2],
    [-92.7,-83.2,-17.1,40.4,42.8,50.6,74.2,80,97.8,108.9,120.1,121.5],
    [-100.4,-88.2,-16.4,38.9,42.4,54.1,54.5,54.9,73.3,82.2,94.5,107.1,120.4,122.5],
    [-155.8,-155.6,-104.4,-96,-91.2,-87.6,-72.7,-69.1,-16.2,37.4,41.1,57.7,72.9,84.6,93.8,105.7,108.6,110.5],
    [-156.6,-156.6,-105.3,-97.3,-90.3,-86.8,-78.4,-75.6,-17.1,37.2,39.3,58.8,70.3,71.8,72.7,87,92.2,107.2,109.6,110.7],
    [-110.1,-109.6,-106.2,-97.8,-83.1,-80.3,-16.3,35.7,38.8,59.2,69.1,116.2,120.2,121.3],
    [-112.2,-110.8,-108.3,-97.5,-78.3,-77.8,-14.9,34.8,37.2,50.7,50.8,51.5,54.9,56.4,66.8,119,121.2,121.9],
    [-114.1,-112,-110.2,-97.4,-82.4,-80.1,-77.8,-77.7,-13.5,33.7,35.9,49.6,53.2,55.9,56.9,120.4],
    [-114.6,-113.5,-112.2,-95.3,-82.9,-80.9,-10.6,32.6,32.8,34.6,34.8,48.2,50.8,121.9],
    [-116.4,-114.8,-113.2,-81.4,-9.8,17.2,20,28.5,29.2,31.9,32,33.3,33.8,121.9],
    [-117.3,-79.5,-8.9,12,35.1,120.9,129.6,131.9,132.4,133.1],
    [-120.7,-76.2,-6.3,10.8,24.7,26.1,32.3,34,36,119.2,126.4,128.7,132.2,139.9],
    [-122.2,-76.3,-8.9,-7.6,-6.9,-1.8,6,7.5,8.6,10.2,10.8,11.1,14.3,15.3,21.6,22.9,27.4,50.7,53.8,122.5,126.8,129.4,136.5,137.1,137.6,140.9],
    [-123.7,-76.4,-76.3,-75.3,-74.9,-74.8,-9.5,-0.1,8.7,8.9,16.1,17.1,20.5,23,26.8,49.1,53.8,117.8,121.2,121.5,125.2,127.8,139.8,141.7],
    [-124.2,-73.5,-73.2,-72.1,-8.8,0.8,8.9,9.4,13.8,17.2,19.4,27.6,29.1,38.2,38.7,49.3,54.7,129.7,140.2,141.5],
    [-124.4,-70.7,-9.4,3.1,9.4,9.4,10.5,13.9,17.3,27.9,40.9,47.5,51.8,131.8,132.6,134,140.1,144.1],
    [-124,-67.1,-65,-62,-1.3,12.4,13.8,14.1,14.9,29.5,33.5,35.6,37,47.1,51.3,136.7,141.8,142.6],
    [-124.1,-70.9,-70.2,-64.8,-64.1,-64,-60.5,-60.5,-55.9,-55.2,-54.1,-52.9,-2.2,37.4,39,51.1,51.4,138.6,141.9,143.4],
    [-125.8,-123.9,-122.8,-68.6,-66.9,-64.6,-58.6,-53.6,-1.7,140.2,141.9,143,144.5,144.6],
    [-127.5,-58.9,-57.1,-55.9,-4.6,1,1.9,140.6,142.2,143.5],
    [-132.5,-132,-129.2,-81.9,-78.7,-55.7,-9.2,-6.2,-4.7,0.4,4.7,141.3,141.7,143.2,156,158.8],
    [-163.9,-162.3,-130.8,-82.3,-78.7,-58.3,-7.8,-6.4,-5,-1.4,8.5,9.9,11.7,12.2,20.5,135.6,155.5,162],
    [-158.7,-156.5,-154.5,-153.3,-133.3,-89.7,-76.6,-61.4,-6.1,-2.2,8.4,10.3,12.1,16.4,21.3,138.8,156.2,163.1],
    [-162,-160.5,-160.3,-153.5,-138.8,-94.7,-78.3,-69.3,-66,-63.4,5.5,9.6,10.9,17.9,23.4,142.1,151.3,153.8,159.7,163],
    [-165.4,-151.3,-150.5,-94.1,-77.8,-69.6,-48.5,-42.9,5.1,17.5,21.4,156.1,159.8,161.2,163.4,172.3],
    [-169.6,-169.4,-164.7,-90.8,-71.2,-67.6,-66.4,-64.9,-50.8,-42.2,7.1,18.4,21.4,179.3],
    [-180,-180,-176,-172.5,-166.8,-87.2,-86.2,-83.5,-78.2,-66.8,-63.9,-63.9,-52.2,-40.4,-23,-13.8,11.2,21.2,25,34.9,36.9,37.7,40.2,180],
    [-180,-175,-174.6,-173.4,-163.3,-81.7,-73,-63.5,-53.6,-33.8,13.8,41.1,44.2,45.6,47.9,72.2,74,180],
    [-164.2,-137.6,-136.3,-117.5,-113.8,-107.8,-104.8,-102.2,-98.6,-98.1,-97.4,-95.8,-94.3,-90.5,-89.7,-88.7,-85.6,-81.3,-76.6,-67.7,-51.2,-25.9,17.4,36.7,61,65.6,68.4,72.6,74.8,169,170.8,179.9],
    [-180,-178.2,-157.6,-154.8,-123.2,-122.6,-117.9,-104.5,-96.4,-92.5,-89,-71.3,-52.6,-25.3,-24.6,-21.9,24.5,25.8,26.5,29,53.5,56.9,66.7,72.5,73.8,130.5,131.5,152.4,156.3,157.4,178.8,180],
    [-124.8,-117.5,-116.6,-114.3,-108.3,-106.3,-105.9,-105.1,-100.9,-98,-96,-91.9,-89.5,-86.4,-85.2,-81.1,-80.2,-76.3,-55.4,-23,53,56.4,69.8,70.3,80.6,122.4,123.2,128.6],
    [-112.6,-106.4,-100.5,-98.2,-96.7,-93.6,-92.5,-79.9,-58.3,-20.4,55.7,60.7,87,112.6,137.8,144.5,146.9,150.5],
    [-120.7,-116.3,-96.9,-94.3,-89.2,-79.6,-78.9,-77.9,-71.4,-18.5,15.1,17.2,101.3,106.6],
    [-105.4,-102.3,-93.9,-87.3,-85.4,-76.2,-68.7,-19.4,11.1,21.4,95.4,100,100.9,104.1],
    [-94.3,-91.8,-89.7,-67.5,-64.8,-13.9,93.7,96.9],
    [-81.3,-65.4,-44.7,-23],
    [],
    [],
    []
  ];
  const city = {lat:42.36, lon:-71.06};
  const d = Math.PI / 180;
  const content = () => `<div class="orbit inset">
    <canvas width="320" height="240" role="img" aria-label="Boston, Massachusetts, on the northeast coast of the United States"></canvas>
    <div class="legend">EARTH</div>
    <button type="button" class="raised" id="spin-again">↻ Spin again</button>
    </div>
    <div class="globe-address"><div>Currently in<strong>Boston, MA</strong></div>
    <div>Boston time<time id="boston-time"></time></div></div>`;
  function makeMap() {
    const samples = [];
    rows.forEach((edges,i) => {
      const latitude = (i * 2 - 89) * d, radius = Math.cos(latitude);
      const count = Math.round(radius * 180);
      let k = 0;
      for (let j=0;j<count;j++) {
        const longitude = j * 360 / count - 180;
        while (k<edges.length && longitude>edges[k]) k++;
        const land = k % 2;
        if (land || (i%2===0 && j%2===0)) samples.push([
          radius*Math.sin(longitude*d),Math.sin(latitude),radius*Math.cos(longitude*d),land
        ]);
      }
    });
    return samples;
  }
  function makeSaucer() {
    const sprite = document.createElement('canvas');
    const pixels = [
      '         #######         ',
      '       ##wwwwaac##       ',
      '      #wwaaaccccpb#      ',
      '      #waapgggpppb#      ',
      '     #waapgggggppbb#     ',
      '     #wacpg#g#gppbb#     ',
      '     #acbppgggppbbb#     ',
      '   ##wwaaabbbbbbbccp##   ',
      ' ##wwwwwwwwwwwaaaacccp## ',
      '#aaaccccccccccccpppppppb#',
      '#pppppppppppppppppppppbb#',
      ' ###bbbbbbbbbbbbbbbbb### ',
      '    ###ppppppppppp###    ',
      '       ##aaaaaaa##       ',
      '         #######         '
    ];
    const colors = {'#':'#13132e',w:'#fffcec',a:'#a9faff',c:'#69a8e6',p:'#7154b2',b:'#332c6a',g:'#bdff76'};
    sprite.width = pixels[0].length;
    sprite.height = pixels.length;
    const paint = sprite.getContext('2d');
    pixels.forEach((row,y) => [...row].forEach((pixel,x) => {
      if (pixel === ' ') return;
      paint.fillStyle = colors[pixel];
      paint.fillRect(x,y,1,1);
    }));
    return sprite;
  }
  function init() {
    const box = document.querySelector('#window-globe'), root = document.documentElement;
    const ctx = box.querySelector('canvas').getContext('2d');
    const clock = box.querySelector('time'), spin = box.querySelector('#spin-again');
    const clockFormat = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'});
    const cx=160, cy=119, R=94;
    const ocean=['#091831','#0a2243','#0c2a51','#0e365f','#12426f','#164c7c'];
    const earth=['#166880','#268a9a','#36a8aa','#5ad3b6','#88ecc3','#c3ffce'];
    let globe,backdrop,saucer,frame = null,timer = null,flybyTimer = null;
    // Cache the stationary stars and ocean so only the surface dots rotate.
    function prepare() {
      globe=makeMap();
      let seed=503;
      const random=()=>((seed=seed*16807%2147483647)/2147483647);
      for(let i=0;i<185;i++){
        const x=random()*320|0, y=random()*240|0;
        if ((x-cx)**2+(y-cy)**2<(R+6)**2) continue;
        ctx.fillStyle=['#19415e','#36647b','#689ba9','#39557d'][i%4];
        ctx.fillRect(x,y,1,1);
        if(i%17===0){ctx.fillRect(x-2,y,5,1);ctx.fillRect(x,y-2,1,5);ctx.fillStyle='#ffedc0';ctx.fillRect(x,y,1,1);}
      }
      for(let y=-R-6;y<=R+6;y++)for(let x=-R-6;x<=R+6;x++){
        const r=Math.hypot(x,y), z=Math.sqrt(Math.max(0,1-(r/R)**2));
        if(r>R+6) continue;
        const lum=.69*z-.21*x/R-.36*y/R+(random()-.5)*.09;
        ctx.fillStyle = r>R+4?'#0c43604a':r>R+2?'#19537885':r>R?'#309ebc':
          r>R-1.2?'#92e4f8':r>R-3?'#1d6998':ocean[Math.min(5,Math.max(0,Math.floor(lum*7)))];
        ctx.fillRect(x+cx,y+cy,1,1);
      }
      backdrop=ctx.getImageData(0,0,320,240);
    }
    function render(position,drop) {
      if(!globe) prepare();
      ctx.putImageData(backdrop,0,0);
      // Rotate around the polar axis, then tilt north as Boston comes into view.
      const tilt=(10+22*position)*d;
      const angle=(city.lon - 11 + 281*(1-position))*d;
      const ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
      for(const [u,v,w,land] of globe){
        const x=u*ca-w*sa, depth=w*ca+u*sa;
        const z=depth*ct+v*st;
        if (z<.025) continue;
        const y=depth*st-v*ct;
        const brightness=Math.max(0,Math.min(5,Math.floor((.5*z-.22*x-.36*y+.25)*6)));
        const size=land && z>.33 ? 2 : 1;
        ctx.fillStyle=land?earth[brightness]:z>.4?'#83b8e363':'#5eaada61';
        ctx.fillRect(Math.round(cx+x*R),Math.round(cy+y*R),size,size);
      }
      if (drop<0) return;
      const lat=city.lat*d,lon=city.lon*d-angle;
      const x=Math.round(cx+R*Math.cos(lat)*Math.sin(lon));
      const y=Math.round(cy+R*(Math.cos(lat)*Math.cos(lon)*st-Math.sin(lat)*ct));
      const bounce=drop<.68 ? 24*(1-(drop/.68)**2) : 3*Math.sin((drop-.68)/.32*Math.PI);
      ctx.save();ctx.translate(x,y);
      ctx.fillStyle='#041831aa';ctx.fillRect(-5,0,11,2);
      ctx.fillStyle='#ffe5ad';ctx.fillRect(-2,0,5,1);
      ctx.translate(0,-Math.round(bounce));
      for(const [offset,color] of [[1,'#142035'],[0,'#fff3cd'],[-1,'#f54340']]){
        ctx.fillStyle=color;
        [1,1,2,3,4,5,6,6,6,6,5,4,3].forEach((half,i)=>{
          const h=half+offset;
          ctx.fillRect(-h,-i-1-offset,h*2+1,1);
        });
      }
      ctx.fillStyle='#fff4cf';ctx.fillRect(-2,-10,5,4);
      ctx.restore();
    }
    function orbitPoint(angle) {
      const x = Math.round(-129*Math.cos(angle));
      const y = Math.round(62*Math.sin(angle) - .28*x + 2*Math.sin(10*angle));
      return [cx+x,cy+y];
    }
    // A tilted orbit, with the far side masked by the stationary Earth.
    function flyby() {
      flybyTimer = null;
      saucer ??= makeSaucer();
      const still = ctx.getImageData(0,0,320,240);
      const begin = performance.now();
      function fly(now) {
        const t = Math.max(0,now-begin)/5200;
        ctx.putImageData(still,0,0);
        if (t >= 1) {
          frame = null;
          return;
        }
        const angle = -1 + t * (Math.PI+2.6);
        const depth = Math.sin(angle);
        ctx.save();
        if (depth < 0) {
          ctx.beginPath();
          ctx.rect(0,0,320,240);
          ctx.moveTo(cx+R+1,cy);
          ctx.arc(cx,cy,R+1,0,Math.PI*2);
          ctx.clip('evenodd');
        }
        // Leave a few fading points of light along the same curve.
        for (let i=0;i<5;i++) {
          const [x,y] = orbitPoint(angle-.14-.055*i);
          ctx.fillStyle = ['#c2fbff','#90e8ff','#6bbfffbd','#a39cff88','#8079fb66'][i];
          const size = i < 2 ? 2 : 1;
          ctx.fillRect(x,y,size,size);
        }
        // Bank at the turns and grow a few pixels as the ship passes in front.
        ctx.translate(...orbitPoint(angle));
        ctx.rotate(.18*Math.cos(angle) - .07);
        ctx.imageSmoothingEnabled = false;
        const size = 1.1 + .2*depth;
        ctx.scale(size,size);
        ctx.drawImage(saucer,-12,-8);
        for (let i=0;i<5;i++) {
          ctx.fillStyle = i === Math.floor((now-begin)/130)%5 ? '#fffcab' : '#ff9178';
          ctx.fillRect(-10+i*5,1,2,2);
        }
        ctx.restore();
        frame = requestAnimationFrame(fly);
      }
      frame = requestAnimationFrame(fly);
    }
    function stopJourney() {
      clearTimeout(flybyTimer);
      flybyTimer = null;
      cancelAnimationFrame(frame);
      frame = null;
    }
    function tick() {
      const now = new Date();
      clock.dateTime = now.toISOString();
      clock.textContent = clockFormat.format(now);
      timer = setTimeout(tick, 60000 - now.getTime() % 60000);
    }
    function start() {
      if (box.hidden || document.hidden || root.dataset.motion !== 'on') return;
      stopJourney();
      const begin = performance.now();
      render(0,-1);
      function turn(now) {
        const elapsed = Math.max(0, now-begin);
        const t = Math.min(1,elapsed/2400);
        const drop = Math.min(1,(elapsed-2210)/450);
        render(1-(1-t)**3,drop);
        frame = drop < 1 ? requestAnimationFrame(turn) : null;
        if (drop === 1) flybyTimer = setTimeout(flyby,4000);
      }
      frame = requestAnimationFrame(turn);
    }

    // Only an explicit launch or replay should start the journey. Restoring a
    // minimized window or switching back to the tab keeps Boston in view.
    function sync() {
      if (box.hidden || document.hidden) {
        stopJourney();
        clearTimeout(timer);
        timer = null;
        return;
      }
      spin.hidden = root.dataset.motion !== 'on';
      if (spin.hidden && (frame !== null || flybyTimer !== null)) {
        stopJourney();
        render(1,1);
      }
      if (timer === null) {
        tick();
        if (frame === null) render(1,1);
      }
    }
    spin.addEventListener('click',start);
    document.addEventListener('portfolio:window-open', event => {
      if (event.detail.id === 'globe') start();
    });
    new MutationObserver(sync).observe(box,{attributeFilter:['hidden']});
    new MutationObserver(sync).observe(root,{attributeFilter:['data-motion']});
    document.addEventListener('visibilitychange',sync);
  }
  return {init,content};
})();
