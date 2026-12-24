const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('Coda discovery expands Main and unlocks a separate four-song playlist', async () => {
  const {playlistFor}=await import('../dist/playlist.js');
  const titles=tracks=>tracks.map(track=>track.title);
  const main=['Night Signal','Mirage','Sunskipper','Meteor Mail','Secret Floor'];
  const piano=['Clair de lune','Gymnopédie No. 1'];
  const originals=['Rooftops at Dusk','The Sleeping Tower'];
  assert.deepEqual(titles(playlistFor('main',false)),main.concat(originals));
  assert.deepEqual(titles(playlistFor('coda',false)),main.concat(originals));
  const expanded=playlistFor('main',true), coda=playlistFor('coda',true);
  assert.deepEqual(titles(expanded),main.concat(piano,originals));
  assert.deepEqual(titles(coda),piano.concat(originals));
  for (const song of coda) assert.ok(expanded.includes(song),'keep the same track when browsing lists');
});

test('each song has a recording and a sleeve', async () => {
  const {playlistFor}=await import('../dist/playlist.js');
  const {sleeve}=await import('../dist/sleeves.js');
  const tracks=playlistFor('main',true);
  const files=fs.readdirSync('dist/assets/music').filter(name=>name.endsWith('.mp3'));
  assert.deepEqual(tracks.map(track=>track.id+'.mp3').sort(),files.sort());
  assert.equal(new Set(tracks.map(track=>sleeve(track.id))).size,tracks.length);
});

test('automatic playback skips the bonus and never starts local files on its own', async () => {
  const {playlistFor,nextInQueue}=await import('../dist/playlist.js');
  for (const unlocked of [false,true]) {
    const main=playlistFor('main',unlocked);
    const bonus=main.findIndex(track=>track.bonus);
    assert.equal(nextInQueue(main,main[bonus-1]),bonus+1);
    assert.equal(nextInQueue(main,main[bonus]),-1);
    assert.equal(nextInQueue(main,main.at(-1)),-1);
  }
  const coda=playlistFor('coda',true).concat({file:{}},{file:{}});
  assert.equal(nextInQueue(coda,playlistFor('main',true)[0]),0);
  assert.equal(nextInQueue(coda,coda[1]),2);
  assert.equal(nextInQueue(coda,coda[3]),-1);
  assert.equal(nextInQueue(coda,coda[4]),5);
  assert.equal(nextInQueue(coda,coda[5]),-1);
});
