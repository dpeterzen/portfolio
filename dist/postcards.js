// A souvenir of the current world. Only the wallpaper and the caption go on the print.
(() => {
  'use strict';
  const places = {
    dune: {
      name:'Dune', ink:'#99412a', paper:'#fff0ce', stamp:'#f4aa56',
      city:['.dune-city','One window is still awake.'],
      room:['.dune-room','The little green dragon got the warm spot.'],
      motif:[
        '  ##      ##  ',
        '  ###    ###  ',
        '  ##########  ',
        ' ############ ',
        ' ##..####..## ',
        ' ##..####..## ',
        ' ############ ',
        '  ###....###  ',
        '   ########   '
      ]
    },
    keep: {
      name:'Keep', ink:'#263f73', paper:'#fff3db', stamp:'#9bbfee',
      city:['.keep-city','Meet me on the bridge after the last bell.'],
      room:['.keep-room','Type quietly. The dragon just fell asleep.'],
      motif:[
        '   #      #   ',
        '  ###    ###  ',
        ' #####  ##### ',
        '  ###    ###  ',
        '  #.# ## #.#  ',
        '  ##########  ',
        '  ####..####  ',
        '  ###....###  ',
        '  ###....###  ',
        ' ############ '
      ]
    },
    coda: {
      name:'Coda', ink:'#18544e', paper:'#f7f4d9', stamp:'#8bd7d2',
      city:['.notes-city','Who put the lamppost here?'],
      room:['.notes-room','I left a note where the story ends.'],
      motif:[
        '      ##      ',
        '     ####     ',
        '   ########   ',
        '    #....#    ',
        '    #....#    ',
        '     ####     ',
        '      ##      ',
        '      ##      ',
        '      ##      ',
        '     ####     '
      ]
    }
  };

  function content() {
    return `<div class="print-tray">
      <canvas width="1800" height="1240" role="img" aria-label="Postcard preview"></canvas>
      <span class="print-progress" role="status"></span>
    </div>
    <div class="camera-footer">
      <label for="caption">Message</label>
      <input type="text" class="inset" id="caption" maxlength="48" autocomplete="off">
      <button class="raised" type="button" id="retake" title="Take a new photo of the current scene">Retake</button>
      <button class="raised" type="button" id="save-print" disabled>Save PNG ↓</button>
    </div>`;
  }

  function postmark(ctx, place, date) {
    ctx.save();
    ctx.translate(1598,1100);
    ctx.rotate(.065);
    ctx.fillStyle = place.ink;
    ctx.fillRect(-93,-88,186,176);
    ctx.fillStyle = place.paper;
    for(let i=-80;i<=80;i+=16) {
      for(const side of [-1,1]) {
        ctx.beginPath();
        ctx.arc(i,88*side,4,0,Math.PI*2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(93*side,i,4,0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.fillStyle = place.stamp;
    ctx.fillRect(-81,-76,162,152);
    place.motif.forEach((row,y) => [...row].forEach((pixel,x) => {
      if (pixel===' ') return;
      ctx.fillStyle = pixel==='#' ? place.ink : place.paper;
      ctx.fillRect((x-7)*11,(y-5)*11,11,11);
    }));
    ctx.restore();

    ctx.save();
    ctx.translate(1410,1090);
    ctx.rotate(-.16);
    ctx.strokeStyle = ctx.fillStyle = place.ink;
    ctx.globalAlpha = .77;
    ctx.lineWidth=4;
    for(const radius of [91,82]) {
      ctx.beginPath();
      ctx.arc(0,0,radius,0,Math.PI*2);
      ctx.stroke();
    }
    for(const y of [-22,0,22]) {
      ctx.beginPath();
      ctx.moveTo(90,y);
      ctx.bezierCurveTo(146,y-33,168,y+27,225,y);
      ctx.stroke();
    }
    ctx.textAlign='center';
    ctx.font='600 22px "IBM Plex Mono",monospace';
    ctx.fillText('POST',0,-37);
    ctx.fillText(date.toLocaleDateString('en-GB',{day:'2-digit',month:'short'}).toUpperCase(),0,4);
    ctx.fillText(date.getFullYear(),0,36);
    ctx.restore();
  }

  function init() {
    const camera = document.querySelector('#window-camera');
    const canvas = camera.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const caption = camera.querySelector('#caption');
    const save = camera.querySelector('#save-print');
    const progress = camera.querySelector('.print-progress');
    let print = null, sequence = 0;

    function drawCaption() {
      if (!print) return;
      const {place} = print;
      ctx.fillStyle = place.paper;
      ctx.fillRect(60,1098,1230,76);
      ctx.fillStyle = place.ink;
      ctx.font='500 44px "IBM Plex Mono",monospace';
      ctx.fillText(caption.value,72,1152,1200);
      canvas.setAttribute('aria-label',`Greetings from ${place.name}. ${caption.value}`);
    }

    async function capture() {
      const id = ++sequence;
      const root = document.documentElement;
      const {theme,wallpaperScene:scene} = root.dataset;
      const place = places[theme];
      const [selector,message] = place[scene];
      const frame = document.querySelector(selector);
      const dim = frame.querySelector('.room-light') && document.querySelector('#desk-lamp').getAttribute('aria-pressed')==='false';
      const date = new Date();
      const photo = new Image();
      // Use the URL already chosen by the wallpaper CSS, including its cache version.
      photo.src = getComputedStyle(frame).backgroundImage.slice(5,-2);
      save.disabled = caption.disabled = true;
      progress.textContent = 'Developing…';
      canvas.hidden = true;
      try {
        await Promise.all([photo.decode(), document.fonts.ready]);
        if (sequence !== id) return;
        print = {theme,scene,place};
        ctx.fillStyle = place.paper;
        ctx.fillRect(0,0,1800,1240);
        ctx.drawImage(photo,64,52,1672,941);
        if (dim) {
          const x = 64+1672*({dune:.732,keep:.78,coda:.866})[theme];
          const shade = ctx.createRadialGradient(x,655,18,x,655,500);
          shade.addColorStop(0,'#0a102000');
          shade.addColorStop(1,'#0a10208c');
          ctx.fillStyle = shade;
          ctx.fillRect(64,52,1672,941);
        }
        ctx.fillStyle = place.ink;
        ctx.font = '600 76px "Pixelify Sans",monospace';
        ctx.fillText(`Greetings from ${place.name}`,68,1080);
        ctx.font = '500 27px "IBM Plex Mono",monospace';
        ctx.fillText('danimal-dev.com',65,1202);
        ctx.fillRect(346,1190,1389,3);
        postmark(ctx,place,date);
        caption.value = message;
        drawCaption();
        canvas.hidden = save.disabled = caption.disabled = false;
        progress.textContent = '';
      } catch {
        if (sequence === id) progress.textContent = 'Couldn’t load the scene. Try Retake.';
      }
    }
    caption.addEventListener('input',drawCaption);
    camera.querySelector('#retake').addEventListener('click', capture);
    document.addEventListener('portfolio:window-open', event => {
      if (event.detail.id === 'camera') capture();
    });
    save.addEventListener('click', () => {
      const filename = `postcard-${print.theme}-${print.scene}.png`;
      canvas.toBlob(blob => {
        if (!blob) { progress.textContent='Couldn’t save this photo.'; return; }
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      });
    });
  }

  window.PortfolioPostcards = {content,init};
})();
