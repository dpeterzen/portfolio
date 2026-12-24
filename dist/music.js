// Loaded on the first visit to Music. Only Play assigns an audio source.
import {createVisualizer} from './visualizer.js?v=4';
import {sleeve} from './sleeves.js?v=2';
import {createScrubber} from './scrubber.js?v=2';
import {playlistFor,nextInQueue} from './playlist.js';

const pad = n => String(n).padStart(2,'0');
const time = t => Math.floor(t/60) + ':' + pad(Math.floor(t%60));
const glyphs = {
  prev:'M2 3h3v14H2z M17 3v14L6 10z', next:'M15 3h3v14h-3z M3 3v14l11-7z',
  play:'M5 2v16l12-8z', pause:'M4 3h4v14H4zm8 0h4v14h-4z',
  volume:'M1 7h4l5-5v16l-5-5H1z M12 6h2v8h-2z M16 4h2v12h-2z',
  muted:'M1 7h4l5-5v16l-5-5H1z M12 8h7v3h-7z',
  expand:'M2 2h6v2H4v4H2zm10 0h6v6h-2V4h-4zM2 12h2v4h4v2H2zm10 4h4v-4h2v6h-6z',
  collapse:'M6 2h2v6H2V6h4zm6 0h2v4h4v2h-6zM2 12h6v6H6v-4H2zm10 0h6v2h-4v4h-2z'
};
const icon = name => '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+glyphs[name]+'"/></svg>';
const button = (action,label,body=icon(action)) => '<button class="raised" type="button" data-player="'+action+'" title="'+label+'" aria-label="'+label+'">'+body+'</button>';

export async function createPlayer(box) {
  const style = document.createElement('link');
  style.rel='stylesheet';
  style.href='music.css?v=6';
  // Measure the display only after the canvas has its CSS dimensions.
  await new Promise((resolve,reject)=>{
    style.onload=resolve;
    style.onerror=()=>{style.remove();reject(new Error('Music styles unavailable'));};
    document.head.append(style);
  });
  const root = document.documentElement;
  const tray = document.querySelector('#tape');
  const panel = box.querySelector('.window-content');
  panel.innerHTML = `
    <div class="deck-layout">
    <div class="deck-screen inset vinyl-on">
      <div class="deck-art">
        <canvas aria-hidden="true"></canvas>
        ${button('scene','Next visualizer','')}
        ${button('vinyl','Show vinyl record','<span aria-hidden="true"></span>')}
        ${button('expand','Expand visualizer')}
      </div>
      <div class="deck-strip">
      <div class="turntable">
        <button type="button" class="record">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="19" fill="var(--label)"/>
            <path fill="#392435" d="M7 25V7h4v2h3v2h12V9h3V7h4v18h-4v5h-8v-2h-2v2h-8v-5z"/>
            <path fill="#ffad58" d="M9 23V10h2v2h3v1h12v-1h3v-2h2v13h-4v2H13v-2z"/>
            <path fill="#b85237" d="M16 13h2v3h-2zm6 0h2v3h-2z"/>
            <path fill="#fff2cc" d="M14 22h4v-2h4v2h4v4H14zM12 26h6v3h-6zm10 0h6v3h-6z"/>
            <path fill="#392435" d="M11 18h6v2h-6zm12 0h6v2h-6z"/>
            <circle cx="20" cy="20" r="1.75" fill="#ffaf9d" stroke="#392435" stroke-width="1.5"/>
          </svg>
        </button>
        <svg class="tonearm" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="90" cy="10" r="8" fill="#383755" stroke="#9899af" stroke-width="2"/>
          <g><path d="M90 10V46L80 60" fill="none" stroke="#16162a" stroke-width="6"/>
          <path d="M90 10V46L80 60" fill="none" stroke="#fff3d9" stroke-width="3"/>
          <path d="M80 54l6 5-7 9-6-5z" fill="var(--label)" stroke="#191731" stroke-width="1.5"/>
          <circle cx="90" cy="10" r="3" fill="#c4c2cd"/></g>
        </svg>
      </div>
      <div class="deck-display"><span class="deck-state"></span><span class="deck-title" aria-live="polite"></span></div>
      <span class="deck-tempo"></span>
      <div class="deck-timeline">
        <div class="wave-seek">
          <svg aria-hidden="true" preserveAspectRatio="none"><path/><path/></svg>
          <input type="range" value="0" min="0" step=".1" aria-label="Seek">
          <span class="cue-time" aria-hidden="true"></span>
        </div>
        <span class="rolling-time" aria-hidden="true"></span><span class="time-left"></span>
      </div>
      </div>
    </div>
    <div class="deck-controls">
      ${button('prev','Previous track')}${button('back','Back 5 seconds','−5')}
      ${button('play','Play')}${button('ahead','Forward 5 seconds','+5')}${button('next','Next track')}
      <div class="deck-volume">${button('volume','Mute music')}<input type="range" aria-label="Music volume" min="0" max="100" value="24"></div>
      ${button('mini','Mini player','Mini')}
    </div>
    <div class="deck-sidebar">
      <div class="deck-library inset">
        <div class="deck-heading">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M0 2h8v2H0zm0 4h8v2H0zm0 4h5v2H0zm10-9h2v1h2v1h2v4h-2V6h-2v7h-1v1H7v-1H6v-2h1v-1h3z"/></svg>
          <strong>Playlist</strong>
          <div class="playlist-switch" role="group" aria-label="Choose playlist">
            <button type="button" data-playlist="main">Main</button>
            <button type="button" data-playlist="coda">Coda</button>
          </div>
          <span></span>
        </div>
        <div class="deck-list" role="group" aria-label="Playlist"></div>
      </div>
      <div class="deck-files">
        ${button('files','Add audio files from this device','+ Add files')}
        <input type="file" multiple accept="audio/*" hidden>
        <span>Local files only</span>
      </div>
    </div>
    </div>`;
  const find = selector => panel.querySelector(selector);
  const control = name => find('[data-player="'+name+'"]');
  const list = find('.deck-list'), title = find('.deck-title'), status = find('.deck-state');
  const screen = find('.deck-screen'), record = find('.record'), clock = find('.rolling-time');
  const seek = find('.deck-timeline input'), volume = find('.deck-volume input'), files = find('input[type=file]');
  const scrubber=createScrubber(seek,time);
  const remaining=find('.time-left');
  const localFiles = [];
  let tracks, playlist='main';
  const audio = new Audio();
  audio.preload = 'none';
  const visualizer = createVisualizer(find('canvas'),control('scene'));
  let current, loaded, context, gain, analyser, wasOpen = false;
  let position = 0, error = '', playing = false, lastVolume = volume.valueAsNumber;

  function updateButton(name,label,body) {
    const el=control(name);
    el.title=label;
    el.setAttribute('aria-label',label);
    el.innerHTML=body;
  }
  function showQueue() {
    tracks=playlistFor(playlist,root.dataset.codaUnlocked==='true').concat(localFiles);
    for (const choice of panel.querySelectorAll('[data-playlist]')) {
      choice.setAttribute('aria-pressed',String(choice.dataset.playlist===playlist));
    }
    list.replaceChildren();
    find('.deck-heading span').textContent=tracks.length+' tracks';
    tracks.forEach((track,index) => {
      const row = document.createElement('div');
      row.className='deck-row';
      const item=document.createElement('button');
      item.type='button';
      item.dataset.track=index;
      item.title='Play '+track.title;
      item.innerHTML=sleeve(track.id)+'<span class="track-info"><strong></strong><span></span></span><span class="track-eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="track-length"></span>';
      item.querySelector('strong').textContent=track.title;
      item.querySelector('.track-info span').textContent=track.bonus?'Bonus':track.artist || track.bpm+' BPM';
      item.lastElementChild.textContent=track.duration ? time(track.duration) : '–:––';
      row.append(item);
      if (track.file) {
        const remove=document.createElement('button');
        remove.type='button';
        remove.setAttribute('aria-label','Remove '+track.title);
        remove.textContent='×';
        remove.addEventListener('click',()=>{
          localFiles.splice(localFiles.indexOf(track),1);
          showQueue();
          if (current===track) select(tracks[index] || tracks[0]);
          URL.revokeObjectURL(track.url);
        });
        row.append(remove);
      }
      item.addEventListener('click',()=>{
        if (track===current) togglePlay();
        else {select(track);play();}
      });
      list.append(row);
    });
    highlight();
  }
  function highlight() {
    for (const item of list.querySelectorAll('[data-track]')) {
      const active = tracks[item.dataset.track]===current;
      item.setAttribute('aria-current',String(active));
      item.title=(active && playing?'Pause ':'Play ')+tracks[item.dataset.track].title;
      item.setAttribute('aria-label',item.title);
    }
  }
  function rollTime(value) {
    if (value===clock.textContent) return;
    if (clock.children.length!==value.length) {
      clock.replaceChildren(...Array.from(value,()=>document.createElement('span')));
    }
    Array.from(clock.children).forEach((digit,i)=>{
      if (digit.textContent===value[i]) return;
      digit.dataset.previous=digit.textContent;
      digit.textContent=value[i];
      if (digit.dataset.previous && root.dataset.motion==='on') {
        digit.animate([{transform:'translateY(100%)'},{transform:'translateY(0)'}],
          {duration:240,easing:'cubic-bezier(.2,.7,.2,1)'});
      }
    });
  }
  function timeline() {
    const duration = current.duration || 0;
    seek.disabled=!duration;
    seek.max=duration;
    seek.value=position;
    seek.parentElement.style.setProperty('--level',(100*position/(duration||1))+'%');
    rollTime(time(position));
    screen.style.setProperty('--arm',(position/(duration||1)*18)+'deg');
    remaining.textContent=duration ? '−'+time(Math.max(0,duration-position)) : '–:––';
    seek.setAttribute('aria-valuetext',time(position)+' of '+time(duration));
  }
  function move(seconds) {
    position=Math.min(current.duration||0,Math.max(0,seconds));
    if (audio.readyState && current===loaded) audio.currentTime=position;
    timeline();
  }
  function update() {
    playing = !audio.paused && !audio.ended && !error;
    if (!playing && context?.state==='running') context.suspend().catch(()=>{});
    box.classList.toggle('playing',playing);
    tray.classList.toggle('playing',playing);
    tray.title=playing?'Playing '+current.title:'Music';
    title.textContent=current.title;
    screen.dataset.label=current.id || 'local';
    find('.deck-tempo').textContent=current.bpm ? '≈ '+current.bpm+' BPM' : '33⅓ RPM';
    record.title=playing?'Pause record':'Play record';
    record.setAttribute('aria-label',record.title);
    const trackIndex=tracks.indexOf(current);
    const state=playing?'Playing':position || trackIndex<0?'Paused':'Track '+pad(trackIndex+1);
    status.textContent=error || (current.artist ? state+' · '+current.artist : state);
    updateButton('play',playing?'Pause':'Play',icon(playing?'pause':'play'));
    highlight();
    visualizer.sync(playing,analyser,screen.dataset.label);
  }
  function select(track) {
    audio.pause();
    if (loaded) {
      loaded=null;
      audio.removeAttribute('src');
      audio.load();
    }
    current=track;
    scrubber.select(track);
    error='';
    position=0;
    timeline();
    update();
  }
  function setVolume() {
    const amount=volume.valueAsNumber;
    if (amount) lastVolume=amount;
    if (gain) gain.gain.setTargetAtTime(amount/100,context.currentTime,.012);
    else audio.volume=amount/100;
    volume.style.setProperty('--level',amount+'%');
    updateButton('volume',amount?'Mute music':'Unmute music',icon(amount?'volume':'muted'));
  }
  function connect() {
    if (!context && window.AudioContext) {
      try {
        context=new AudioContext();
        analyser=context.createAnalyser();
        analyser.fftSize=1024;
        analyser.smoothingTimeConstant=.8;
        gain=context.createGain();
        gain.gain.value=volume.valueAsNumber/100;
        context.createMediaElementSource(audio).connect(analyser).connect(gain).connect(context.destination);
        audio.volume=1;
        setVolume();
      } catch {
        analyser=gain=null;
        setVolume();
      }
    }
    context?.resume().catch(()=>{});
  }
  function play() {
    connect();
    error='';
    if (loaded!==current || audio.error) {
      loaded=current;
      audio.src=current.url || 'assets/music/'+current.id+'.mp3?v=2';
    }
    const track=current;
    audio.play().catch(e=>{
      if (track!==current || e.name==='AbortError') return;
      error=e.name==='NotAllowedError'?'Press Play to start':'Cannot play this track';
      update();
    });
  }
  function step(direction) {
    // A song from the other playlist can still be playing.
    const from=tracks.indexOf(current);
    const index=from<0 ? (direction>0 ? 0 : tracks.length-1) : (from+direction+tracks.length)%tracks.length;
    selectRow(index,playing);
  }
  function selectRow(index,resume) {
    select(tracks[index]);
    list.children[index].scrollIntoView({block:'nearest'});
    if (resume) play();
  }
  function mini(on) {
    box.classList.toggle('mini-player',on);
    updateButton('mini',on?'Full player':'Mini player',on?'Full':'Mini');
  }
  control('mini').onclick=()=>{
    if (box.classList.contains('maximized')) box.querySelector('[data-control=maximize]').click();
    if (box.classList.contains('visuals-only')) control('expand').click();
    mini(!box.classList.contains('mini-player'));
  };
  control('expand').onclick=()=>{
    const big=box.classList.toggle('visuals-only');
    updateButton('expand',big?'Show playlist':'Expand visualizer',icon(big?'collapse':'expand'));
  };
  function togglePlay() { if (audio.paused) play(); else audio.pause(); }
  control('play').onclick=togglePlay;
  record.onclick=togglePlay;
  control('vinyl').setAttribute('aria-pressed','true');
  control('vinyl').onclick=()=>{
    const visible=screen.classList.toggle('vinyl-on');
    control('vinyl').setAttribute('aria-pressed',String(visible));
  };
  control('prev').onclick=()=>step(-1);
  control('next').onclick=()=>step(1);
  const skip=seconds=>move((current===loaded && audio.readyState ? audio.currentTime : position)+seconds);
  control('back').onclick=()=>skip(-5);
  control('ahead').onclick=()=>skip(5);
  seek.oninput=()=>move(seek.valueAsNumber);
  volume.oninput=setVolume;
  control('volume').onclick=()=>{volume.value=volume.valueAsNumber?0:lastVolume;setVolume();};
  control('files').onclick=()=>files.click();
  files.onchange=()=>{
    const added=Array.from(files.files).filter(file=>!file.type || file.type.startsWith('audio/'));
    if (!added.length) return;
    const index=tracks.length;
    for (const file of added) {
      localFiles.push({file,url:URL.createObjectURL(file),title:file.name.replace(/\.[^.]+$/,''),artist:'On this device'});
    }
    files.value='';
    showQueue();
    if (audio.paused) select(tracks[index]);
    list.children[index].scrollIntoView({block:'nearest'});
  };
  audio.onloadedmetadata=()=>{
    if (current!==loaded || !Number.isFinite(audio.duration)) return;
    current.duration=audio.duration;
    scrubber.local(current);
    const row=list.children[tracks.indexOf(current)];
    if (row) row.querySelector('.track-length').textContent=time(audio.duration);
    move(position);
  };
  audio.ontimeupdate=()=>{
    if (loaded===current && audio.readyState) { position=audio.currentTime; timeline(); }
  };
  audio.onplay=audio.onpause=update;
  audio.onended=()=>{
    const next=nextInQueue(tracks,current);
    if (next>=0) selectRow(next,true);
    else {move(0);update();}
  };
  audio.onerror=()=>{if (loaded) {error='Cannot play this track';update();}};
  for (const choice of panel.querySelectorAll('[data-playlist]')) {
    choice.onclick=()=>{
      if (choice.dataset.playlist===playlist) return;
      playlist=choice.dataset.playlist;
      showQueue();
      if (audio.paused && !tracks.includes(current)) select(tracks[0]);
      else update();
      list.scrollTop=0;
    };
  }
  // Discovery expands the library. Display changes never select music.
  document.addEventListener('portfolio:coda-unlocked',showQueue);
  showQueue();
  select(tracks[0]);
  setVolume();
  return {sync(state) {
    if (state.open!==wasOpen) {
      wasOpen=state.open;
      if (!state.open) {
        select(tracks[0]);
        list.scrollTop=0;
        mini(false);
        box.classList.remove('visuals-only');
        updateButton('expand','Expand visualizer',icon('expand'));
      }
    }
    if (state.maximized && box.classList.contains('mini-player')) mini(false);
    visualizer.sync(playing,analyser,screen.dataset.label);
  }};
}
