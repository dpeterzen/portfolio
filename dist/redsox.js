// A regular-season snapshot. MLB includes Boston's cumulative record in each final.
(() => {
  'use strict';
  const teamId = 111;
  const fields = 'dates,games,gameDate,officialDate,status,abstractGameState,detailedState,startTimeTBD,teams,away,home,team,id,name,leagueRecord,wins,losses,score,isWinner';
  const eastern = {timeZone:'America/New_York'};
  const gameTime = new Intl.DateTimeFormat('en-US',{...eastern,hour:'numeric',minute:'2-digit'});
  const gameDay = new Intl.DateTimeFormat('en-US',{...eastern,month:'short',day:'numeric'});

  function seasonGames(data) {
    const games = data.dates.flatMap(day => day.games).sort((a,b) => a.gameDate.localeCompare(b.gameDate));
    const results = [], upcoming = [];
    for (const {teams,status,gameDate,officialDate} of games) {
      const home = teams.home.team.id === teamId;
      const [sox,other] = home ? [teams.home,teams.away] : [teams.away,teams.home];
      if (sox.team.id !== teamId || /postponed|cancelled|canceled/i.test(status.detailedState)) continue;
      const game = {
        day:officialDate, start:gameDate,
        date:gameDay.format(new Date(officialDate + 'T12:00:00Z')),
        matchup:(home ? 'vs ' : 'at ') + other.team.name
      };
      if (status.abstractGameState === 'Final') {
        // A final without a decision doesn't count toward the record.
        if (typeof sox.isWinner !== 'boolean') continue;
        game.record = sox.leagueRecord;
        game.mark = sox.isWinner ? 'W' : 'L';
        game.result = game.mark + ' ' + sox.score + '–' + other.score;
        results.push(game);
      } else if (status.abstractGameState === 'Live') {
        game.mark = 'Live';
        game.result = Number.isInteger(sox.score) && Number.isInteger(other.score)
          ? 'Live ' + sox.score + '–' + other.score : 'In progress';
        upcoming.push(game);
      } else if (status.abstractGameState === 'Preview') {
        game.mark = '◆';
        game.result = status.startTimeTBD ? 'TBD' : gameTime.format(new Date(gameDate));
        upcoming.push(game);
      }
    }
    return {results:results.reverse(),upcoming};
  }
  async function fetchSeason(year) {
    const url = 'https://statsapi.mlb.com/api/v1/schedule?sportId=1&teamId=' + teamId +
      '&season=' + year + '&gameType=R&fields=' + fields;
    const response = await fetch(url,{signal:AbortSignal.timeout?.(8000),credentials:'omit'});
    if (!response.ok) throw Error('Schedule unavailable');
    return seasonGames(await response.json());
  }
  async function snapshot(year, getSeason = fetchSeason) {
    let {results,upcoming} = await getSeason(year);
    let season = year, nextSeason = year;
    // In winter keep the last record until the first final of the new season.
    try {
      if (!results.length) {
        results = (await getSeason(year-1)).results;
        if (results.length) season = year - 1;
      } else if (!upcoming.length) {
        nextSeason = year + 1;
        upcoming = (await getSeason(nextSeason)).upcoming;
      }
    } catch { /* Keep the current year's games if the neighboring season is unavailable. */ }
    return {season,nextSeason,results,upcoming};
  }
  // The schedule uses official dates, even when a late game ends after midnight.
  function seasonCalendar({season,results,upcoming}) {
    const all=results.concat(upcoming).sort((a,b)=>a.start.localeCompare(b.start));
    const months=new Map();
    for (const game of all) {
      if (!game.day.startsWith(season+'-')) continue;
      const key=game.day.slice(0,7);
      if (!months.has(key)) months.set(key,new Map());
      const days=months.get(key), day=Number(game.day.slice(-2));
      if (!days.has(day)) days.set(day,[]);
      days.get(day).push(game);
    }
    return months;
  }
  function content() {
    return `<section class="sox-board inset" aria-label="Boston Red Sox regular season">
      <header>
        <svg class="pixel-icon" aria-hidden="true"><use href="#i-redsox"/></svg>
        <div><h2>Boston Red Sox</h2><span id="sox-season">Regular season</span></div>
        <strong id="sox-record">–</strong>
      </header>
      <div class="sox-layout" hidden>
        <section class="sox-calendar" aria-label="Season calendar">
          <div class="sox-month">
            <button type="button" data-month="-1" aria-label="Previous month">‹</button>
            <select id="sox-month" aria-label="Schedule month"></select>
            <button type="button" data-month="1" aria-label="Next month">›</button>
          </div>
          <div class="sox-week" aria-hidden="true"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
          <div id="sox-days"></div>
          <div id="sox-tally" role="group" aria-label="Month record"></div>
          <div id="sox-detail" aria-live="polite"></div>
        </section>
        <section id="sox-games" aria-label="Upcoming and recent games"></section>
      </div>
      <footer><span id="sox-status" role="status"></span><button class="raised" type="button" id="sox-retry" hidden>Retry</button>
      <a href="https://www.mlb.com/redsox/schedule" target="_blank" rel="noopener noreferrer">Full schedule ↗</a></footer>
    </section>`;
  }
  function init() {
    const games = document.querySelector('#sox-games');
    const status = document.querySelector('#sox-status');
    const retry = document.querySelector('#sox-retry');
    const month = document.querySelector('#sox-month');
    const grid = document.querySelector('#sox-days');
    const tally = document.querySelector('#sox-tally');
    const detail = document.querySelector('#sox-detail');
    const arrows = document.querySelectorAll('.sox-month button');
    let busy = false, loaded = null, calendar;
    function element(tag, text) {
      const node=document.createElement(tag);
      node.textContent=text;
      return node;
    }
    function describe(items) {
      detail.replaceChildren();
      for (const item of items) {
        const row=element('div',item.date+' '+item.matchup);
        row.append(element('b',item.result));
        detail.append(row);
      }
    }
    function renderMonth(preferred) {
      const days=calendar.get(month.value);
      const [year,number]=month.value.split('-').map(Number);
      const start=new Date(Date.UTC(year,number-1,1)).getUTCDay();
      const count=new Date(Date.UTC(year,number,0)).getUTCDate();
      for (const button of arrows) {
        const next=month.selectedIndex+Number(button.dataset.month);
        button.disabled=next<0 || next>=month.length;
      }
      grid.replaceChildren();
      let wins=0, losses=0, scheduled=0;
      const selected=days.has(preferred) ? preferred : days.keys().next().value;
      for (let n=1;n<=count;n++) {
        const items=days.get(n);
        const cell=element(items?'button':'span',n);
        if (n===1) cell.style.gridColumnStart=start+1;
        grid.append(cell);
        if (!items) continue;
        cell.type='button';
        cell.title=items.map(g=>g.date+' '+g.matchup+' · '+g.result).join('\n');
        cell.setAttribute('aria-label',cell.title);
        cell.setAttribute('aria-pressed',String(n===selected));
        // A split doubleheader stays neutral with one mark in each color.
        if (items.every(game=>game.mark===items[0].mark)) cell.dataset.result=items[0].mark;
        const marks=element('span','');
        for (const game of items) {
          if (game.mark==='W') wins++;
          else if (game.mark==='L') losses++;
          else if (game.mark==='◆') scheduled++;
          const mark=element('b',game.mark==='Live' && items.length>1 ? '●' : game.mark);
          mark.className=game.mark==='W'?'win':game.mark==='L'?'loss':'scheduled';
          marks.append(mark);
        }
        cell.append(marks);
        cell.onclick=()=>{
          grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
          cell.setAttribute('aria-pressed','true');
          describe(items);
          detail.scrollIntoView({block:'nearest'});
        };
      }
      tally.replaceChildren();
      if (wins + losses) {
        const bar=element('span','');
        bar.className='sox-split';
        bar.style.setProperty('--won',100*wins/(wins+losses)+'%');
        tally.append(element('span',wins+' W'),bar,element('span',losses+' L'));
      }
      if (scheduled) tally.append(element('span','◆ '+scheduled+' scheduled'));
      describe(days.get(selected));
    }
    month.onchange=()=>renderMonth();
    for (const button of arrows) button.onclick=()=>{
      month.selectedIndex+=Number(button.dataset.month);
      renderMonth();
    };
    function addGroup(label,year,items) {
      if (!items.length) return;
      const heading=element('h3',label);
      heading.append(element('small',year));
      games.append(heading);
      for (const item of items.slice(0,3)) {
        const inCalendar=calendar.has(item.day.slice(0,7));
        const row=element(inCalendar?'button':'div','');
        const date=element('time',item.date);
        date.dateTime=item.day;
        const score=element('b',item.result);
        if (item.mark==='L') score.className='loss';
        row.append(date,element('span',item.matchup),score);
        if (inCalendar) {
          row.type='button';
          row.onclick=()=>{
            month.value=item.day.slice(0,7);
            renderMonth(Number(item.day.slice(-2)));
            grid.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'});
          };
        }
        games.append(row);
      }
    }
    async function load() {
      if (busy || (loaded && Date.now() - loaded < 300000)) return;
      busy = true;
      retry.hidden = true;
      status.textContent = 'Checking MLB…';
      try {
        const year = Number(new Date().toLocaleDateString('en-US',{...eastern,year:'numeric'}));
        const data=await snapshot(year);
        const {results,upcoming,season,nextSeason}=data;
        if (!results.length && !upcoming.length) throw Error('Empty schedule');
        const record = results[0]?.record;
        document.querySelector('#sox-season').textContent = (record ? season : nextSeason) + ' regular season';
        const recordBoard=document.querySelector('#sox-record');
        recordBoard.textContent=record ? record.wins + '–' + record.losses : '–';
        recordBoard.setAttribute('aria-label',record ? record.wins+' wins, '+record.losses+' losses' : 'No record yet');
        calendar=seasonCalendar(data);
        month.replaceChildren();
        for (const key of calendar.keys()) {
          const date=new Date(key+'-01T12:00:00Z');
          month.add(new Option(date.toLocaleDateString('en-US',{...eastern,month:'long',year:'numeric'}),key));
        }
        const live=upcoming.find(game=>game.mark==='Live' && calendar.has(game.day.slice(0,7)));
        const focus=(live || results[0] || upcoming[0]).day;
        month.value=focus.slice(0,7);
        renderMonth(Number(focus.slice(-2)));
        games.replaceChildren();
        addGroup('Up next',nextSeason,upcoming);
        addGroup('Recent games',season,results);
        document.querySelector('.sox-layout').hidden=false;
        status.textContent = 'MLB · Times in ET';
        loaded = Date.now();
      } catch {
        status.textContent = loaded ? 'Showing last update' : 'MLB unavailable';
        retry.hidden = false;
      } finally { busy = false; }
    }
    document.addEventListener('portfolio:window-open',event => {
      if (event.detail.id === 'redsox') load();
    });
    retry.addEventListener('click',load);
  }
  if (typeof module === 'object' && module.exports) module.exports = {seasonGames,snapshot,seasonCalendar};
  else window.RedSox = {content,init};
})();
