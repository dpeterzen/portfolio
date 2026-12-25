'use strict';
const projects = window.PORTFOLIO_PROJECTS;
const icons = document.querySelector('#desktop-icons');
const workspace = document.querySelector('#workspace');
const windowsHost = document.querySelector('#windows');
const taskButtons = document.querySelector('#task-buttons');
const entries = [
  {id:'about',title:'readme.txt',icon:'paper',windowTitle:'dan peterson — readme.txt'},
  ...projects.map(project=>({id:project.id,title:project.name,icon:'folder',project,windowTitle:project.name})),
  {id:'moonworm',title:'Moonworm.exe',icon:'moonworm',game:true,windowTitle:'Moonworm.exe — Pocket arcade'},
  {id:'cartwars',title:'Cartwars.exe',icon:'cartwars',game:true,windowTitle:'Cartwars.exe — Lot C'},
  {id:'guestbook',title:'Guestbook',icon:'notebook',windowTitle:'Guestbook — Visitor log'},
  {id:'redsox',title:'Go Sox',iconTitle:'Sox',icon:'redsox',windowTitle:'Go Sox',content:window.RedSox.content,route:true},
  {id:'globe',title:'Globe',icon:'globe',windowTitle:'Globe.exe',content:window.PortfolioGlobe.content,route:true},
  {id:'music',title:'Music',icon:'music',windowTitle:'Music.exe',route:true,content:()=>'<p role="status">Loading player…</p>'},
  {id:'display',title:'Display',icon:'display',windowTitle:'Display Properties'},
  {id:'camera',title:'Camera',icon:'camera',desktop:false,windowTitle:'postcard.png — Camera'},
  {id:'letter',title:'unsent.txt',launcher:false,icon:'paper',windowTitle:'unsent.txt — Notepad'},
  {id:'notes',title:'The Beginner’s Guide.exe',launcher:false,icon:'paper',windowTitle:'The Beginner’s Guide.exe — Notes'},
  {id:'terminal',title:'terminal.exe',startTitle:'Run…',desktop:false,icon:'computer',windowTitle:'terminal.exe — Night shift'}
];
const routable = entries.filter(entry => entry.project || entry.game || entry.route);
const model = new window.DesktopState(entries.map(entry=>entry.id));
const elements = new Map(); const launchers = new Map(); const tasks = new Map();
const svg = (icon, extra='') => `<svg class="pixel-icon ${extra}" aria-hidden="true"><use href="#i-${icon}"/></svg>`;
const tileRecallMark = `<svg class="phosphor-core" viewBox="0 0 24 24" aria-hidden="true"><path class="brand-mark-piece" style="--piece-delay:0ms" d="M6.4,2.1Q7.0,2.0 7.7,2.0L16.3,2.0Q17.0,2.0 17.6,2.1L17.6,2.1Q18.3,2.2 18.9,2.4L18.9,2.4Q19.5,2.7 20.0,3.1L20.0,3.1Q20.5,3.5 20.9,4.0L20.9,4.0Q21.3,4.5 21.6,5.1L21.6,5.1Q21.8,5.7 21.9,6.4L21.9,6.4Q22.0,7.0 22.0,7.7L22.0,16.3Q22.0,17.0 21.9,17.6L21.9,17.6Q21.8,18.3 21.6,18.9L21.6,18.9Q21.3,19.5 20.9,20.0L20.9,20.0Q20.5,20.5 20.0,20.9L19.8,21.1Q19.5,21.3 19.1,21.5L19.1,21.5Q18.7,21.6 18.5,21.4L2.6,5.5Q2.4,5.3 2.5,4.9L2.5,4.9Q2.7,4.5 2.9,4.2L3.1,4.0Q3.5,3.5 4.0,3.1L4.0,3.1Q4.5,2.7 5.1,2.4L5.1,2.4Q5.7,2.2 6.4,2.1Z"/><path class="brand-mark-piece" style="--piece-delay:90ms" d="M11.7,21.3Q12.4,22.0 11.3,22.0L10.2,22.0Q9.1,22.0 8.4,21.3L2.7,15.6Q2.0,14.9 2.0,13.8L2.0,12.7Q2.0,11.6 2.7,12.3Z"/><path class="brand-mark-piece" style="--piece-delay:180ms" d="M17.2,21.8Q17.4,22.0 17.2,22.0L17.2,22.0Q17.0,22.0 16.8,22.0L15.2,22.0Q14.1,22.0 13.4,21.3L2.7,10.6Q2.0,9.9 2.0,8.8L2.0,7.2Q2.0,7.0 2.0,6.8L2.0,6.8Q2.0,6.6 2.2,6.8Z"/><path class="brand-mark-piece" style="--piece-delay:270ms" d="M7.3,21.9Q7.4,22.0 7.2,22.0L7.2,22.0Q7.0,22.0 6.8,22.0L6.4,21.9Q5.7,21.8 5.1,21.6L5.1,21.6Q4.5,21.3 4.0,20.9L4.0,20.9Q3.5,20.5 3.1,20.0L3.1,20.0Q2.7,19.5 2.4,18.9L2.4,18.9Q2.2,18.3 2.1,17.6L2.0,17.2Q2.0,17.0 2.0,16.8L2.0,16.8Q2.0,16.6 2.1,16.7Z"/></svg>`;
const projectIcon = project => project.id === 'tilerecall' ? `<span class="pixel-icon project-brand-icon phosphor-mark" aria-hidden="true"><span class="phosphor-bloom"></span><span class="phosphor-fringe phosphor-warm"></span><span class="phosphor-fringe phosphor-cool"></span>${tileRecallMark}</span>` : svg(project.visual === 'paintings' ? 'paint' : 'folder');
const entryIcon = entry => entry.project ? projectIcon(entry.project) : svg(entry.icon);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let drag = null;
let desktopReady = false;
const windowEffects = new Map();
let music, musicLoading;
function loadMusic(app) {
  musicLoading ??= import('./music.js?v=6').then(async ({createPlayer}) => {
    music = await createPlayer(app);
    music.sync(model.get('music'));
  }).catch(() => {
    app.querySelector('.window-content').textContent='Music couldn’t load. Reopen the player to retry.';
    musicLoading = null;
  });
}
const canAnimateWindows = () => desktopReady && !reduced.matches && document.documentElement.dataset.motion !== 'off' && !document.hidden;
function stopWindowEffect(id) {
  const effect = windowEffects.get(id);
  if (effect) { effect.animation.cancel(); effect.ghost?.remove(); windowEffects.delete(id); }
}
function animateWindowVisibility(id,app,task,show,fromTask,ghost,rect) {
  const target = show ? app : ghost;
  if (!target?.animate) { ghost?.remove(); return; }
  const taskRect = task.getBoundingClientRect(), zoom = window.PortfolioZoom();
  const dock = `translate(${(taskRect.x + taskRect.width/2 - rect.x - rect.width/2)/zoom}px, ${(taskRect.y + taskRect.height/2 - rect.y - rect.height/2)/zoom}px) scale(.12)`;
  const frames = show
    ? [{opacity:0,transform:fromTask ? dock : 'translateY(7px) scale(.97)'}, {opacity:1,transform:'scale(1.006)',offset:.76}, {opacity:1,transform:'none'}]
    : [{opacity:1,transform:'none'}, {opacity:0,transform:fromTask ? dock : 'translateY(3px) scale(.98)'}];
  const animation = target.animate(frames,{duration:show ? 250 : 190,easing:show ? 'cubic-bezier(.2,.8,.25,1)' : 'cubic-bezier(.4,0,.8,.4)'});
  const effect = {animation,ghost}; windowEffects.set(id,effect);
  const cleanup = () => { ghost?.remove(); if(windowEffects.get(id) === effect) windowEffects.delete(id); };
  animation.onfinish = cleanup; animation.oncancel = cleanup;
}


function selectIcon(button) {
  workspace.querySelectorAll('.desktop-icon').forEach(icon=>icon.classList.toggle('selected',icon===button));
}
const displayStorm = `<svg class="display-storm" viewBox="0 0 32 32" aria-hidden="true">
  <rect x="5" y="8" width="18" height="11" fill="#050c26"/>
  <path fill="#fff5af" d="M14 8h4l-4 4h4l-7 7 2-5h-3z"/>
</svg>`;
function launchIcon(entry) {
  // Windows reached only from the scene or the terminal: no desktop icon, no Start entry.
  if (entry.launcher === false) return;
  if (entry.desktop !== false) {
    const button = document.createElement('button'); button.type='button'; button.className=`desktop-icon ${entry.project?.visual || ''}`;
    button.dataset.open=entry.id; button.setAttribute('aria-label',`Open ${entry.iconTitle || entry.title}${entry.project?' project folder':''}`);
    button.innerHTML=`<span class="icon-art">${entryIcon(entry)}${entry.id==='display'?displayStorm:''}</span><span class="icon-label">${entry.iconTitle || entry.title}</span>`;
    button.addEventListener('click',()=>{ selectIcon(button); openWindow(entry.id,true); });
    if (entry.id==='music') document.querySelector('.desktop-pair').prepend(button);
    else icons.append(button);
    launchers.set(entry.id,button);
  }
  const start = document.createElement('button'); start.type='button'; start.className='start-item'; start.dataset.open=entry.id;
  start.innerHTML=`${entryIcon(entry)}<span>${entry.startTitle || entry.title}</span>`;
  if (entry.desktop === false) launchers.set(entry.id,start);
  start.addEventListener('click',()=>{closeStart();openWindow(entry.id,true);});
  document.querySelector('#start-items').append(start);
}

function projectPreview(project) {
  return `<span class="thumbnail ${project.visual}"><img src="${project.art}" alt="" width="400" height="210"></span>`;
}
function projectContent(project) {
  const other = projects.length > 1 && projects[(projects.indexOf(project) + 1) % projects.length];
  return `<div class="explorer-toolbar">
    <button type="button" class="raised small-button" data-launch="about">← Projects</button>
    <span class="address"><span>Address</span><span>C:\\Projects\\${project.name}</span></span>
  </div>
  <div class="file-content inset">
    <section class="project-sheet">
      <figure>
        ${projectPreview(project)}
        <figcaption>${project.caption}</figcaption>
      </figure>
      <div class="project-text">
        <div class="document-heading">${projectIcon(project)} ${project.category}</div>
        <h2>${project.name}</h2>
        <p class="project-description">${project.description}</p>
        <div class="project-link-row">
          ${project.pending ? '<span class="status-tag">In development</span>' :
            `<a class="raised link-button" href="${project.url}" target="_blank" rel="noopener noreferrer">View demo ↗<span class="sr-only"> (opens in a new tab)</span></a>`}
          <span class="project-domain">${new URL(project.url).hostname}</span>
        </div>
      </div>
    </section>
  </div>
  <div class="window-status">
    <button type="button" data-window-minimize>Minimize</button>
    ${other ? `<button type="button" data-launch="${other.id}">${other.name} ${svg('arrow')}</button>` : ''}
  </div>`;
}
function aboutContent() {
  return `<div class="notepad-paper inset">
    <div class="welcome">
      <div class="readme-intro">
        <div class="television" role="group" aria-label="App channels">
          <button type="button" class="buddy" aria-label="Open Globe" aria-keyshortcuts="ArrowLeft ArrowRight">
            <img src="assets/buddy.svg?v=7" width="120" height="98" draggable="false" alt="">
            <span class="tv-glass" aria-hidden="true">
              <span class="tv-station"></span><canvas></canvas>
            </span>
          </button>
          <button type="button" data-tune="-1" aria-label="Previous channel"></button>
          <button type="button" data-tune="1" aria-label="Next channel"></button>
          ${['Left','Right'].map(side=>`
            <span class="aerial">
              <span role="slider" tabindex="0" aria-label="${side} TV antenna" aria-orientation="vertical" title="Drag to tune the TV"></span>
            </span>`).join('')}
        </div>
        <div class="intro-copy">
          <h2>welcome in</h2>
          <p>I’m a web developer in <span class="home-location"><button type="button" class="home-link" data-launch="globe" aria-label="Boston, open globe"><svg viewBox="0 0 10 13" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M2 0h6v1h1v1h1v5H9v2H8v1H7v1H6v2H4v-2H3v-1H2V9H1V7H0V2h1V1h1z M3 3v3h4V3z"/></svg>Boston</button>.</span></p>
          <p>The TV works, by the way.</p>
          <p class="music-invite">While you’re here, enjoy the <button type="button" class="tunes-link" data-launch="music" aria-label="Free vibes, open music player">free vibes</button>.</p>
          <p>Read the <button type="button" class="guide-link" data-launch="notes" aria-label="Guide, open The Beginner’s Guide">guide<span class="constellation" aria-hidden="true"><i></i><i></i><i></i></span></button> to get a little lost.</p>
        </div>
      </div>
      <h3>Selected projects</h3>
      <nav aria-label="Selected projects">${projects.map(project => `
        <button type="button" class="project-shortcut" data-launch="${project.id}">
          ${projectPreview(project)}
          <span><strong>${project.name}</strong><span>${project.summary}</span></span>
          ${svg('arrow')}
        </button>`).join('')}
      </nav>
    </div>
  </div>
  <div class="window-status">
    <button type="button" class="dragon-pet" aria-label="Feed the dragon" data-hearts="0">
      <span class="hatchling" aria-hidden="true">${svg('hatchling')}</span>
      <span class="craving" aria-hidden="true"></span><span class="dragon-fx" aria-hidden="true"></span>
      <span class="pet-hearts" aria-hidden="true">${svg('heart').repeat(3)}</span>
    </button>
    <span class="sr-only" role="status" id="pet-status"></span>
    <a href="https://github.com/dpeterzen" target="_blank" rel="noopener noreferrer">${svg('source')}GitHub ↗<span class="sr-only"> (opens in a new tab)</span></a>
    <button type="button" id="explore-desktop">Explore desktop ${svg('arrow')}</button>
  </div>`;
}
function guestbookContent() {
  return `<div class="guestbook-body"><div class="guestbook-heading">${svg('notebook')}<div><h2>Guestbook</h2><p>Notes are stored on this device only.</p></div></div><div id="guestbook-notes" class="guestbook-notes inset"></div><form id="note-form"><label for="note-name">Name</label><input class="inset" id="note-name" name="name" maxlength="32" required autocomplete="nickname" placeholder="Your name"><label for="note-message">Message</label><textarea class="inset" id="note-message" name="message" maxlength="280" rows="3" required placeholder="Write a note"></textarea><div class="form-bottom"><span id="character-count">0 / 280</span><button type="submit" class="raised">Save note</button></div><p id="form-error" role="alert" hidden></p><p id="note-status" role="status"></p></form></div><div class="window-status"><span>Visitor log</span><span>Local storage</span></div>`;
}
function displayContent() {
  return `<div class="display-body"><fieldset><legend>Desktop theme</legend><div class="wallpaper-options"><button type="button" data-theme-choice="dune" aria-pressed="true"><span class="wallpaper-sample sample-dune"></span><strong>Dune</strong><small>Desert city / late hours</small></button><button type="button" data-theme-choice="keep" aria-pressed="false"><span class="wallpaper-sample sample-keep"></span><strong>Keep</strong><small>Castle city / after dark</small></button><button type="button" data-theme-choice="coda" aria-pressed="false"><span class="wallpaper-sample sample-notes"></span><strong>Coda</strong><small>Cavern / unfinished thoughts</small></button></div></fieldset><label class="motion-setting"><input type="checkbox" id="motion-enabled" aria-describedby="motion-note" checked> Animations</label><p class="motion-note" id="motion-note" hidden>Reduced motion is on.</p><label class="wallpaper-cycle"><input type="checkbox" id="wallpaper-cycle" checked>Auto-switch scenes</label><button type="button" class="raised" data-window-close>OK</button></div><div class="window-status"><span>Appearance</span></div>`;
}
function makeWindow(entry,index) {
  const app = document.createElement('section'); app.className=`app-window ${entry.project?'project-window':`${entry.id}-window`}`; app.id=`window-${entry.id}`; app.hidden=true;
  app.setAttribute('role','dialog'); app.setAttribute('aria-labelledby',`title-${entry.id}`); app.setAttribute('aria-modal','false'); app.tabIndex=-1;
  const title=`<header class="window-titlebar"><span class="window-title">${entryIcon(entry)}<span id="title-${entry.id}">${entry.windowTitle}</span></span><div class="window-controls"><button type="button" data-control="minimize" aria-label="Minimize ${entry.title}" title="Minimize"><span class="control-min" aria-hidden="true"></span></button><button type="button" data-control="maximize" aria-label="Maximize ${entry.title}" title="Maximize"><span class="control-max" aria-hidden="true"></span></button><button type="button" data-control="close" aria-label="Close ${entry.title}" title="Close"><span class="control-close" aria-hidden="true">×</span></button></div></header>`;
  app.innerHTML=title+`<div class="window-content">${entry.content?entry.content():entry.game?window.PortfolioArcade.content(entry.id):entry.project?projectContent(entry.project):entry.id==='camera'?window.PortfolioPostcards.content():entry.id==='about'?aboutContent():entry.id==='guestbook'?guestbookContent():entry.id==='terminal'?window.PortfolioSecrets.terminalContent():entry.id==='letter'?window.PortfolioSecrets.letterContent():entry.id==='notes'?window.PortfolioSecrets.notesContent():displayContent()}</div><span class="resize-grip" aria-hidden="true"></span>`;
  if(entry.game) app.classList.add('game-window');
  const width=entry.id==='music'?790:entry.id==='camera'?730:entry.game?(entry.id==='moonworm'?530:650):entry.id==='redsox'?790:entry.id==='notes'?588:entry.id==='terminal'?580:entry.id==='letter'?510:entry.project?740:entry.id==='guestbook'?440:490;
  const height=entry.id==='music'?458:entry.id==='camera'?600:entry.game?650:entry.id==='redsox'?640:entry.id==='notes'?592:entry.id==='terminal'?410:entry.id==='letter'?480:entry.project?426:entry.id==='about'?460:entry.id==='guestbook'?540:510;
  if(entry.id!=='about') app.style.width=`${width}px`;
  app.style.height=`${height}px`;
  if(!['about','camera','globe','music','redsox','notes'].includes(entry.id) && !entry.project) {
    app.style.left=`${Math.max(8, Math.min(235+index*22, workspace.clientWidth-width-16))}px`;
    app.style.top=`${Math.max(8, Math.min(65+index*19, workspace.clientHeight-height-12))}px`;
  }
  windowsHost.append(app); elements.set(entry.id,app);
  const task=document.createElement('button');task.type='button';task.className='task-button raised';task.hidden=true;task.setAttribute('aria-label',`Restore or minimize ${entry.title}`);task.innerHTML=`${entryIcon(entry)}<span>${entry.title}</span>`;
  task.dataset.task=entry.id;
  task.addEventListener('click',()=>{model.task(entry.id);renderWindows();if(!model.get(entry.id).minimized){app.focus({preventScroll:true});app.querySelector('#terminal-input')?.focus({preventScroll:true});}});taskButtons.append(task);tasks.set(entry.id,task);
  app.addEventListener('pointerdown',()=>{model.focus(entry.id);renderWindows();});
  app.addEventListener('focusin',()=>{if(model.active!==entry.id){model.focus(entry.id);renderWindows();}});
  app.querySelectorAll('[data-control]').forEach(button=>button.addEventListener('click',()=>controlWindow(entry.id,button.dataset.control)));
  app.querySelectorAll('[data-window-minimize]').forEach(button=>button.addEventListener('click',()=>controlWindow(entry.id,'minimize')));
  app.querySelectorAll('[data-window-close]').forEach(button=>button.addEventListener('click',()=>controlWindow(entry.id,'close')));
  const titlebar=app.querySelector('.window-titlebar');
  titlebar.addEventListener('dblclick',event=>{if(!event.target.closest('button'))controlWindow(entry.id,'maximize');});
  titlebar.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.target.closest('button')||model.get(entry.id).maximized||
      (window.innerWidth<640 && !app.classList.contains('mini-player')))return;
    drag={id:entry.id,pointer:event.pointerId,x:event.clientX,y:event.clientY,zoom:window.PortfolioZoom(),left:app.offsetLeft,top:app.offsetTop,width:app.offsetWidth,height:app.offsetHeight};
    titlebar.setPointerCapture(event.pointerId);app.classList.add('dragging');event.preventDefault();
  });
  titlebar.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==entry.id||event.pointerId!==drag.pointer)return;
    const prefix=app.classList.contains('mini-player')?'--mini-':'';
    app.style.setProperty(prefix+'left',`${Math.max(0,Math.min(workspace.clientWidth-drag.width,drag.left+(event.clientX-drag.x)/drag.zoom))}px`);
    app.style.setProperty(prefix+'top',`${Math.max(0,Math.min(workspace.clientHeight-drag.height,drag.top+(event.clientY-drag.y)/drag.zoom))}px`);
  });
  function endDrag(){if(drag?.id===entry.id){drag=null;app.classList.remove('dragging');}}
  titlebar.addEventListener('pointerup',endDrag);titlebar.addEventListener('pointercancel',endDrag);titlebar.addEventListener('lostpointercapture',endDrag);
}
for(const [index,entry] of entries.entries()){launchIcon(entry);makeWindow(entry,index);}
const sourceLink=document.createElement('a');sourceLink.className='desktop-icon';sourceLink.href='https://github.com/dpeterzen/portfolio';sourceLink.target='_blank';sourceLink.rel='noopener noreferrer';sourceLink.setAttribute('aria-label','Source on GitHub, opens in a new tab');sourceLink.innerHTML=`<span class="icon-art">${svg('source')}<span class="shortcut-arrow" aria-hidden="true">↗</span></span><span class="icon-label">Source</span>`;icons.append(sourceLink);

// Give the TV the same artwork and launch paths as the desktop, including
// the Guide's discovery sequence. The readme cannot launch itself.
const channels = entries
  .filter(entry => entry.id !== 'about' && entry.launcher !== false)
  .sort((a,b) => Number(b.id==='globe') - Number(a.id==='globe'))
  .map(entry => ({title:entry.title, art:entryIcon(entry), open:()=>openWindow(entry.id,true)}));
const guide = document.querySelector('#coda-launcher');
launchers.set('notes',guide);
channels.push({title:guide.querySelector('.icon-label').textContent, art:svg('spark'), open:()=>guide.click()});
const showTelevision = window.PortfolioTV(elements.get('about').querySelector('.television'),channels);

function renderWindows() {
  for(const entry of entries){
    const state=model.get(entry.id);const app=elements.get(entry.id);const task=tasks.get(entry.id);
    const show = state.open && !state.minimized;
    const changed = show === app.hidden;
    const fromTask = show ? !task.hidden : state.minimized;
    let ghost = null, rect = null;
    if (changed) {
      stopWindowEffect(entry.id);
      if (canAnimateWindows() && !show && app.animate) {
        rect = app.getBoundingClientRect();
        ghost = app.cloneNode(true); ghost.removeAttribute('id');
        if (['camera','globe','music'].includes(entry.id) && app.querySelector('canvas')) ghost.querySelector('canvas').getContext('2d').drawImage(app.querySelector('canvas'),0,0);
        ghost.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
        ghost.classList.add('window-ghost'); ghost.inert = true;
        ghost.setAttribute('aria-hidden','true'); ghost.removeAttribute('role');
        windowsHost.append(ghost);
      }
    }
    app.hidden=!show;app.classList.toggle('active',model.active===entry.id);app.classList.toggle('maximized',state.maximized);app.style.zIndex=String(state.z+10);
    task.hidden=!state.open;task.classList.toggle('active',model.active===entry.id);task.setAttribute('aria-pressed',String(model.active===entry.id));
    if (entry.id==='about' && changed) {
      if (!show) stopShortcutPreview();
      showTelevision(show);
    }
    if (entry.id==='music') {
      if (show && !music) loadMusic(app);
      if (music) music.sync(state);
    }
    if (changed && canAnimateWindows()) animateWindowVisibility(entry.id,app,task,show,fromTask,ghost,show ? app.getBoundingClientRect() : rect);
    const max=app.querySelector('[data-control="maximize"]');max.setAttribute('aria-label',`${state.maximized?'Restore':'Maximize'} ${entry.title}`);max.title=state.maximized?'Restore':'Maximize';
  }
  const desktopControl=document.querySelector('#show-desktop');
  const desktopAction=model.hiddenSet.length?'Restore windows':'Show desktop';
  desktopControl.setAttribute('aria-label',desktopAction);desktopControl.title=desktopAction;
  workspace.classList.toggle('showing-welcome', !elements.get('about').hidden);
  taskButtons.classList.toggle('multiple', [...tasks.values()].filter(task=>!task.hidden).length > 1);
  const currentTask = tasks.get(model.active);
  if (currentTask && taskButtons.scrollWidth > taskButtons.clientWidth) {
    currentTask.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  window.PortfolioArcade.sync(model.active);
}
function openWindow(id,route=false) {
  if(id === 'notes' && document.documentElement.dataset.codaUnlocked !== 'true') return;
  model.open(id);renderWindows();const app=elements.get(id);app.focus({preventScroll:true});
  if(route&&routable.some(entry=>entry.id===id)&&location.hash!==`#${id}`)history.pushState(null,'',`#${id}`);
  document.querySelector('#desktop-status').textContent=`${entries.find(entry=>entry.id===id).title} opened`;
  document.dispatchEvent(new CustomEvent('portfolio:window-open',{detail:{id,launched:route}}));
}
function controlWindow(id,action) {
  if(action==='maximize')model.maximize(id);else if(action==='minimize')model.minimize(id);else model.close(id);
  renderWindows();
  if(action==='close'&&location.hash===`#${id}`)history.replaceState(null,'',location.pathname+location.search);
  if(action!=='maximize'){
    const launcher = launchers.get(id);
    const target = elements.get(model.active) || (launcher?.offsetWidth ? launcher : startButton);
    target.focus({preventScroll:true});
  }
}
function requestedEntry() {
  // Keep existing arcade bookmarks working.
  if (location.hash==='#snake') history.replaceState(history.state,'','#moonworm');
  if (location.hash==='#asteroids') history.replaceState(history.state,'','#cartwars');
  return routable.find(entry=>location.hash==='#'+entry.id);
}
function syncRoute() {
  const selected=requestedEntry();
  if(selected)openWindow(selected.id);
  else {for(const item of routable)if(model.get(item.id).open)model.minimize(item.id);renderWindows();}
}
window.addEventListener('popstate',syncRoute);window.addEventListener('hashchange',syncRoute);
const startButton=document.querySelector('#start-button');const startMenu=document.querySelector('#start-menu');
function closeStart(){startMenu.hidden=true;startButton.setAttribute('aria-expanded','false');}
document.querySelector('.intro-copy').append(startMenu.querySelector('.profiles').cloneNode(true));
startButton.addEventListener('click',event=>{
  if (!startMenu.hidden) return closeStart();
  startMenu.hidden=false;
  startMenu.scrollTop=0;
  startButton.setAttribute('aria-expanded','true');
  if (!event.detail) startMenu.querySelector('.profiles .expanded').focus();
});
document.querySelectorAll('.profiles').forEach(picker=>{
  const profiles=[...picker.querySelectorAll('a')];
  profiles.forEach((link,index)=>{
    const expand=()=>profiles.forEach(other=>other.classList.toggle('expanded',other===link));
    link.addEventListener('pointerenter',expand);
    link.addEventListener('focus',expand);
    link.addEventListener('keydown',event=>{
      if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const step=event.key==='ArrowRight'?1:-1;
      profiles[(index+step+profiles.length)%profiles.length].focus();
    });
  });
});
document.addEventListener('pointerdown',event=>{if(!startMenu.contains(event.target)&&!startButton.contains(event.target))closeStart();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented){if(!startMenu.hidden){closeStart();startButton.focus();}else if(model.active)controlWindow(model.active,'close');}});
document.querySelector('#show-desktop').addEventListener('click',()=>{model.desktop();renderWindows();});

const pet = elements.get('about').querySelector('.dragon-pet');
const dragon = pet.querySelector('.hatchling');
const hearts = [...pet.querySelectorAll('.pet-hearts svg')];
const craving = pet.querySelector('.craving');
const effects = pet.querySelector('.dragon-fx');
const pause = ms => new Promise(resolve=>setTimeout(resolve,ms));
// secrets.js plays these only while the taskbar speaker is on.
const cue = name => document.dispatchEvent(new CustomEvent('portfolio:dragon',{detail:name}));
// Crumbs match the food.
const snacks = [
  ['apple','#ff7b72'],['baguette','#e9ac57'],['cherries','#c81f46'],['banana','#f6d04d'],['carrot','#ec7a2c'],
  ['broccoli','#55aa52'],['milk','#fff7e4'],['pizza','#ffd05c'],['donut','#ff8fbd']
];
let affection = 0, waiting = 0, upcoming, meal = Promise.resolve(), menu = [];
function crave() {
  // Work through the whole menu before repeating anything.
  if (!menu.length) menu = snacks.map(snack=>[Math.random(),snack]).sort((a,b)=>a[0]-b[0]).map(([,snack])=>snack);
  upcoming = menu.pop();
  // Let the old thought fade before drawing the next one.
  setTimeout(()=>craving.replaceChildren(window.Cartwars.snack(upcoming[0])),craving.firstChild ? 240 : 0);
}
function showHearts(count) {
  affection = count;
  pet.dataset.hearts = count;
  hearts.forEach((heart,i)=>heart.classList.toggle('filled',i<count));
}
const report = text => {document.querySelector('#pet-status').textContent = text;};
const dragonIcon = dragon.querySelector('.pixel-icon');
const mouth = () => ({x:dragon.offsetLeft + dragonIcon.clientWidth - 2,y:20});
// Crumbs, hearts, flames and smoke are all short-lived bits in the slot.
function bit(x, y, frames, options, node=document.createElement('i')) {
  node.classList.add('dragon-bit');
  node.style.left = `${x}px`;
  node.style.top = `calc(var(--headroom) + ${y}px)`;
  effects.append(node);
  const animation = node.animate(frames,{fill:'both',easing:'ease-out',...options});
  animation.onfinish = animation.oncancel = () => node.remove();
}
function crumbs(color) {
  const {x,y} = mouth();
  for (let i=0; i<5; i++) {
    const dx = 3 + i*4 - Math.random()*4, up = 9 + Math.random()*6;
    bit(x,y,{backgroundColor:[color,color],translate:['0 0',`${dx*.6}px ${-up}px`,`${dx}px 6px`],opacity:[1,1,0]},{duration:430 + Math.random()*170});
  }
}
function floatHearts(count) {
  for (let i=0; i<count; i++) bit(mouth().x - 4,2,{
    transform:['translate(0,0) scale(.4)',`translate(${i*8 - 3}px,-15px) scale(${1.2 - i*.15})`,`translate(${i*6 - 6}px,-34px) scale(.9)`],
    opacity:[0,1,1,0]
  },{duration:1100,delay:i*150},hearts[0].cloneNode(true));
}
function smoke() {
  const {x} = mouth();
  for (let i=0; i<4; i++) bit(x,16,{
    backgroundColor:['#d8cfd8','#8d8493'],translate:['0 0',`${4 + i*2}px ${-12 - i*3}px`,`${1 + i*4}px ${-24 - i*4}px`],scale:[1.5,2.5,1],opacity:[.9,.7,0]
  },{duration:800,delay:i*90});
}
function fireballArt() {
  const holder = document.createElement('div');
  holder.innerHTML = svg('fireball','fireball');
  return holder.firstElementChild;
}
const flameColors = ['var(--fire-hot)','var(--fire-light)','var(--fire)','var(--fire-dark)'];
// Three snacks light the pilot. The fireball takes the hearts with it.
async function breatheFire() {
  const {x,y} = mouth(), end = pet.clientWidth - 14, travel = 560;
  pet.classList.add('inhaling');
  cue('inhale');
  for (let i=0; i<9; i++) bit(x + 2,y,{
    backgroundColor:[flameColors[2],flameColors[0]],translate:[`${18 + i%3*12}px ${-16 + i*5%22}px`,'0 0'],scale:[1,2],opacity:[0,1]
  },{duration:300,delay:i*45,easing:'ease-in'});
  dragonIcon.animate({transform:['translate(0)','translate(-3px,1px)','translate(-5px,1px)','translate(-4px,0)','translate(-5px,1px)']},{duration:700,easing:'ease-out'});
  await pause(700);

  pet.classList.replace('inhaling','biting');
  cue('blast');
  dragonIcon.animate({transform:['translate(-5px,1px)','translate(4px,-1px)','translate(2px)','translate(3px)','translate(0)']},{duration:travel + 200,easing:'ease-out'});
  const glow = document.createElement('i');
  glow.className = 'fire-glow';
  pet.append(glow);
  glow.animate({opacity:[0,.85,.6,0]},{duration:travel + 520,fill:'both'}).onfinish = () => glow.remove();
  bit(x - 6,y - 11,{translate:['0 0',`${end - x - 10}px -3px`],scale:[.45,1.1,1.45]},{duration:travel,easing:'linear'},
    fireballArt());
  for (let i=0; i<22; i++) {
    const reach = (end - x)*(.3 + Math.random()*.6), drift = Math.random()*18 - 11;
    bit(x,y - 2,{backgroundColor:flameColors,translate:['0 0',`${reach}px ${drift}px`],scale:[1.5,3.2,.6],opacity:[1,1,0]},{duration:330 + Math.random()*180,delay:i*24});
  }
  const burning = hearts.map((heart,i)=>{
    const place = pet.querySelector('.pet-hearts').offsetLeft + heart.clientWidth*i;
    return heart.animate({filter:['brightness(1)','brightness(2.6)','brightness(.4)'],scale:[1,1.35,.3],translate:['0 0','0 -3px','3px -9px'],opacity:[1,1,0]},
      {duration:300,delay:travel*Math.max(0,Math.min(1,(place - x)/(end - x))) - 40,fill:'forwards',easing:'ease-out'});
  });
  await pause(travel);

  cue('burst');
  for (let i=0; i<14; i++) {
    const angle = Math.PI*(.55 + i/14*.9), reach = 14 + Math.random()*20;
    bit(end,y - 4,{backgroundColor:flameColors,translate:['0 0',`${Math.cos(angle)*reach}px ${-Math.sin(angle)*reach}px`],scale:[3,2,.5],opacity:[1,1,0]},{duration:360 + Math.random()*220});
  }
  await pause(170);
  pet.classList.remove('biting');
  await pause(230);
  cue('puff');
  smoke();
  await pause(650);
  // Keep the burnt hearts out of sight while the row fades.
  setTimeout(()=>burning.forEach(animation=>animation.cancel()),450);
}
async function enjoy([name]) {
  showHearts(affection + 1);
  cue('heart');
  report(`The dragon ate the ${name}. ${affection} of ${hearts.length} hearts.`);
  const full = affection === hearts.length;
  if (canAnimateWindows()) floatHearts(full ? 3 : 1);
  if (!full) return;
  try {
    await pause(canAnimateWindows() ? 750 : 1600);
    if (canAnimateWindows()) {
      report('Full of snacks, the dragon breathes a fireball and hides again.');
      await breatheFire();
    }
  } finally {
    pet.classList.remove('inhaling','biting');
    showHearts(0);
  }
}
// Arc the food from the visitor's side of the slot down to the ledge.
function toss(plate, event, spot) {
  const zoom = window.PortfolioZoom(), slot = pet.getBoundingClientRect();
  const width = plate.width/4*1.2, height = plate.height/4*1.2;
  plate.style.width = `${width}px`;
  const x = mouth().x + 3 + spot*11, y = dragon.offsetHeight - height;
  const reach = pet.clientWidth - width - 4;
  const aim = event.detail ? (event.clientX - slot.left)/zoom - width/2 : reach;
  const from = Math.min(reach,Math.max(x + 60,aim));
  const at = (dx,dy) => `${x + dx}px ${y + dy}px`;
  plate.style.translate = at(0,0);
  const frames = Array.from({length:13},(_,i)=>{
    const t = i/12;
    return {offset:t*.8,translate:at((from - x)*(1 - t),-6*(1 - t) - 112*t*(1 - t)),rotate:`${-360*t}deg`,opacity:Math.min(1,t*8)};
  });
  frames.push({offset:.9,translate:at(0,-5),rotate:'0deg',opacity:1},{offset:1,translate:at(0,0),rotate:'0deg',opacity:1});
  setTimeout(()=>cue('land'),540);
  return plate.animate(frames,{duration:680}).finished;
}
async function eat(plate, landed, color) {
  await landed;
  // The first one gets a suspicious look.
  if (!affection) await pause(320);
  const width = parseFloat(plate.style.width), y = plate.style.translate.split(' ')[1], {x} = mouth();
  plate.style.transition = 'translate .12s';
  plate.style.translate = `${x}px ${y}`;
  for (let bite=1; bite<=3; bite++) {
    pet.classList.add('biting');
    await pause(150);
    const gone = bite/3*100;
    plate.style.clipPath = `polygon(${gone}% 0,100% 0,100% 100%,${gone}% 100%,${gone + 9}% 75%,${gone}% 50%,${gone + 9}% 25%)`;
    plate.style.translate = `${x - width*bite/3}px ${y}`;
    if (bite===3) plate.style.visibility = 'hidden';
    pet.classList.remove('biting');
    cue('chomp');
    crumbs(color);
    dragonIcon.animate({transform:['translate(0)','translate(2px,1px)','translate(0)']},{duration:130});
    await pause(140);
  }
  await pause(120);
}
pet.addEventListener('click',event=>{
  // Three helpings are plenty. The kitchen reopens after the fire.
  if (affection + waiting >= hearts.length) return;
  const snack = upcoming;
  crave();
  if (!canAnimateWindows()) {
    cue('chomp');
    enjoy(snack);
    return;
  }
  const plate = window.Cartwars.snack(snack[0]);
  plate.className = 'snack';
  effects.append(plate);
  cue('toss');
  const landed = toss(plate,event,waiting++);
  pet.classList.add('eating');
  // One mouth. Anything else waits on the ledge.
  meal = meal.then(()=>eat(plate,landed,snack[1])).catch(()=>{}).then(()=>{
    plate.remove();
    waiting--;
    pet.classList.toggle('eating',waiting>0);
    pet.classList.remove('biting');
    return enjoy(snack);
  });
});
crave();

let shortcutPreview, previewTimer;
function finishShortcutPreview() {
  if (!shortcutPreview) return;
  const {shortcut,animation,flight} = shortcutPreview;
  shortcutPreview = null;
  animation.cancel();
  flight?.remove();
  shortcut.classList.remove('spotlit');
}

function stopShortcutPreview() {
  clearTimeout(previewTimer);
  finishShortcutPreview();
}

function flyShortcut(link, art, target, compact) {
  if (!CSS.supports('offset-path','path("M0 0 L1 1")')) return {};
  // Leave from the image, pin or link itself, even after moving the window.
  const source = (link.querySelector('.thumbnail,svg') || link).getBoundingClientRect();
  const zoom = window.PortfolioZoom();
  const x = (source.left + source.width/2) / zoom;
  const y = (source.top + source.height/2) / zoom;
  const endX = (target.left + target.width/2) / zoom;
  const endY = (target.top + target.height/2) / zoom;
  const dx = endX - x, dy = endY - y;
  const distance = Math.hypot(dx,dy);
  if (distance < 32) return {};

  // Bow upward for side trips and sideways for the dock and dragon.
  const vertical = Math.abs(dy) > Math.abs(dx);
  const width = innerWidth / zoom;
  const direction = vertical ? (x < width/2 ? 1 : -1) : Math.sign(dx);
  const bend = Math.min(150,distance * .30);
  const midX = Math.max(20,Math.min(width - 20,(x + endX)/2 + (vertical ? direction * bend : 0)));
  const midY = Math.max(48,(y + endY)/2 - (vertical ? 0 : bend));
  const path = `M${x} ${y} Q${midX} ${midY} ${endX} ${endY}`;
  const travel = Math.min(920,510 + distance * .6);
  const flight = document.createElement('div');
  flight.className = 'shortcut-flight';
  flight.inert = true;
  flight.setAttribute('aria-hidden','true');
  flight.style.setProperty('--route',`path("${path}")`);
  flight.style.setProperty('--travel',travel+'ms');
  flight.style.setProperty('--tilt',direction * 9+'deg');
  flight.style.setProperty('--size',compact ? '44px' : target.width / zoom+'px');
  if (compact) flight.style.setProperty('--landing','.28');
  for (let i=0; i<3; i++) flight.append(document.createElement('i'));
  const icon = art.firstElementChild.cloneNode(true);
  icon.classList.add('pixel-icon');
  flight.append(icon);
  document.body.append(flight);
  return {flight,delay:travel * .89};
}

window.addEventListener('resize',stopShortcutPreview);
document.addEventListener('visibilitychange',stopShortcutPreview);
document.addEventListener('pointerdown',stopShortcutPreview,true);
document.addEventListener('portfolio:window-open',stopShortcutPreview);
document.querySelector('#motion-enabled').addEventListener('change',stopShortcutPreview);
reduced.addEventListener('change',stopShortcutPreview);
function previewShortcut(link, tapped=false) {
  const shortcut = launchers.get(link.dataset.launch);
  if (shortcutPreview?.shortcut === shortcut) return;
  stopShortcutPreview();
  if (!canAnimateWindows()) return;
  const art = shortcut.querySelector('.icon-art');
  // On phones the readme hides the desktop. Send hover previews to the
  // dragon, and taps straight to the new window without delaying its launch.
  let landing = tapped ? elements.get(link.dataset.launch).querySelector('.window-title .pixel-icon') : art;
  let target = landing.getBoundingClientRect();
  if (!tapped && (!target.width || !shortcut.contains(document.elementFromPoint(target.left + target.width/2,target.top + target.height/2)))) {
    landing = dragon;
    target = dragon.getBoundingClientRect();
  }
  if (!target.width || !landing.animate) return;
  const {flight,delay=0} = flyShortcut(link,art,target,landing!==art);
  // The opening window scales into place during the first part of a tap's
  // flight. Ease the endpoint over to the title icon's settled position.
  const opening = tapped && windowEffects.get(link.dataset.launch);
  if (opening && flight) {
    opening.animation.addEventListener('finish',()=>{
      if (!flight.isConnected) return;
      const settled = landing.getBoundingClientRect(), zoom = window.PortfolioZoom();
      const dx = settled.left - target.left + (settled.width - target.width)/2;
      const dy = settled.top - target.top + (settled.height - target.height)/2;
      flight.style.translate = `${dx/zoom}px ${dy/zoom}px`;
    },{once:true});
  }
  if (landing===art) shortcut.classList.add('spotlit');
  const animation = landing.animate(landing===dragon ? {
    filter:['brightness(1)','brightness(1.65)','brightness(1)']
  } : {
    rotate:['0deg','-6deg','5deg','-3deg','1deg','0deg'],
    translate:['0 0','0 -2px','0 0']
  }, {delay,duration:390, easing:'ease-out'});
  shortcutPreview = {shortcut,animation,flight};
  animation.onfinish = animation.oncancel = () => {
    if (shortcutPreview?.animation === animation) finishShortcutPreview();
  };
}
document.querySelectorAll('.welcome [data-launch]').forEach(link=>{
  // Let the pointer cross a row on the way to another link without launching it.
  link.addEventListener('pointerenter', event=>{
    if (event.pointerType !== 'touch' && !event.buttons) previewTimer = setTimeout(()=>previewShortcut(link),65);
  });
  link.addEventListener('pointerleave', ()=>clearTimeout(previewTimer));
  link.addEventListener('focus', ()=>{if (link.matches(':focus-visible')) previewShortcut(link);});
});
document.querySelectorAll('[data-launch]').forEach(button=>button.addEventListener('click',event=>{
  // The Guide's desktop launcher handles discovery and the first trip to Coda.
  if (button.dataset.launch==='notes') return guide.click();
  const source = button.closest('.project-window');
  if(source) {
    const id = source.id.slice('window-'.length);
    model.minimize(id);
    if(button.dataset.launch==='about' && location.hash===`#${id}`)history.replaceState(null,'',location.pathname+location.search);
  }
  openWindow(button.dataset.launch,true);
  if (button.closest('.welcome') && (event.pointerType==='touch' || (event.detail && matchMedia('(hover:none)').matches))) {
    previewShortcut(button,true);
  }
}));
document.querySelector('#explore-desktop').addEventListener('click',()=>{
  model.desktop();
  renderWindows();
  launchers.get('about').focus({preventScroll:true});
});
workspace.addEventListener('pointerdown',event=>{if(event.target===workspace){selectIcon(null);closeStart();}});
function fitWindows() {
  for(const [id,app] of elements){
    if(model.get(id).maximized||app.hidden||app.classList.contains('mini-player')||!app.style.left||window.innerWidth<640)continue;
    app.style.left=`${Math.max(0,Math.min(parseFloat(app.style.left),workspace.clientWidth-app.offsetWidth))}px`;
    app.style.top=`${Math.max(0,Math.min(parseFloat(app.style.top),workspace.clientHeight-app.offsetHeight))}px`;
  }
}
window.addEventListener('resize',fitWindows);
if(typeof ResizeObserver!=='undefined'){
  const resizeObserver=new ResizeObserver(fitWindows);
  for(const app of elements.values())resizeObserver.observe(app);
}

// Keep visitor notes from earlier versions; they remain private to this browser.
const storageKey='daniels-world-guestbook-v1';let notes=[];
try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))notes=saved.filter(note=>typeof note?.name==='string'&&typeof note?.message==='string').slice(0,30);}catch{}
function renderNotes(){const container=document.querySelector('#guestbook-notes');container.replaceChildren();if(!notes.length){const empty=document.createElement('p');empty.className='empty-note';empty.textContent='No messages yet.';container.append(empty);return;}for(const note of notes){const item=document.createElement('article');const body=document.createElement('p');body.textContent=note.message;const name=document.createElement('span');name.textContent=`— ${note.name}`;item.append(body,name);container.append(item);}}
renderNotes();
const message=document.querySelector('#note-message');
message.addEventListener('input',()=>{document.querySelector('#character-count').textContent=`${message.value.length} / 280`;});
document.querySelector('#note-form').addEventListener('submit',event=>{event.preventDefault();const name=document.querySelector('#note-name').value.trim();const text=message.value.trim();const error=document.querySelector('#form-error');document.querySelector('#note-status').textContent='';if(!name||!text){error.hidden=false;error.textContent='Enter a name and message.';return;}const next=[{name:name.slice(0,32),message:text.slice(0,280)},...notes].slice(0,30);try{localStorage.setItem(storageKey,JSON.stringify(next));}catch{error.hidden=false;error.textContent='Couldn’t save. Browser storage is unavailable.';return;}notes=next;renderNotes();event.target.reset();error.hidden=true;document.querySelector('#character-count').textContent='0 / 280';document.querySelector('#note-status').textContent='Saved on this device.';});
function updateClock(){const now=new Date();const clock=document.querySelector('#clock');clock.textContent=now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});clock.dateTime=now.toISOString();clock.title=now.toLocaleDateString([],{dateStyle:'full'});}
updateClock();setInterval(updateClock,30000);
window.RedSox.init();
window.PortfolioGlobe.init();
if(requestedEntry())syncRoute();else openWindow('about');

window.PortfolioPostcards.init();
window.PortfolioSecrets.init({open:openWindow,close:id=>controlWindow(id,'close'),projectList:projects});

let rebooting = false;
document.querySelector('#restart-desktop').addEventListener('click', () => {
  if (rebooting) return;
  rebooting = true;
  closeStart();
  if (reduced.matches || document.documentElement.dataset.motion === 'off') {
    window.PortfolioTheme.restart();
    return;
  }
  const screen = document.createElement('div');
  screen.className = 'reboot-screen';
  screen.tabIndex = -1;
  screen.setAttribute('role','status');
  screen.setAttribute('aria-live','polite');
  screen.innerHTML = `<div class="reboot-console"><img src="${document.querySelector('link[rel="icon"]').getAttribute('href')}" width="28" height="28" alt=""><span>Rebooting…</span><div class="reboot-meter" aria-hidden="true">${Array.from({length:8},(_,i)=>`<i style="--segment:${i}"></i>`).join('')}</div></div>`;
  // Keep focus and shortcuts off the desktop during the short reboot.
  for (const child of document.body.children) child.inert = true;
  document.body.append(screen);
  screen.focus({preventScroll:true});
  screen.addEventListener('keydown', event => { event.preventDefault(); event.stopPropagation(); });
  window.setTimeout(() => window.PortfolioTheme.restart(),1400);
});

desktopReady = true;
