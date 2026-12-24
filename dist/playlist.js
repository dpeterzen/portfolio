// Both playlists share track objects so switching lists keeps the playhead.
const main = [
  {id:'keep', title:'Night Signal', duration:66.3, bpm:116},
  {id:'dune', title:'Mirage', duration:96.1, bpm:80},
  {id:'sunskipper', title:'Sunskipper', duration:123.2, bpm:112},
  {id:'meteor-mail', title:'Meteor Mail', duration:132, bpm:166},
  {id:'vault', title:'Secret Floor', duration:96, bpm:116, bonus:true}
];
const piano = [
  {id:'coda', title:'Clair de lune', artist:'Claude Debussy', duration:313.8, bpm:43},
  {id:'gymnopedie', title:'Gymnopédie No. 1', artist:'Erik Satie', duration:181.6, bpm:78}
];
const originals = [
  {id:'rooftops', title:'Rooftops at Dusk', duration:82, bpm:64},
  {id:'tower', title:'The Sleeping Tower', duration:88, bpm:80}
];

export function playlistFor(name, codaUnlocked) {
  if (!codaUnlocked) return main.concat(originals);
  return name==='coda' ? piano.concat(originals) : main.concat(piano,originals);
}

// Skip the opt-in bonus without cutting off the songs that follow it.
// The visitor starts the bonus and their own files explicitly.
export function nextInQueue(tracks, current) {
  if (current.bonus) return -1;
  const from=tracks.indexOf(current);
  return tracks.findIndex((track,index) => index>from && !track.bonus && (!track.file || current.file));
}
