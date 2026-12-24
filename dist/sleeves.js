// Tiny square sleeves drawn on a 20-pixel grid. Only these built-in paths
// are used here, including for songs imported from the listener's device.
const art = {
  dune: [
    ['#66345c','M0 0h20v20H0z'],['#cb5353','M0 4h20v16H0z'],['#ff9956','M0 8h20v12H0z'],
    ['#ffe68b','M11 4h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1H9V6h1V5h1zM3 2h1v1H3zM5 6h1v1H5z'],
    ['#ec6539','M0 9h4v1h2v1h3v1h5v-1h4v-1h2v10H0z'],
    ['#983049','M20 11h-3v1h-3v1h-3v1H7v1H4v1H0v4h20z'],
    ['#391c3e','M0 12h2v1h3v1h2v1h2v1h2v1h5v-1h4v4H0z']
  ],
  keep: [
    ['#171942','M0 0h20v20H0z'],['#403585','M0 7h20v13H0z'],['#7261c9','M0 11h20v9H0z'],
    ['#a1f1ff','M3 3h1v1H3zm2 5h1v1H5zm12-6h1v1h-1zm-2 4h1v1h-1zM0 13h20v3H0z'],
    ['#212653','M0 10h2v4h3v-2h2v3h8v-4h3v4h2v5H0z'],
    ['#0f1331','M11 4h1v4h1v3h1v9H8v-6h1v-3h1V8h1z'],
    ['#ffae77','M11 3h1v2h-1zm-1 10h2v2h-2zm-7 3h1v1H3zm13-2h1v2h-1z'],
    ['#98bcff','M9 2h1v1H9zM8 3h1v2H8zm1 2h1v1H9zm4-3h1v1h-1zm1 1h1v2h-1zm-1 2h1v1h-1z']
  ],
  sunskipper: [
    ['#168cb0','M0 0h20v20H0z'],['#76e2cf','M0 7h20v13H0z'],
    ['#fff1b4','M0 6h3V5h3v2h2v1H0zm14 4h3V9h3v2h-6z'],
    ['#ffb52f','M9 3h4v1h2v2h1v4h-1v2h-2v1H9v-1H7v-2H6V6h1V4h2z'],
    ['#fff073','M9 4h4v1h1v1h1v3H7V6h1V5h1z'],
    ['#ed5a36','M0 10h4v1h3v1h2v1h6v-1h5v8H0z'],
    ['#77254f','M0 13h3v1h4v1h5v-1h4v-1h4v7H0z'],
    ['#351e4e','M0 18h5v-1h3v-1h3v1h4v-1h2v-1h3v5H0z']
  ],
  'meteor-mail': [
    ['#1b174b','M0 0h20v20H0z'],['#3c3179','M0 11h20v9H0z'],
    ['#6557c9','M2 9h2V7h3V6h3V5h3V4h2V3h2V2h3v3h-2v2h-2v3h-3v2h-2v2H9v2H5z'],
    ['#32bcde','M4 10h2V9h2V8h3V7h2V6h2V5h2v1h-1v1h-2v2h-2v3h-2v1H9v1H5z'],
    ['#99ffe6','M4 10h4V9h2V8h3v1h-2v1h-1v1H9v2H8v2H4z'],
    ['#fffede','M5 9h1v2h2v1H6v2H5v-2H3v-1h2zM2 3h1v1H2zm5-1h1v1H7zm10 10h1v1h-1zm-4 3h1v1h-1z'],
    ['#141338','M0 17h3v1h8v-1h2v1h3v-2h2v-1h2v5H0z']
  ],
  vault: [
    ['#24112e','M0 0h20v20H0z'],['#753478','M3 16V6h1V4h2V3h2V2h4v1h2v1h2v2h1v10z'],
    ['#fd6693','M5 15V7h1V5h2V4h4v1h2v2h1v8z'],
    ['#ffda94','M7 14V8h1V7h1V6h2v1h1v1h1v6z'],
    ['#391e52','M6 12h8v2h2v2h2v2h2v2H0v-2h2v-2h2v-2h2z'],
    ['#c564dd','M6 12h8v1H6zm-2 2h12v1H4zm-2 2h16v1H2zm-2 2h20v1H0z']
  ],
  coda: [
    ['#0d2543','M0 0h20v20H0z'],['#254669','M0 6h20v14H0z'],
    ['#8bd9dd','M10 3h4v1h2v2h1v4h-1v1h-2v1h-4v-1H9V9H8V6h1V4h1zM3 3h1v1H3zM5 8h1v1H5z'],
    ['#fffdd7','M10 4h4v1h1v1h1v3h-1v1h-1v1h-4v-1H9V6h1z'],
    ['#0f2640','M0 8h2v2h2v1h1v1h3v1h8v-1h2v-1h2v9H0z'],
    ['#6ccdd2','M8 14h8v1H8zm2 2h4v1h-4zm-2 2h4v1H8z']
  ],
  gymnopedie: [
    ['#183837','M0 0h20v20H0z'],['#739889','M3 4h14v12H3z'],
    ['#ffefcb','M3 5h14v10H3z'],['#153237','M5 5h1v6H5zm3 0h1v6H8zm5 0h1v6h-1zm2 0h1v6h-1z'],
    ['#aa9773','M5 11h1v4H5zm3 0h1v4H8zm3-6h1v10h-1zm2 6h1v4h-1zm2 0h1v4h-1z']
  ],
  rooftops: [
    ['#613d82','M0 0h20v20H0z'],['#cf678b','M0 5h20v15H0z'],['#ffac79','M0 9h20v11H0z'],
    ['#fff1b3','M13 4h3v1h1v1h1v3h-1v1h-1v1h-3v-1h-1V9h-1V6h1V5h1zM2 5h5v1H2zM8 2h1v1H8z'],
    ['#86446a','M0 12h3v-2h4v3h2v-2h3v2h4v-1h2v-2h2v10H0z'],
    ['#331e48','M0 10h3V6h1v4h3v1h1v1h1v8H0zM11 15h1v-1h1v-1h5v1h2v6h-9zM1 7h5v1H1z'],
    ['#ffc08a','M2 14h1v2H2zm3 0h1v2H5zm9 2h2v2h-2z']
  ],
  tower: [
    ['#141934','M0 0h20v20H0z'],['#344576','M0 9h20v11H0z'],['#6481b5','M0 13h20v7H0z'],
    ['#ffeabc','M5 3h2v1H6v3h1v1h3V7h1v2h-1v1H5V9H4V8H3V5h1V4h1zM2 2h1v1H2zM17 6h1v1h-1zM7 12h1v1H7z'],
    ['#151632','M0 14h2v1h3v1h3v-1h3V9h-1V8h1V7h1V5h1V2h1v3h1v2h1v1h1v1h-1v6h2v-1h2v6H0z'],
    ['#7864b1','M10 8h1V7h1V5h1v3zM11 10h1v5h-1z'],
    ['#ffc577','M13 10h1v2h-1zM4 17h1v1H4zm13-1h1v1h-1z']
  ],
  local: [['#433353','M0 0h20v20H0z'],['#fdd595','M8 5h3V4h5v10h-1v1h-4v-3h3V7h-3v1h-1v8H9v1H5v-1H4v-2h1v-1h3z']]
};

export function sleeve(id='local') {
  return '<svg aria-hidden="true" viewBox="0 0 20 20" class="track-cover">'+
    art[id].map(([fill,d])=>'<path fill="'+fill+'" d="'+d+'"/>').join('')+'</svg>';
}
