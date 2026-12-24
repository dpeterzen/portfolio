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
      if (sox.team.id !== teamId) continue;
      const game = {
        date:gameDay.format(new Date(officialDate + 'T12:00:00Z')),
        matchup:(home ? 'vs ' : 'at ') + other.team.name
      };
      if (status.abstractGameState === 'Final') {
        // Postponed games can carry a Final state but have no winner.
        if (typeof sox.isWinner !== 'boolean') continue;
        game.record = sox.leagueRecord;
        game.result = (sox.isWinner ? 'W ' : 'L ') + sox.score + '–' + other.score;
        results.push(game);
      } else if (status.abstractGameState === 'Live') {
        game.result = Number.isInteger(sox.score) && Number.isInteger(other.score)
          ? 'Live ' + sox.score + '–' + other.score : 'In progress';
        upcoming.push(game);
      } else if (status.abstractGameState === 'Preview') {
        game.result = status.startTimeTBD ? 'TBD' : gameTime.format(new Date(gameDate));
        upcoming.push(game);
      }
    }
    return {results:results.slice(-3).reverse(),upcoming:upcoming.slice(0,3)};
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
        season = year - 1;
        results = (await getSeason(season)).results;
      } else if (!upcoming.length) {
        nextSeason = year + 1;
        upcoming = (await getSeason(nextSeason)).upcoming;
      }
    } catch { /* Keep the current year's games if the neighboring season is unavailable. */ }
    return {season,nextSeason,results,upcoming};
  }
  function content() {
    return `<section class="sox-board inset" aria-label="Boston Red Sox regular season">
      <header>
        <svg class="pixel-icon" aria-hidden="true"><use href="#i-redsox"/></svg>
        <div><h2>Boston Red Sox</h2><span id="sox-season">Regular season</span></div>
        <strong id="sox-record">–</strong>
      </header>
      <div id="sox-games"></div>
      <footer><span id="sox-status" role="status"></span><button class="raised" type="button" id="sox-retry" hidden>Retry</button>
      <a href="https://www.mlb.com/redsox/schedule" target="_blank" rel="noopener noreferrer">Full schedule ↗</a></footer>
    </section>`;
  }
  function init() {
    const games = document.querySelector('#sox-games');
    const status = document.querySelector('#sox-status');
    const retry = document.querySelector('#sox-retry');
    let busy = false, loaded = null;
    function addGroup(label,items) {
      if (!items.length) return;
      const heading = document.createElement('h3');
      heading.textContent = label;
      games.append(heading);
      for (const item of items) {
        const row = document.createElement('div');
        for (const text of [item.date,item.matchup,item.result]) {
          const cell = document.createElement('span');
          cell.textContent = text;
          row.append(cell);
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
        const {results,upcoming,season,nextSeason} = await snapshot(year);
        if (!results.length && !upcoming.length) throw Error('Empty schedule');
        const record = results[0]?.record;
        document.querySelector('#sox-season').textContent = (record ? season : nextSeason) + ' regular season';
        document.querySelector('#sox-record').textContent = record ? record.wins + '–' + record.losses : '–';
        games.replaceChildren();
        addGroup('Up next · ' + nextSeason,upcoming);
        addGroup('Recent games · ' + season,results);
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
  if (typeof module === 'object' && module.exports) module.exports = {seasonGames,snapshot};
  else window.RedSox = {content,init};
})();
