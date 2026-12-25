// Small, browser-local discoveries. Commands are a fixed vocabulary, never code.
(() => {
  'use strict';
  const letters = {
    dune: {number:'01',subject:'To the room beneath the bells',paragraphs:[
      'The city has gone quiet. There is sand in the window track again, and one light still burning on the other side of the dark.',
      'I have been collecting unfinished things. A sentence. A small machine. A place to put everything I thought I had forgotten.',
      'If this reaches you, leave your lamp on. I will know there is somewhere for the next idea to land.'
    ],signature:'— the room above the dunes'},
    keep: {number:'02',subject:'To the room above the dunes',paragraphs:[
      'Your letter arrived between the last bell and the first bird. The little creature by the desk slept through both.',
      'I do not think unfinished things are lost. Sometimes they are only waiting for someone to open the right window.',
      'The lamp is on. Send the sentence. Bring the small machine. There is room here for whatever you make next.'
    ],signature:'— the room beneath the bells'},
    coda: {number:'',subject:'No return address',paragraphs:['No correspondence here. Look for the blue notes.'],signature:'— loose pages'}
  };
  // Ten scenery markers reveal random notes from the curated collection.
  const noteSpots = [
    {scene:'city',x:78.5,y:47.8},
    {scene:'city',x:64.1,y:55.2},
    {scene:'city',x:70.1,y:73.5},
    {scene:'city',x:53.6,y:79.1},
    {scene:'city',x:93.6,y:79.4},
    {scene:'room',x:8.8,y:11.2},
    {scene:'room',x:31.9,y:45.1},
    {scene:'room',x:53.1,y:60.4},
    {scene:'room',x:88.3,y:45},
    {scene:'room',x:95,y:14}
  ];
  const gameNotes = typeof module === 'object' && module.exports ? require('./notes.js') : window.PORTFOLIO_NOTES;
  // Each pair draws from the supplied notes. The questions are original.
  const echoes = [
    [9,76,'If the reply arrives after you leave, did you still have a conversation?'],
    [23,46,'How far back would you have to stand to see the shape of your own life?'],
    [51,66,'When a door stays shut, why do we assume somebody meant it to open?'],
    [28,61,'What would you write here if you knew exactly one stranger would read it?'],
    [78,63,'How many voices can one person leave in an empty room?'],
    [47,75,'If you could leave a note anywhere in the real world, where would you put it?']
  ];
  function notesContent() {
    return `<section class="guide-reader inset" aria-label="Messages in the dark">
      <div class="guide-header">
        <div class="guide-tabs" role="group" aria-label="Reading mode">
          <button type="button" data-reading="echoes">Echoes</button>
          <button type="button" data-reading="notes">All ${gameNotes.length} notes</button>
        </div>
        <button type="button" class="guide-random" title="Choose a random entry">Shuffle</button>
      </div>
      <div class="guide-sky" role="group" aria-label="Choose an echo">
        ${echoes.map(([first],i)=>`<button type="button" data-echo="${i}" aria-label="Echo ${i+1}"><span aria-hidden="true">✦</span></button>`).join('')}
      </div>
      <article class="guide-lines" aria-live="polite" aria-atomic="true">
        <div><span id="found-note-location"></span><blockquote id="found-note-text"></blockquote></div>
        <div class="guide-response"><span></span><blockquote></blockquote></div>
        <p class="guide-question"></p>
      </article>
      <nav class="note-navigation" aria-label="Browse notes">
        <button type="button" data-note-step="-1" aria-label="Previous entry">←</button>
        <select id="note-select" aria-label="Jump to entry"></select>
        <span class="notes-total"></span>
        <button type="button" data-note-step="1" aria-label="Next entry">→</button>
      </nav>
      <details class="coda-intro">
        <summary>About The Beginner’s Guide</summary>
        <p>The Beginner’s Guide is one of my favorite games. Davey Wreden walks you through a collection of unfinished games by a developer named Coda. The more he explains what Coda meant, the harder it gets to tell whose story you’re hearing.</p>
        <p>Echoes pairs notes from the game’s cavern as if two strangers were talking. The questions underneath are new. You can also read each note on its own.</p>
        <a href="https://www.thebeginnersgui.de/" target="_blank" rel="noopener noreferrer">Visit the game ↗</a>
        <a href="https://the-beginners-guide.fandom.com/wiki/Notes" target="_blank" rel="noopener noreferrer">Notes source ↗</a>
      </details>
    </section>`;
  }
  function parseCommand(value) {
    const [name = '', ...args] = value.trim().toLowerCase().split(/\s+/);
    return {name,args};
  }
  function terminalContent() {
    return `<div class="terminal-screen"><div id="terminal-output" class="terminal-output" role="log" aria-label="Terminal output" aria-live="polite" aria-relevant="additions"></div><form id="terminal-form" class="terminal-form"><label for="terminal-input" id="terminal-prompt">dune:~$</label><input id="terminal-input" aria-label="Terminal command" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120"><button type="submit" class="terminal-enter" aria-label="Run command">↵</button></form><p class="terminal-hint">Type help for commands. ↑ / ↓ for history.</p></div><div class="window-status"><span>local session</span></div>`;
  }
  function letterContent() {
    return `<div class="notepad-toolbar"><span>Unsent correspondence</span><span id="letter-number"></span></div><article class="letter-paper inset"><p class="letter-subject" id="letter-subject"></p><div id="letter-body"></div><p class="letter-signature" id="letter-signature"></p><p class="letter-clue">This file feels different somewhere else.</p></article><div class="window-status"><span id="letter-discovery">one file / two places</span><span>unsent.txt</span></div>`;
  }
  // Load Cuelume only after the visitor clicks Music or the speaker. One cue per action, even
  // when a click also opens a window or changes the view.
  function setupChimes() {
    const speaker = document.querySelector('#chimes');
    // Match short clicks to the player controls. The longer chimes and
    // navigation sweeps need less gain to sound about as loud.
    const levels = {tap:.56, type:.50, select:.74, toggle:.76, open:.55, close:.55, navigate:.40, ready:.38, success:.38};
    let cues, enabled = false, lastSound = -Infinity;
    if (!window.AudioContext) speaker.hidden = true;
    function ring(name, level, options) {
      if (!enabled || !cues || document.hidden) return;
      // The tray speaker is independent of music mute. Raise the clicks
      // with the playing track, even when its window is minimized.
      const music = document.querySelector('#window-music.playing .deck-volume input')?.valueAsNumber || 0;
      cues.play(name, {theme:'bubble', emphasis:'normal', ...options, volume:Math.min(1, level * (1 + .8 * music/100))});
    }
    function sound(name, direction) {
      const now = performance.now();
      // Merge duplicate events from one action. Cuelume softens repeated taps.
      if (now-lastSound < 65) return;
      lastSound = now;
      ring(name, levels[name], {direction});
    }
    // The dragon borrows the crunchier mechanical cues. Fire layers a few at once.
    const dragonCues = {
      toss:[['navigate',.28]],
      land:[['tap',.3,{theme:'mech'}]],
      chomp:[['type',.48,{theme:'mech',emphasis:'strong'}]],
      heart:[['success',.3]],
      inhale:[['count',.7,{duration:700,emphasis:'strong'}]],
      blast:[['navigate',.9,{theme:'mech',emphasis:'strong'}],['close',.6,{emphasis:'strong'}],['loading',1,{theme:'mech',emphasis:'strong'}]],
      burst:[['error',.5,{theme:'mech',emphasis:'strong'}]],
      puff:[['open',.3,{theme:'mech'}]]
    };
    document.addEventListener('portfolio:dragon', ({detail}) => {
      for (const [name,level,options] of dragonCues[detail]) ring(name, level, options);
    });
    async function setSounds(on) {
      if (speaker.hidden) return;
      enabled = on;
      speaker.setAttribute('aria-pressed',String(enabled));
      speaker.title = enabled ? 'Turn off desktop sounds' : 'Turn on desktop sounds';
      if (!enabled) { cues?.setEnabled(false); return; }
      try {
        cues ??= await import('./vendor/cuelume.js?v=0.2.10');
        cues.setEnabled(enabled);
        sound('ready');
      } catch {
        enabled = false;
        speaker.setAttribute('aria-pressed','false');
        speaker.title = 'Turn on desktop sounds';
        document.querySelector('#desktop-status').textContent = 'Desktop sounds unavailable';
      }
    }
    speaker.addEventListener('click', () => setSounds(!enabled));
    document.addEventListener('portfolio:window-open', ({detail}) => {
      // A direct link or history navigation must stay quiet.
      if (detail.id==='music' && detail.launched) setSounds(true);
      else sound(detail.id === 'notes' ? 'ready' : 'open');
    });
    document.addEventListener('portfolio:enter-room', () => sound('navigate'));
    document.addEventListener('portfolio:exit-room', () => sound('navigate','back'));
    document.addEventListener('change', ({target}) => {
      if (target.matches('input[type=checkbox],input[type=radio]')) sound('toggle',target.checked?'forward':'back');
      // A single tick when a drag finishes, including volume and seek.
      else if (target.matches('select,input[type=range]')) sound('select');
    });
    document.addEventListener('pointerdown', ({target}) => {
      if (enabled && target.closest('[data-game-key]:enabled')) sound('type');
    });
    document.addEventListener('dblclick', ({target}) => {
      if (target.closest('.window-titlebar') && !target.closest('button')) sound('toggle');
    });
    document.addEventListener('keydown', event => {
      if (enabled && !event.repeat && ['ArrowLeft','ArrowRight'].includes(event.key) && event.target.closest('.television')) {
        sound('select',event.key==='ArrowLeft'?'back':'forward');
      }
    });
    document.addEventListener('click', event => {
      // Play, mute and other controls can replace the clicked SVG before
      // the click bubbles. The event path still contains the original button.
      const el = event.composedPath().find(node => node.matches?.('button, a[href], summary, [role="button"]'));
      if (!el || el === speaker || el.disabled || el.matches('[aria-disabled=true]')) return;
      if (el.matches('[data-task=music]') || (!enabled && el.matches('[data-player=play],.record,[data-track]'))) {
        setSounds(true);
        return;
      }
      // The dragon makes its own noises.
      if (!enabled || el.matches('.dragon-pet')) return;
      // Arcade buttons act on pointerdown. Keyboard clicks have no pointer.
      if (el.matches('[data-game-key]')) {
        if (event.detail===0) sound('type');
        return;
      }
      if (el.matches('[data-control=close],[data-window-close]')) sound('close');
      else if (el.matches('[data-control=minimize],[data-window-minimize]')) sound('navigate','back');
      else if (el.matches('[data-scene-step],[data-note-step]')) sound('navigate',Number(el.dataset.sceneStep || el.dataset.noteStep)<0?'back':'forward');
      else if (el.matches('[data-tune],[data-player=prev],[data-player=next],[data-player=back],[data-player=ahead]')) {
        sound('select',el.matches('[data-tune="-1"],[data-player=prev],[data-player=back]')?'back':'forward');
      }
      else if (el.matches('[data-theme-choice],.task-button,[data-track],[data-playlist]')) sound('select');
      else if (el.matches('#start-button')) sound(el.getAttribute('aria-expanded')==='true'?'open':'close');
      else if (el.matches('summary,[aria-pressed],[data-control=maximize],#show-desktop')) sound('toggle');
      else if (el.matches('a')) sound('navigate');
      else sound('tap');
    });
    return sound;
  }

  function init({open,close,projectList}) {
    const root = document.documentElement;
    const input = document.querySelector('#terminal-input');
    const output = document.querySelector('#terminal-output');
    const lampButton = document.querySelector('#desk-lamp');
    const exitButton = document.querySelector('#scene-exit');
    const history = []; let historyIndex = 0, draft = '';
    let lamp = {dune:true,keep:true,coda:true};
    let lampScene = null, lampHintTimer, reveals = [];
    const found = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem('portfolio-lamps-v1'));
      for (const theme of ['dune','keep','coda']) if (typeof saved?.[theme] === 'boolean') lamp[theme] = saved[theme];
    } catch { /* Storage is optional. */ }
    const currentTheme = () => ['dune','keep','coda'].includes(root.dataset.theme) ? root.dataset.theme : 'dune';
    const play = setupChimes();
    // The cat delivers the file that can also be found via the terminal.
    const cat = document.querySelector('#courier');
    const speech = cat.querySelector('.cat-says');
    const replies = {
      dune: {city:'Sorry about the sand.', room:'Read it to me?'},
      keep: {city:'Royal mail. For you.', room:'Shh. The dragon’s asleep.'},
      coda: {city:'Caught one!', room:'I saved your place.'}
    };
    let napTimer;
    function updateSpeech() {
      speech.textContent = cat.classList.contains('awake') ? replies[currentTheme()][root.dataset.wallpaperScene] : '';
    }
    function setAwake(awake) {
      clearTimeout(napTimer);
      cat.classList.toggle('awake', awake);
      updateSpeech();
      cat.title = awake ? (currentTheme() === 'coda' ? 'Read a blue note' : 'Open unsent.txt') : 'Wake the cat';
      cat.setAttribute('aria-label', cat.title);
      if (awake) napTimer = setTimeout(() => setAwake(false), 15000);
    }
    cat.addEventListener('click', () => {
      if (!cat.classList.contains('awake')) {
        setAwake(true);
        play('success');
        document.querySelector('#desktop-status').textContent = speech.textContent + ' ' + cat.title;
        return;
      }
      setAwake(false);
      if (currentTheme() === 'coda') {
        selectNote(Math.floor(Math.random() * gameNotes.length));
        open('notes');
      } else open('letter');
    });
    document.addEventListener('portfolio:theme', () => setAwake(false));
    function print(text,kind = '') {
      const line = document.createElement('p'); line.textContent = text; line.className = kind;
      output.append(line);
      while (output.children.length > 80) output.firstElementChild.remove();
      output.scrollTop = output.scrollHeight;
    }
    function syncLamp() {
      root.dataset.lampDune = lamp.dune ? 'on' : 'off';
      root.dataset.lampKeep = lamp.keep ? 'on' : 'off';
      root.dataset.lampCoda = lamp.coda ? 'on' : 'off';
      const indoors = root.dataset.wallpaperScene === 'room';
      const scene = `${currentTheme()}:${indoors}`;
      const sceneChanged = lampScene !== scene;
      const automatic = lampScene?.split(':')[0] === currentTheme() && root.dataset.wallpaperTransition === 'auto';
      const animateReveal = root.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      const revealDelay = animateReveal ? (automatic ? 1250 : 260) : 0;
      if (sceneChanged) {
        lampScene = scene; clearTimeout(lampHintTimer);
        // A mouse finds the hint by coming near the circle; touch has no hover, so it still flashes once per scene.
        if (!finePointer.matches) {
          for (const button of [lampButton,exitButton]) button.dataset.hint = 'visible';
          lampHintTimer = setTimeout(() => {
            for (const button of [lampButton,exitButton]) delete button.dataset.hint;
          },4500 + revealDelay);
        }
      }
      lampButton.hidden = false;
      if (indoors) lampButton.setAttribute('aria-pressed', String(lamp[currentTheme()]));
      else lampButton.removeAttribute('aria-pressed');
      const label = indoors ? `Turn desk lamp ${lamp[currentTheme()] ? 'off' : 'on'}` : 'Enter the room';
      lampButton.setAttribute('aria-label',label); lampButton.title = label;
      const hint = lampButton.querySelector('.lamp-hint');
      const action = finePointer.matches ? 'click' : 'tap';
      hint.textContent = indoors ? `${action} lamp` : 'enter';
      hint.style.setProperty('--hint-shift','0px');
      const bounds = document.querySelector('#workspace').getBoundingClientRect();
      const hit = lampButton.getBoundingClientRect();
      lampButton.hidden = hit.right <= bounds.left || hit.left >= bounds.right || hit.bottom <= bounds.top || hit.top >= bounds.bottom;
      if (!lampButton.hidden) {
        const hintBounds = hint.getBoundingClientRect();
        const shift = Math.max(bounds.left + 8 - hintBounds.left, Math.min(0,bounds.right - 8 - hintBounds.right));
        hint.style.setProperty('--hint-shift',`${shift / window.PortfolioZoom()}px`);
      }
      syncExit(indoors,bounds);
      if (sceneChanged) {
        reveals.forEach(animation => animation.cancel());
        // The target moves with the incoming artwork; reveal it after that
        // scene becomes legible, rather than flashing over the outgoing one.
        reveals = !animateReveal ? [] : [lampButton,exitButton].filter(button => !button.hidden).map(button => button.animate(
          [{opacity:0},{opacity:1}],
          {duration:automatic ? 500 : 360,delay:revealDelay,fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'}
        ));
      }
      if (lampButton.hidden && document.activeElement === lampButton) document.querySelector('#start-button').focus({preventScroll:true});
      syncHintReach();
      if (exitButton.dataset.hint) wakeExit();
    }
    // The outline scales with the artwork. Only its label needs placing: just above the sill,
    // centered on however much of the window this viewport's crop leaves on screen.
    function syncExit(indoors,bounds) {
      const focused = document.activeElement === exitButton;
      exitButton.hidden = !indoors;
      if (indoors) {
        const area = exitButton.querySelector(`.exit-${currentTheme()} .exit-area`).getBoundingClientRect();
        const left = Math.max(area.left,bounds.left), right = Math.min(area.right,bounds.right);
        const top = Math.max(area.top,bounds.top), bottom = Math.min(area.bottom,bounds.bottom);
        const zoom = window.PortfolioZoom();
        exitButton.hidden = right - left < 24 * zoom || bottom - top < 24 * zoom;
        if (!exitButton.hidden) {
          const plane = exitButton.getBoundingClientRect();
          exitButton.style.setProperty('--exit-x',`${((left + right) / 2 - plane.left) / zoom}px`);
          exitButton.style.setProperty('--exit-y',`${(bottom - plane.top) / zoom}px`);
        }
      }
      if (focused && exitButton.hidden) (lampButton.hidden ? document.querySelector('#start-button') : lampButton).focus({preventScroll:true});
    }
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    // Distance from the circle's edge, in px, at which its hint appears.
    const HINT_REACH = 90;
    let pointer = null, pointerFrame = 0;
    function syncHintReach() {
      pointerFrame = 0;
      if (!pointer || lampButton.hidden) { delete lampButton.dataset.near; return; }
      const r = lampButton.getBoundingClientRect();
      const dx = Math.max(r.left - pointer.x, 0, pointer.x - r.right), dy = Math.max(r.top - pointer.y, 0, pointer.y - r.bottom);
      if (Math.hypot(dx,dy) <= HINT_REACH * window.PortfolioZoom()) lampButton.dataset.near = ''; else delete lampButton.dataset.near;
    }
    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      pointer = {x:event.clientX,y:event.clientY};
      pointerFrame ||= requestAnimationFrame(syncHintReach);
    }, {passive:true});
    // The window's dots ease into a slow crawl, coast to a stop, and glow warmest nearest the cursor.
    // Keyboard and touch have no cursor, so their light rests on the sill by the label.
    const CRAWL_SPEED = 4, CRAWL_EASE = .45, LIGHT_EASE = .12;
    const DASH_PERIOD = 3.75; // Matches stroke-dasharray, so wrapping the offset never shows.
    const exitArt = exitButton.querySelector('svg'), exitLamp = exitButton.querySelector('#exit-lamp');
    for (const line of exitButton.querySelectorAll('.exit-line')) {
      const lit = line.cloneNode(); lit.classList.add('exit-lit'); lit.style.stroke = 'url(#exit-lamp)';
      line.after(lit);
    }
    let exitFrame = 0, exitTime = 0, crawl = 0, crawlSpeed = 0, light = null;
    function wakeExit() {
      if (exitFrame || exitButton.hidden) return;
      exitTime = performance.now(); light = null;
      exitFrame = requestAnimationFrame(stepExit);
    }
    function stepExit(now) {
      exitFrame = 0;
      const elapsed = Math.min(.1,Math.max(0,(now - exitTime) / 1000)); exitTime = now;
      if (exitButton.hidden) { crawlSpeed = 0; return; }
      const active = exitButton.matches(':hover,:focus-visible,[data-hint=visible]'), moving = root.dataset.motion !== 'off';
      crawlSpeed = moving ? crawlSpeed + ((active ? CRAWL_SPEED : 0) - crawlSpeed) * (1 - Math.exp(-elapsed / CRAWL_EASE)) : 0;
      crawl = (crawl + crawlSpeed * elapsed) % DASH_PERIOD;
      exitButton.style.setProperty('--exit-crawl',`${-crawl}px`);
      if (active) {
        const art = exitArt.getBoundingClientRect(), zoom = window.PortfolioZoom();
        const byCursor = pointer && exitButton.matches(':hover');
        const x = byCursor ? pointer.x - art.left : parseFloat(exitButton.style.getPropertyValue('--exit-x')) * zoom;
        const y = byCursor ? pointer.y - art.top : parseFloat(exitButton.style.getPropertyValue('--exit-y')) * zoom;
        const target = {x:x / art.width * 1672, y:y / art.height * 941};
        const follow = light && moving ? 1 - Math.exp(-elapsed / LIGHT_EASE) : 1;
        light ??= target;
        light = {x:light.x + (target.x - light.x) * follow, y:light.y + (target.y - light.y) * follow};
        exitLamp.setAttribute('cx',light.x.toFixed(1)); exitLamp.setAttribute('cy',light.y.toFixed(1));
      }
      if (active || crawlSpeed > .05) exitFrame = requestAnimationFrame(stepExit); else crawlSpeed = 0;
    }
    for (const type of ['pointerover','focus']) exitButton.addEventListener(type,wakeExit);
    document.documentElement.addEventListener('mouseleave', () => { pointer = null; syncHintReach(); });
    // The border beam runs once as the desktop settles, then on a slow repeat, so the circle reads as
    // something to click without moving all the time.
    const BEAM_FIRST = 1600, BEAM_EVERY = 24000;
    function runBeam() {
      if (lampButton.hidden || document.hidden || root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      delete lampButton.dataset.beam; void lampButton.offsetWidth; lampButton.dataset.beam = '';
    }
    lampButton.addEventListener('animationend', event => { if (event.pseudoElement === '::after') delete lampButton.dataset.beam; });
    setTimeout(() => { runBeam(); setInterval(runBeam, BEAM_EVERY); }, BEAM_FIRST);
    function toggleLamp() {
      if (root.dataset.wallpaperScene !== 'room') return false;
      lamp[currentTheme()] = !lamp[currentTheme()];
      play('toggle',lamp[currentTheme()] ? 'forward' : 'back');
      try { localStorage.setItem('portfolio-lamps-v1',JSON.stringify(lamp)); } catch { /* Keep this session. */ }
      syncLamp();
      if (root.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const glow = lampButton.querySelector('.lamp-glow');
        glow.getAnimations().forEach(animation => animation.cancel());
        glow.animate([{opacity:.65},{opacity:0}],{duration:700,easing:'ease-out'});
      }
      document.querySelector('#desktop-status').textContent = `Desk lamp ${lamp[currentTheme()] ? 'on' : 'off'}.`;
      return true;
    }
    function updateLetter() {
      const letter = letters[currentTheme()];
      document.querySelector('#letter-number').textContent = letter.number ? `fragment ${letter.number} / 02` : 'loose pages';
      document.querySelector('#letter-subject').textContent = letter.subject;
      const body = document.querySelector('#letter-body'); body.replaceChildren();
      for (const text of letter.paragraphs) { const p = document.createElement('p'); p.textContent = text; body.append(p); }
      document.querySelector('#letter-signature').textContent = letter.signature;
      if (currentTheme() !== 'coda' && !document.querySelector('#window-letter').hidden) found.add(currentTheme());
      document.querySelector('#letter-discovery').textContent = found.size === 2 ? 'the reply was here all along' : 'one file / two places';
    }
    const worldNotes = document.querySelector('#world-notes');
    let selectedNote = 0;
    // Remove progress saved by earlier versions; reading is no longer tracked.
    try {
      localStorage.removeItem('portfolio-found-notes-v1');
      localStorage.removeItem('portfolio-found-notes-v2');
    } catch { /* Storage is optional. */ }
    const reader=document.querySelector('.guide-reader');
    const picker=reader.querySelector('#note-select');
    let paired=true, selectedEcho=0;
    const pad=n=>String(n).padStart(2,'0');
    function renderReading() {
      const index=paired?selectedEcho:selectedNote;
      const count=paired?echoes.length:gameNotes.length;
      const [first,second,question]=paired?echoes[index]:[index+1];
      reader.dataset.mode=paired?'echoes':'notes';
      for(const tab of reader.querySelectorAll('[data-reading]')) tab.setAttribute('aria-pressed',String(tab.dataset.reading===reader.dataset.mode));
      for(const star of reader.querySelectorAll('[data-echo]')) star.setAttribute('aria-pressed',String(paired && Number(star.dataset.echo)===selectedEcho));
      if (picker.length!==count) {
        picker.replaceChildren();
        for(let i=0;i<count;i++) picker.add(new Option((paired?'Echo ':'Note ')+pad(i+1),i));
      }
      picker.selectedIndex=index;
      reader.querySelector('.notes-total').textContent='of '+count;
      reader.querySelector('#found-note-location').textContent='Note '+pad(first);
      reader.querySelector('#found-note-text').textContent=gameNotes[first-1].text;
      reader.querySelector('.guide-response span').textContent=paired?'Note '+pad(second):'';
      reader.querySelector('.guide-response blockquote').textContent=paired?gameNotes[second-1].text:'';
      reader.querySelector('.guide-question').textContent=question||'';
      const lines=reader.querySelector('.guide-lines');
      if (root.dataset.motion==='on' && lines.offsetHeight) {
        lines.animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
      }
    }
    function selectNote(index) {
      if (!gameNotes[index]) return;
      paired=false;
      selectedNote=index;
      renderReading();
    }
    function changeReading(index) {
      if (paired) selectedEcho=index;
      else selectedNote=index;
      renderReading();
    }
    function stepReading(step) {
      const n=paired?echoes.length:gameNotes.length;
      changeReading(((paired?selectedEcho:selectedNote)+step+n)%n);
    }
    picker.onchange=()=>changeReading(picker.selectedIndex);
    for(const tab of reader.querySelectorAll('[data-reading]')) tab.onclick=()=>{
      paired=tab.dataset.reading==='echoes';
      renderReading();
    };
    for(const star of reader.querySelectorAll('[data-echo]')) star.onclick=()=>{
      paired=true;
      changeReading(Number(star.dataset.echo));
    };
    for(const button of reader.querySelectorAll('[data-note-step]')) button.onclick=()=>stepReading(Number(button.dataset.noteStep));
    reader.querySelector('.guide-random').onclick=()=>stepReading(1+Math.floor(Math.random()*((paired?echoes.length:gameNotes.length)-1)));
    reader.closest('.app-window').addEventListener('keydown',event=>{
      if (event.target===picker || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key==='ArrowRight'||event.key==='ArrowLeft') {
        event.preventDefault();
        reader.querySelector('[data-note-step="'+(event.key==='ArrowLeft'?-1:1)+'"]').click();
      }
    });
    reader.querySelector('details').ontoggle=event=>{
      if(event.target.open) reader.scrollTop=reader.scrollHeight;
    };
    noteSpots.forEach((note,index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'world-note';
      button.dataset.noteSpot = String(index); button.dataset.noteScene = note.scene;
      button.style.cssText = `left:${note.x}%;top:${note.y}%;`;
      button.setAttribute('aria-label',`Read a note at marker ${index+1}`);
      button.title = 'Read this note'; button.innerHTML = '<span class="note-glyph" aria-hidden="true">···</span>';
      button.addEventListener('click', () => {
        const choices = gameNotes.map((_,noteIndex) => noteIndex).filter(noteIndex => noteIndex % noteSpots.length === index);
        selectNote(choices[Math.floor(Math.random() * choices.length)]); open('notes');
      });
      worldNotes.append(button);
    });
    // A note behind a window, desktop icon or the edge of the scene can't
    // catch the light. Recheck at each glint as the user moves windows.
    let glintTimer, lastGlint;
    function sparkleNote() {
      lastGlint?.classList.remove('glint');
      const visible = [...worldNotes.querySelectorAll('button:not([hidden])')].filter(button => {
        const r = button.getBoundingClientRect();
        return button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
      });
      const choices = visible.length > 1 ? visible.filter(button => button !== lastGlint) : visible;
      lastGlint = choices[Math.floor(Math.random()*choices.length)];
      lastGlint?.classList.add('glint');
      glintTimer = setTimeout(sparkleNote, 3400 + Math.random()*3600);
    }
    function syncSparkles() {
      clearTimeout(glintTimer);
      lastGlint?.classList.remove('glint');
      if (!worldNotes.hidden && root.dataset.motion === 'on' && !document.hidden) {
        glintTimer = setTimeout(sparkleNote, 1600 + Math.random()*1200);
      }
    }
    new MutationObserver(syncSparkles).observe(root,{attributeFilter:['data-motion','data-motion-paused']});
    function syncWorldNotes() {
      const active = currentTheme() === 'coda';
      worldNotes.hidden = !active;
      worldNotes.querySelectorAll('button').forEach(button => {
        const hidden = !active || button.dataset.noteScene !== root.dataset.wallpaperScene;
        if (hidden && document.activeElement === button) document.querySelector('#start-button').focus();
        button.hidden = hidden;
      });
      syncSparkles();
    }
    renderReading();
    function syncTheme() {
      document.querySelector('#terminal-prompt').textContent = `${currentTheme()}:~$`;
      updateLetter(); syncLamp(); syncWorldNotes();
    }
    function enterCoda(event) {
      const rect = (event?.currentTarget || input).getBoundingClientRect();
      window.PortfolioTheme.unlockCoda({x:rect.x,y:rect.y,width:rect.width,height:rect.height});
      document.querySelector('#desktop-status').textContent = 'Coda discovered. Click the blue notes.';
    }
    // The launcher stays on the Coda desktop as the way back into the notes; only the first click travels.
    document.querySelector('#coda-launcher').addEventListener('click', event => {
      if (currentTheme() !== 'coda') enterCoda(event);
      paired=true;
      renderReading();
      open('notes');
    });
    function run(raw) {
      const {name,args} = parseCommand(raw);
      if (!name) return;
      print(`${currentTheme()}:~$ ${raw}`, 'terminal-command');
      switch (name) {
        case 'help': print('whoami       the person behind this desktop\nprojects     things taking shape\nopen <id>    open a project folder\nletter       a file left behind\ncoda         open The Beginner’s Guide.exe\nnotes        read the messages after discovery\ntheme <name> travel: dune, keep, or coda\nlamp         switch the indoor desk lamp\nclear        a fresh page\nexit         back to the desktop'); break;
        case 'whoami': print('Daniel Peterson\nWebsites & independent projects.'); break;
        case 'projects': print(projectList.map(p => `${p.id} — ${p.name}`).join('\n') + '\nUse open <id> to take a look.'); break;
        case 'open': {
          const project = projectList.find(p => p.id.toLowerCase() === args[0]);
          if (project) open(project.id,true); else print('Try projects to see the available folder IDs.');
          break;
        }
        case 'coda':
        case 'coda.exe': enterCoda(); print('Coda is now in your theme list. Click the blue notes.'); break;
        case 'notes':
          if (root.dataset.codaUnlocked === 'true') open('notes');
          else print('Type coda to unlock the notes.');
          break;
        case 'letter': open('letter'); updateLetter(); break;
        case 'theme':
          if (args.length === 1 && ['dune','keep','coda'].includes(args[0])) {
            if (args[0] === 'coda') enterCoda();
            else document.querySelector(`.desktop-topbar [data-theme-choice="${args[0]}"]`).click();
            print(`Theme: ${args[0]}.`);
          } else print('Usage: theme dune | theme keep | theme coda');
          break;
        case 'lamp': if (toggleLamp()) print(lamp[currentTheme()] ? 'Lamp on.' : 'Lamp off.'); else print('The lamp is indoors. Use the chevrons to step inside.'); break;
        case 'clear': output.replaceChildren(); break;
        case 'exit': close('terminal'); break;
        default: print(`Unknown command: ${name}. Try help.`);
      }
    }
    document.querySelector('#terminal-form').addEventListener('submit', event => {
      event.preventDefault(); const raw = input.value.trim(); input.value = ''; draft = '';
      if (raw) { history.push(raw); if (history.length > 30) history.shift(); }
      historyIndex = history.length; run(raw);
    });
    input.addEventListener('keydown', event => {
      if (!['ArrowUp','ArrowDown'].includes(event.key) || !history.length) return;
      event.preventDefault(); if (historyIndex === history.length) draft = input.value;
      historyIndex = Math.max(0,Math.min(history.length,historyIndex + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = historyIndex === history.length ? draft : history[historyIndex];
    });
    window.addEventListener('resize',syncLamp);
    // Browser chrome can resize the visible wallpaper without a window resize.
    new ResizeObserver(syncLamp).observe(document.querySelector('#scene-interactions'));
    lampButton.addEventListener('click', () => {
      if (root.dataset.wallpaperScene === 'room') toggleLamp();
      else {
        document.dispatchEvent(new CustomEvent('portfolio:enter-room'));
        document.querySelector('#desktop-status').textContent = 'Stepped inside.';
      }
    });
    exitButton.addEventListener('click', event => {
      // The second half of a double-click on "enter" can land on the window that just appeared.
      if (event.detail > 1) return;
      document.dispatchEvent(new CustomEvent('portfolio:exit-room'));
      document.querySelector('#desktop-status').textContent = 'Stepped outside.';
    });
    document.addEventListener('portfolio:theme', syncTheme);
    document.addEventListener('portfolio:window-open', event => {
      if (event.detail.id === 'letter') updateLetter();
      if (event.detail.id === 'notes') reader.scrollTop=0;
      if (event.detail.id === 'terminal') input.focus({preventScroll:true});
    });
    new MutationObserver(() => { syncLamp(); syncWorldNotes(); updateSpeech(); }).observe(root,{attributes:true,attributeFilter:['data-wallpaper-scene']});
    new MutationObserver(updateLetter).observe(document.querySelector('#window-letter'),{attributes:true,attributeFilter:['hidden']});
    print('NIGHT SHIFT','terminal-welcome');
    syncTheme();
  }
  const api = {parseCommand,letters,gameNotes,terminalContent,letterContent,notesContent,init};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.PortfolioSecrets = api;
})();
