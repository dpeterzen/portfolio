import {waves} from './waveforms.js?v=2';
import {envelope} from './envelope.js';

// Keep the native range for touch, keyboard and screen readers. Only the playhead
// and the clipping edge change while playing. Resize rebuilds the bar outlines.
export function createScrubber(range,format) {
  const rail=range.parentElement;
  const svg=rail.querySelector('svg');
  const hint=rail.querySelector('span');
  const cache=new WeakMap();
  let track;

  function draw() {
    const data=cache.get(track),width=rail.clientWidth;
    if (!width || !track) return;
    const count=Math.max(1,Math.min(384,Math.floor(width/5)));
    svg.setAttribute('viewBox','0 0 '+(count*5)+' 32');
    let path='';
    for(let i=0;i<count;i++){
      let height=1;
      if(data) {
        const a=Math.floor(i*data.length/count),b=Math.floor((i+1)*data.length/count);
        let sum=0;
        for(let j=a;j<b;j++) sum+=data[j];
        height+=Math.round(13*sum/((b-a)*255));
      }
      path+='M'+(i*5+1)+' '+(16-height)+'h3v'+height*2+'h-3z';
    }
    for(const layer of svg.children) layer.setAttribute('d',path);
  }
  new ResizeObserver(draw).observe(rail);
  range.onpointermove=range.onpointerdown=event=>{
    const rect=rail.getBoundingClientRect();
    const ratio=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
    hint.style.left='clamp(62px,'+100*ratio+'%,100% - 62px)';
    hint.textContent=format(ratio*range.max);
  };
  return {
    select(next) {
      track=next;
      if(next.id && !cache.has(next)) cache.set(next,Uint8Array.from(atob(waves[next.id]),c=>c.charCodeAt(0)));
      hint.textContent='';
      draw();
    },
    // Decode only local songs the visitor plays, with a memory bound for long files.
    async local(song) {
      if(!song.file || cache.has(song) || song.duration>600 || song.file.size>32*1024*1024) return;
      cache.set(song,null);
      try {
        const decoder=new OfflineAudioContext(1,1,8000);
        const decoded=await decoder.decodeAudioData(await song.file.arrayBuffer());
        cache.set(song,envelope(decoded.getChannelData(0)));
        if(song===track) draw();
      } catch { /* Playback and seeking still work without a waveform decoder. */ }
    }
  };
}
