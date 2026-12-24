// One small loudness envelope per song. The same bins work from Mini to full screen.
export function envelope(samples) {
  const bins=new Float32Array(384);
  for (let i=0;i<bins.length;i++) {
    const start=Math.floor(i*samples.length/bins.length),end=Math.floor((i+1)*samples.length/bins.length);
    let energy=0;
    for(let j=start;j<end;j++) energy+=samples[j]*samples[j];
    bins[i]=Math.sqrt(energy/Math.max(1,end-start));
  }
  // Give quiet piano passages space, and keep a single loud hit from flattening the rest.
  const sorted=bins.slice().sort();
  const floor=sorted[Math.floor(.1*bins.length)]*.72;
  const range=Math.max(.00001,sorted[Math.floor(.985*bins.length)]-floor);
  return Uint8Array.from(bins,n=>Math.round(255*Math.max(0,Math.min(1,(n-floor)/range))**.76));
}
