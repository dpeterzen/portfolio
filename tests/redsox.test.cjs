const assert = require('node:assert/strict');
const {seasonGames,snapshot} = require('../dist/redsox.js');

const boston = {team:{id:111,name:'Boston Red Sox'},score:4,isWinner:true,leagueRecord:{wins:2,losses:1}};
const rival = {team:{id:1,name:'Visitors'},score:1,isWinner:false};
const game = (state,teams,time,extra={}) => ({
  officialDate:'2026-05-03',gameDate:time,teams,
  status:{abstractGameState:state,...extra}
});
const {results,upcoming} = seasonGames({dates:[{games:[
  game('Final',{home:boston,away:rival},'2026-05-03T22:00:00Z'),
  game('Final',{away:{...boston,score:0,isWinner:false},home:rival},'2026-05-03T17:00:00Z'),
  game('Final',{home:{team:boston.team},away:rival},'2026-05-03T23:00:00Z',{detailedState:'Postponed'}),
  game('Preview',{home:rival,away:boston},'2026-05-04T00:10:00Z'),
  game('Preview',{home:boston,away:rival},'2026-05-04T07:33:00Z',{startTimeTBD:true})
]}]});
assert.equal(results.length,2);
assert.deepEqual(results.map(g=>g.result),['W 4–1','L 0–1']);
assert.equal(results[0].matchup,'vs Visitors');
assert.deepEqual(results[0].record,boston.leagueRecord);
assert.equal(upcoming[0].matchup,'at Visitors');
assert.equal(upcoming[0].date,'May 3');
assert.match(upcoming[0].result,/8:10\sPM/);
assert.equal(upcoming[1].result,'TBD');

(async () => {
  const getSeason = async year => year===2026 ? {results,upcoming:[]} : {results:[],upcoming};
  const winter = {season:2026,nextSeason:2027,results,upcoming};
  assert.deepEqual(await snapshot(2026,getSeason),winter);
  assert.deepEqual(await snapshot(2027,getSeason),winter);
  assert.deepEqual(await snapshot(2026,async year=>{
    assert.equal(year,2026);
    return {results,upcoming};
  }),{season:2026,nextSeason:2026,results,upcoming});
  const partial = await snapshot(2026,async year=>{
    if (year>2026) throw Error('Next schedule unavailable');
    return getSeason(year);
  });
  assert.deepEqual(partial.results,results);
  assert.deepEqual(partial.upcoming,[]);
  console.log('PASS: doubleheaders, postponements, official dates, Eastern times, offseason records and partial schedules.');
})().catch(error=>{console.error(error);process.exitCode=1});
