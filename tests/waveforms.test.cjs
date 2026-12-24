const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('each MP3 has a distinct seek preview ready before playback', async () => {
  const {waves}=await import('../dist/waveforms.js');
  const songs=fs.readdirSync('dist/assets/music').filter(name=>name.endsWith('.mp3')).sort();
  assert.deepEqual(Object.keys(waves).map(id=>id+'.mp3').sort(),songs);
  assert.equal(new Set(Object.values(waves)).size,songs.length);
  for (const encoded of Object.values(waves)) {
    const bars=Buffer.from(encoded,'base64');
    assert.equal(bars.length,384);
    assert.ok(Math.max(...bars)>Math.min(...bars));
  }
});

test('loudness bins keep quiet and loud passages in time order', async () => {
  const {envelope}=await import('../dist/envelope.js');
  const samples=new Float32Array(7680);
  assert.ok(envelope(samples).every(n=>n===0));
  samples.fill(.2,1920,3840);
  samples.fill(-.7,3840,5760);
  const bars=envelope(samples);
  assert.equal(bars[0],0);
  assert.ok(bars[96]>0 && bars[96]<bars[192]);
  assert.equal(bars[192],255);
  assert.equal(bars[288],0);
});
