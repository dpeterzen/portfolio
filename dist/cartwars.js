/* Cartwars artwork. games-engine.js still thinks these are ships and rocks.
   Every sprite is seen from above, faces right, and uses one pixel per world unit. */
(function () {
  'use strict';
  const TAU=Math.PI*2, WIDTH=640, HEIGHT=480, OUTLINE='#120f1d';
  const canvas=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el;};

  // Draw around a centered origin, add a dark outline, then enlarge without
  // smoothing so rotated pixels keep their square edges.
  function sprite(w,h,paint) {
    const art=canvas(w,h),c=art.getContext('2d');
    c.translate(w/2,h/2);
    const p=(color,x,y,width=1,height=1)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),width,height);};
    p.blob=(color,x,y,rx,ry=rx)=>{for(let row=-ry;row<ry;row++){const half=Math.round(rx*Math.sqrt(1-((row+.5)/ry)**2));p(color,x-half,y+row,half*2,1);}};
    paint(p);
    const shape=canvas(w,h),s=shape.getContext('2d');
    s.drawImage(art,0,0);s.globalCompositeOperation='source-in';s.fillStyle=OUTLINE;s.fillRect(0,0,w,h);
    const big=canvas(w*4,h*4),b=big.getContext('2d');b.imageSmoothingEnabled=false;
    for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])b.drawImage(shape,x*4,y*4,w*4,h*4);
    b.drawImage(art,0,0,w*4,h*4);
    return {image:big,w,h};
  }
  const stamp=(c,{image,w,h})=>c.drawImage(image,-w/2,-h/2,w,h);

  const foods=[
    p=>{p.blob('#d8323e',0,1,5);p('#ff7b72',-3,-2,2,3);p('#6b3d25',0,-6,1,3);p('#7cc653',1,-6,3,2);}, // apple
    p=>{p('#b8722f',-10,-2,20,5);p('#e9ac57',-11,-1,22,3);p('#f6cc84',-9,-2,18,1);for(let x=-7;x<9;x+=4)p('#fff0c4',x,-1,2,2);}, // baguette
    p=>{p('#6fae4a',-3,-5,6,1);p('#6fae4a',-4,-4,1,4);p('#6fae4a',3,-4,1,5);p.blob('#c81f46',-4,2,3);p.blob('#c81f46',4,3,3);p('#ff8b9b',-5,1);p('#ff8b9b',3,2);}, // cherries
    p=>{p('#f6d04d',-6,1,11,3);p('#f6d04d',-7,-2,3,4);p('#f6d04d',3,-1,4,3);p('#fff0a0',-5,1,8,1);p('#765127',-7,-4,2,2);p('#765127',6,-2,1,2);}, // banana
    p=>{p('#ec7a2c',-4,-2,6,5);p('#ec7a2c',2,-1,4,3);p('#ffa758',6,0,2,1);p('#ffb673',-3,-2,5,1);p('#64b04c',-8,-3,4,2);p('#64b04c',-7,0,3,1);p('#64b04c',-8,2,4,2);}, // carrot
    p=>{p('#a7cf74',-1,1,3,6);p.blob('#3d8c45',-3,-1,4);p.blob('#3d8c45',4,-1,4);p.blob('#55aa52',0,-4,4);p('#8ad070',-1,-6,2,1);}, // broccoli
    p=>{p('#fff7e4',-4,-3,8,8);p('#5da7df',-4,0,8,3);p('#dbd4cc',-4,5,8,1);p('#e64c4c',-1,-5,3,2);} // milk
  ];
  const groceries=[
    p=>{p.blob('#357a3d',0,0,8,7);for(const y of [-4,0,4])p('#7dbb55',-5,y,10,1);p('#a9da78',-3,-6,4,1);}, // melon
    p=>{p('#e9573e',-5,-7,10,14);p('#ffe08a',-5,-3,10,6);p('#fff8e2',-3,-1,6,2);}, // cereal
    p=>{p('#4c83c8',-5,-7,10,14);p('#fff8e2',-3,-5,6,5);p('#f5b23e',-2,2,4,3);}, // more cereal
    p=>{p('#fff9ec',-7,-5,14,10);for(const x of [-6,0])for(const y of [-4,1]){p('#d4ccd2',x,y,5,4);p('#8d8493',x+2,y+1,1,2);}}, // toilet paper
    p=>{p('#b8aebb',-7,-4,14,8);for(let x=-6;x<6;x+=4)for(const y of [-3,1])p('#fff2df',x,y,3,2);}, // eggs
    p=>{p.blob('#f0b43c',-2,0,6,5);for(const [x,y] of [[-6,-1],[-3,-3],[-3,1],[0,-1],[0,3]])p('#a86b24',x,y);p('#54a34a',4,-3,4,2);p('#54a34a',4,-1,6,2);p('#54a34a',4,1,4,2);}, // pineapple
    p=>{p.blob('#4f9f49',-3,-2,5);p.blob('#6fbd58',3,2,5);p.blob('#9ad574',0,0,3);}, // lettuce
    p=>{p('#8b4bb0',-6,-5,12,11);p('#c287dd',-6,-5,12,2);p('#ffe28d',-3,-1,6,4);}, // chips
    p=>{for(const [x,y] of [[-3,-2],[3,-3],[1,3]]){p.blob('#ee8a2f',x,y,4);p('#ffc67c',x-2,y-2,2,1);}} // oranges
  ];
  // Shift a small drawing without giving every item its own canvas.
  function place(p,paint,x,y) {
    const at=(color,dx,dy,w,h)=>p(color,x+dx,y+dy,w,h);
    at.blob=(color,dx,dy,rx,ry)=>p.blob(color,x+dx,y+dy,rx,ry);
    paint(at);
  }
  // Baskets taper toward the front, which also makes them point somewhere.
  function basket(p,x0,x1,back,front,frame,wire,inside) {
    for(let x=x0;x<x1;x++){
      const half=Math.round(back+(front-back)*(x-x0)/(x1-x0)),edge=x<x0+2||x>=x1-2;
      p(edge?frame:(x-x0)%5===0?wire:inside,x,-half,1,half*2);
      p(frame,x,-half,1,2);p(frame,x,half-2,1,2);
    }
  }

  const customers=[
    {hair:'#d9d3dd',shirt:'#c4506e',skin:'#f0a184',style:'curlers'},
    {hair:'#5a3524',shirt:'#e08a3c',skin:'#e98a6c',style:'bald'},
    {hair:'#e3b04a',shirt:'#8a5cc0',skin:'#f2a08a',style:'bun'},
    {hair:'#2c2230',shirt:'#d9c25a',skin:'#a85f43',style:'bun'},
    {hair:'#b8432f',shirt:'#5b78c9',skin:'#f09c80',style:'cap',hat:'#e8743b'},
    {hair:'#3a2620',shirt:'#c9c0b4',skin:'#c9714f',style:'cap',hat:'#4d9a5c'}
  ];
  // Half-widths and positions keep each silhouette inside its old rock radius.
  const builds={
    3:{head:[-22,13],body:[-28,10,23],handle:-7,cart:[-4,37,22,17],
       cargo:[[2,-13],[2,12],[13,-16],[15,1],[13,16],[26,-11],[27,11],[4,0]],bread:[[9,-19],[20,19]]},
    2:{head:[-14,9],body:[-18,7,16],handle:-4,cart:[-2,26,14,11],cargo:[[5,-7],[6,7],[17,-3],[16,7]],bread:[]},
    1:{head:[-7,6],body:[-10,4,9],handle:-1,cart:[1,15,7,5],cargo:[],bread:[]}
  };
  function customer(size,look) {
    const {hair,shirt,skin,style,hat}=customers[look],{head:[hx,hr],body:[bx,brx,bry],handle,cart,cargo,bread}=builds[size];
    const radius=size*12+4;
    return sprite(radius*2+8,radius*2+8,p=>{
      const arm=Math.max(2,Math.round(bry*.25));
      p.blob(shirt,bx,0,brx,bry);
      for(const side of [-1,1]){
        const y=side<0?-bry+2:bry-2-arm;
        p(shirt,bx,y,handle-bx-1,arm);p(skin,handle-2,y,4,arm);
      }
      basket(p,...cart,'#d5d9e2','#767b91','#38384c');
      p('#d3413f',handle,-cart[2],size>1?3:2,cart[2]*2);
      // Each stack is packed badly in its own way.
      cargo.forEach(([x,y],i)=>place(p,groceries[(i*2+look*5+i*look)%groceries.length],x,y));
      for(const [x,y] of bread)place(p,foods[1],x,y);
      if(size===1)place(p,foods[[0,2,6,0,5,3][look]],8,0);

      if(style==='bun')p.blob(hair,hx-hr,0,Math.round(hr*.5));
      p.blob(hair,hx,0,hr);
      const face=Math.round(hr*.3);
      p.blob(skin,hx+face,0,hr-face,hr-Math.round(hr*.15));
      if(style==='bald'){p.blob(skin,hx,0,hr-1);p(hair,hx-hr+2,-hr+1,hr-2,2);p(hair,hx-hr+2,hr-3,hr-2,2);}
      if(style==='cap'){const half=Math.round(hr*.6);p(hat,hx-hr-Math.ceil(hr*.3),-half,hr,half*2);p.blob(hat,hx-1,0,hr-1);p.blob(skin,hx+face+2,0,hr-face-2,hr-2);p('#fff3d6',hx-Math.round(hr*.5),-1,2,2);}
      if(style==='curlers')for(const y of [-.7,-.2,.3])p('#f58fb4',hx-hr*.75,y*hr,Math.max(2,Math.round(hr*.5)),Math.max(2,Math.round(hr*.35)));
      // Brows meet over the nose. Nobody here is having a nice evening.
      const eye=Math.round(hr*.35);
      for(const side of [-1,1]){
        const y=n=>side<0?-n-1:n;
        if(size>1)p('#fffaf0',hx+eye,side<0?-eye-2:eye-1,3,3);
        p('#231522',hx+eye+1,y(eye),size>1?2:1,1);
        for(let n=0;n<=hr*.6;n++)p('#3b1720',hx+eye-Math.round(n*.55),y(n),Math.max(1,size-1),1);
      }
      p('#7a1e2c',hx+Math.round(hr*.72),-Math.round(hr*.28),Math.max(1,size-1),Math.round(hr*.28)*2);
      if(size===3){p('#ff7d6e',hx+8,-8,2,3);p('#ff7d6e',hx+8,5,2,3);}
    });
  }
  function shopperCart(p){basket(p,1,18,8,5,'#e9ffff','#6fa6b5','#26485a');p('#ffd25e',-1,-9,2,18);place(p,foods[6],8,0);}
  function shopper(p) {
    p.blob('#2fc4a2',-10,0,5,11);
    for(const y of [-10,7]){p('#2fc4a2',-10,y,8,3);p('#8ff3df',-9,y<0?y:y+2,6,1);p('#f3bd95',-3,y<0?y+1:y-1,3,3);}
    shopperCart(p);
    p.blob('#f3bd95',-7,0,5);p.blob('#ffcf4a',-10,0,5);p('#e09a30',-7,-4,2,8);p('#fff0ad',-13,-3,4,2);p('#fff8df',-16,-1,3,3);
  }
  const cone=p=>{p('#c9502b',-5,3,10,3);p('#ff8543',-3,-1,6,4);p('#fff4dc',-3,0,6,2);p('#ff8543',-1,-5,3,4);};
  const huff=p=>{ // speech bubble with a small, unprintable opinion
    p('#fff8e6',-11,-8,22,13);p('#fff8e6',-4,5,5,2);p('#fff8e6',-4,7,2,2);
    p('#c8323e',-8,-6,2,5);p('#c8323e',-8,1,2,2);
    p('#c8323e',-3,-5,7,1);p('#c8323e',-3,-1,7,1);p('#c8323e',-2,-7,1,9);p('#c8323e',2,-7,1,9);
    p('#c8323e',7,-6,2,5);p('#c8323e',7,1,2,2);
  };

  const letters={S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',O:'01110100011000110001100011000101110',
    R:'11110100011000111110101001001010001',E:'11111100001000011110100001000011111',C:'01111100001000010000100001000001111',
    A:'01110100011000111111100011000110001'};
  function lot() {
    const board=canvas(WIDTH,HEIGHT),c=board.getContext('2d');
    const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    box('#25243a',0,0,WIDTH,HEIGHT);
    for(let i=0;i<1500;i++)box(i%3?'#2c2b43':'#1f1e32',(i*197+i*i*7)%WIDTH,(i*89+i*i*3)%HEIGHT,i%5?2:3,2);
    // Stepped pools of light from lamps that are mostly working.
    for(const [x,y,r,color] of [[130,165,150,'#ffb76b'],[520,330,160,'#ffb76b'],[330,-20,190,'#ff9d6e']]){
      c.globalAlpha=.035;c.fillStyle=color;
      for(let step=5;step>0;step--){
        const size=r*step/5;
        for(let row=-size;row<size;row+=4){const half=Math.round(size*Math.sqrt(Math.max(0,1-((row+2)/size)**2))/4)*4;c.fillRect(x-half,Math.round(y+row),half*2,4);}
      }
    }
    c.globalAlpha=1;
    // Bays continue across the wrapped top and bottom edges.
    const paint='#5d5b76',worn='#4a4964';
    for(let x=30;x<WIDTH;x+=64){
      box(paint,x,0,4,78);box(paint,x,402,4,78);
      for(let n=0;n<7;n++)box('#25243a',x+(n*3)%4,(n*37+x)%76,2,3);
    }
    box(paint,0,0,WIDTH,2);box(paint,0,HEIGHT-2,WIDTH,2);
    for(let x=8;x<WIDTH;x+=40)box(worn,x,239,20,3);
    const arrow=(x,y,dir)=>{box(worn,x-22,y-2,40,5);for(let n=0;n<11;n++)box(worn,x+dir*(26-n)-(dir<0?0:1),y-n,2,n*2+1);};
    arrow(200,310,1);arrow(470,165,-1);
    const word=(text,x,y,size,color)=>[...text].forEach((letter,i)=>[...letters[letter]].forEach((on,n)=>{
      if(on==='1')box(color,x+i*size*6+(n%5)*size,y+Math.floor(n/5)*size,size,size);
    }));
    word('STORE',44,148,4,worn);
    for(let n=0;n<10;n++)box(worn,186-n,146+n,n*2+4,1);box(worn,185,156,6,20);
    c.strokeStyle='#7a6b4d';c.lineWidth=3;c.setLineDash([12,6]);c.strokeRect(452.5,286.5,146,72);c.setLineDash([]);
    word('CARTS',482,312,3,'#7a6b4d');
    // Oil, a drain and one receipt.
    for(const [x,y,w] of [[84,44,26],[352,430,34],[566,58,20],[274,120,16]]){box('#1c1b2d',x,y,w,8);box('#1c1b2d',x+5,y-4,w-10,16);box('#33304f',x+7,y,5,2);}
    box('#171626',312,352,26,16);for(let x=315;x<336;x+=5)box('#3a3954',x,354,2,12);
    box('#b9b3bd',560,196,5,9);box('#75708a',561,198,3,1);box('#75708a',561,201,2,1);
    return board;
  }

  const waves=['You only need milk.','Somebody got the last rotisserie chicken.','The self-checkout is down.','Coupons expire at midnight.',
    'One register is open.','The free samples are gone.','They asked for the manager.','The manager is out here too.'];
  const crumbs=['#ffd074','#e9573e','#8ccf60','#fff4d8','#ee8a2f','#c81f46'];
  const cache=new Map();
  const art=(key,make)=>{if(!cache.has(key))cache.set(key,make());return cache.get(key);};
  const thrown=new WeakMap(), arrivals=new WeakMap();
  const rounds=new WeakMap();
  let nextFood=0, talker;
  const font=name=>getComputedStyle(document.documentElement).getPropertyValue(name).trim()||'monospace';
  // The simulation fills this array with values from .72 to 1.
  const chance=(rock,n)=>(rock.shape[n]-.72)/.28;

  function draw(c,e,keys={}) {
    const moving=document.documentElement.dataset.motion!=='off';
    const running=e.mode==='running',t=e.time;
    // Mirror edge-crossing objects so wrapped collisions remain visible.
    function wrapped(x,y,r,paint) {
      const xs=[x],ys=[y];if(x<r)xs.push(x+WIDTH);if(x>WIDTH-r)xs.push(x-WIDTH);if(y<r)ys.push(y+HEIGHT);if(y>HEIGHT-r)ys.push(y-HEIGHT);
      for(const px of xs)for(const py of ys){c.save();c.translate(px,py);paint();c.restore();}
    }
    function feet(x,gap,size,pace) {
      const stride=pace?Math.round(Math.sin(pace)*size):0;
      c.fillStyle=OUTLINE;c.fillRect(x+stride-1,-gap-size,size*2+2,size+1);c.fillRect(x-stride-1,gap-1,size*2+2,size+1);
      c.fillStyle='#f4ecdf';c.fillRect(x+stride,-gap-size+1,size*2,size-1);c.fillRect(x-stride,gap,size*2,size-1);
    }
    c.save();c.scale(c.canvas.width/WIDTH,c.canvas.height/HEIGHT);
    c.imageSmoothingEnabled=false;c.drawImage(art('lot',lot),0,0,WIDTH,HEIGHT);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';

    // The wave note is painted on the ground so it never hides anybody.
    let round=rounds.get(e);
    if(round?.wave!==e.wave||t<round.start)rounds.set(e,round={wave:e.wave,start:t});
    const left=round.start+2.8-t;
    if(e.mode!=='ready'&&e.mode!=='over'&&left>0){
      c.textAlign='center';c.globalAlpha=moving?Math.min(1,left*2):1;
      c.fillStyle='#ffd25e';c.font=`600 34px ${font('--pixel')}`;c.fillText(`WAVE ${e.wave}`,WIDTH/2,112);
      c.fillStyle='#fff0d2';c.font=`500 19px ${font('--mono')}`;c.fillText(waves[(e.wave-1)%waves.length],WIDTH/2,136);
      c.globalAlpha=1;
    }

    for(const r of e.rocks){
      // A split leaves two new, smaller people with something to say.
      if(!arrivals.has(r)){
        const speaks=r.size<3&&talker!==t;
        arrivals.set(r,speaks?t:-9);if(speaks)talker=t;
      }
      const look=Math.min(customers.length-1,Math.floor(chance(r,0)*customers.length));
      // One wheel sticks. The old tumbling angle now makes the cart wobble.
      const heading=Math.atan2(r.vy,r.vx)+(moving?Math.sin(r.angle*5+chance(r,1)*TAU)*.17:0);
      wrapped(r.x,r.y,r.r+26,()=>{
        c.save();c.rotate(heading);
        const [bx,,bry]=builds[r.size].body;
        feet(bx-r.size*2,Math.round(bry*.35),r.size+1,moving?t*(13-r.size*2)+chance(r,2)*TAU:0);
        stamp(c,art(`${r.size}/${look}`,()=>customer(r.size,look)));
        c.restore();
        if(t-arrivals.get(r)<.9){c.translate(0,-r.r-4);stamp(c,art('huff',()=>sprite(28,24,huff)));}
      });
    }
    for(const b of e.bullets){
      if(!thrown.has(b))thrown.set(b,nextFood++%foods.length);
      const food=thrown.get(b);
      wrapped(b.x,b.y,14,()=>{c.rotate(Math.atan2(b.vy,b.vx)+(moving?b.life*11:0));stamp(c,art(`food/${food}`,()=>sprite(28,20,foods[food])));});
    }
    for(const p of e.particles){
      const n=Math.floor(Math.abs(p.vx)*7);
      c.globalAlpha=Math.min(1,p.life*3);c.fillStyle=crumbs[n%crumbs.length];c.fillRect(p.x-2,p.y-2,3+n%3,3+n%2);
    }
    c.globalAlpha=1;

    const s=e.ship;
    if(e.mode==='over'){
      wrapped(s.x,s.y,30,()=>{
        c.rotate(s.angle+2.3);stamp(c,art('empty',()=>sprite(44,28,p=>basket(p,1,18,8,5,'#e9ffff','#6fa6b5','#26485a'))));
        for(const [x,y,food] of [[-10,8,6],[-14,-7,0],[4,17,1]]){c.save();c.translate(x,y);stamp(c,art(`food/${food}`,()=>sprite(28,20,foods[food])));c.restore();}
      });
    } else wrapped(s.x,s.y,42,()=>{
      c.save();c.rotate(s.angle);
      const pushing=keys.up&&running;
      if(pushing){
        // Sneaker dust, with a few speed lines for confidence.
        for(let n=0;n<4;n++){
          const age=moving?(t*3.2+n/4)%1:n/4,size=Math.round(4+age*5);
          c.globalAlpha=.95*(1-age)**.6;c.fillStyle=n%2?'#fff0cf':'#d6bfa6';c.fillRect(-17-age*20-size/2,(n%2?5:-5)*(1+age*.5)-size/2,size,size);
        }
        c.globalAlpha=.75;c.fillStyle='#8ff3df';c.fillRect(-32,-12,13,1.5);c.fillRect(-32,11,13,1.5);c.globalAlpha=1;
      }
      feet(-15,3,3,pushing&&moving?t*24:0);
      stamp(c,art('shopper',()=>sprite(44,28,shopper)));
      c.restore();
      // Coned off until it is safe to continue. Blink before the cones leave.
      if(s.shield>0&&!(moving&&s.shield<.7&&Math.floor(s.shield*10)%2)){
        c.strokeStyle='#ffd25e';c.globalAlpha=.6;c.lineWidth=1.5;c.setLineDash([5,4]);c.beginPath();c.arc(0,0,27,0,TAU);c.stroke();c.setLineDash([]);c.globalAlpha=1;
        for(let n=0;n<6;n++){const a=n/6*TAU+(moving?t*.8:0);c.save();c.translate(Math.cos(a)*27,Math.sin(a)*27);stamp(c,art('cone',()=>sprite(16,16,cone)));c.restore();}
      }
    });
    c.restore();
  }

  const ending=wave=>wave<2?'You never reached the door.':wave<5?'You forgot the milk.':'The store closed an hour ago.';
  // The readme dragon eats from the same shelf, plus two things it shouldn't.
  const [apple,baguette,cherries,banana,carrot,broccoli,milk]=foods;
  const shelf={apple,baguette,cherries,banana,carrot,broccoli,milk,
    pizza:p=>{for(let row=0;row<11;row++)p('#ffd05c',-6+Math.ceil(row/2),-4+row,12-Math.ceil(row/2)*2,1);p('#c9823c',-7,-6,14,2);p('#eeb468',-6,-6,12,1);p('#d8432f',-4,-3,3,3);p('#d8432f',1,-2,3,3);p('#d8432f',-1,2,2,2);},
    donut:p=>{p.blob('#d99a55',0,0,7,6);p.blob('#ff8fbd',0,-1,6,5);p('#5a2f3c',-2,-2,4,3);for(const [x,y,color] of [[-5,-1,'#fff4a8'],[-2,-5,'#8fe3ff'],[2,-4,'#fff4a8'],[4,0,'#8fe3ff'],[-3,2,'#fff'],[1,2,'#fff4a8']])p(color,x,y,2,1);}
  };
  // A trimmed copy, so each bite starts at the food's real edge.
  function snack(name) {
    const {image}=sprite(28,20,shelf[name]),{width,height}=image,{data}=image.getContext('2d').getImageData(0,0,width,height);
    let left=width,right=0,top=height,bottom=0;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(data[(y*width+x)*4+3]){left=Math.min(left,x);right=Math.max(right,x+1);top=Math.min(top,y);bottom=Math.max(bottom,y+1);}
    const copy=canvas(right-left,bottom-top);
    copy.getContext('2d').drawImage(image,-left,-top);
    return copy;
  }
  window.Cartwars={draw,ending,snack};
})();
