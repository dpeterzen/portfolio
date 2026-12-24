// The same little set appears on the share card, where it stays on channel 01.
window.PortfolioTV = function television(set, channels) {
  const button = set.querySelector('.buddy');
  const station = set.querySelector('.tv-station');
  const glass = set.querySelector('canvas');
  const ctx = glass.getContext('2d');
  const root = document.documentElement;
  let channel = 0, timer, frame, snow, visible = false, hovered = false;
  let slide, receptionTimer, feedbackTimer, adjustment, drag;
  const rods = [...set.querySelectorAll('.aerial')];
  const angles = [23, 26];
  const min = 12, max = 98, degree = Math.PI / 180;
  // The rods share a hinge. Keep the tips 44° apart so both stay grabbable.
  const maxCombined = 180 - 44;
  const moving = () => visible && !document.hidden && root.dataset.motion === 'on';

  // Only the first tune and the occasional short interference need an animation
  // loop. Leave a faint, stationary layer of grain on the glass between them.
  function draw(strength, band) {
    if (!ctx) return;
    const {data, width, height} = snow;
    for (let y = 0, i = 0; y < height; y++) {
      const distance = (y / height - band) * 13;
      const hum = 1 / (1 + distance * distance);
      const row = 94 + 34 * hum + (Math.random() - .5) * 25 + (y % 2) * 7;
      const alpha = 255 * (.115 + strength * (.74 + .145 * hum));
      let grain = 0;
      for (let x = 0; x < width; x++) {
        grain = grain * .32 + (Math.random() + Math.random() - 1) * 141;
        const light = row + grain;
        data[i++] = light * .95;
        data[i++] = light;
        data[i++] = light * 1.04;
        data[i++] = alpha;
      }
    }
    ctx.putImageData(snow, 0, 0);
  }

  function tune(duration, interference = false) {
    cancelAnimationFrame(frame);
    if (!ctx || !snow) return;
    const start = performance.now();
    let last = -Infinity;
    function tick(now) {
      const t = (now - start) / duration;
      if (t >= 1 || !moving()) return draw(0, -1);
      frame = requestAnimationFrame(tick);
      if (now - last < 30) return;
      last = now;
      const fade = Math.min(1, Math.max(0, (t - .29) / .71));
      const strength = interference
        ? Math.min(1,t * 16) * (.78 + .07 * Math.sin(30 * t))
        : (1 - fade * fade * (3 - 2 * fade)) * (duration < 500 ? .75 : 1);
      draw(strength, ((now - start) / 630 % 1) * 1.4 - .2);
    }
    tick(start);
  }

  // Both sliders measure elevation above horizontal. The left one points
  // the other way, so raising it means rotating clockwise on screen.
  function position(index, value) {
    const angle = Math.max(min, Math.min(max, value));
    angles[index] = angle;
    const rod = rods[index];
    rod.style.setProperty('--angle', (index ? -angle : angle - 180) + 'deg');
    const handle = rod.firstElementChild;
    handle.setAttribute('aria-valuenow', Math.round(angle));
    handle.setAttribute('aria-valuetext', Math.round(angle) + ' degrees');
  }

  function adjust(index, value, animate = true) {
    cancelAnimationFrame(adjustment);
    const origin = angles[index];
    const delta = Math.max(min, Math.min(max, value)) - origin;
    const start = performance.now();
    function tilt(now) {
      const t = animate && moving() ? Math.min(1, (now - start) / 580) : 1;
      const spring = t === 1 ? 1 : 1 - Math.cos(9 * t) * Math.exp(-5 * t);
      position(index, origin + delta * spring);
      const limit = maxCombined - angles[index];
      if (angles[1 - index] > limit) position(1 - index, limit);
      if (t < 1) adjustment = requestAnimationFrame(tilt);
    }
    tilt(start);
  }

  function nudge(index) {
    adjust(index, angles[index] + (angles[index] < 38 ? 15 : -15));
  }

  // Hold the noisy picture long enough to grab a tip. Taking control
  // cancels the pending motor adjustment, even during its spring-back.
  function reception(delay = 18000 + Math.random() * 12000) {
    clearTimeout(receptionTimer);
    if (!moving() || drag) return;
    receptionTimer = setTimeout(() => {
      clearTimeout(timer);
      set.classList.add('snowy');
      tune(3000, true);
      receptionTimer = setTimeout(() => {
        nudge(Math.random() < .5 ? 0 : 1);
        restore();
      }, 2850);
    }, delay);
  }

  function restore() {
    clearTimeout(feedbackTimer);
    if (set.classList.contains('snowy')) {
      set.classList.remove('snowy');
      tune(410);
    }
    reception();
    schedule();
  }

  // A quick burst as the picture locks in. A run of key presses or taps
  // should feel like a single adjustment.
  function antennaFeedback() {
    if (!moving()) return;
    feedbackTimer = setTimeout(() => tune(430), 100);
  }

  rods.forEach((rod, index) => {
    const handle = rod.firstElementChild;
    handle.setAttribute('aria-valuemin', min);
    handle.setAttribute('aria-valuemax', max);
    position(index, angles[index]);
    handle.addEventListener('pointerdown', event => {
      if (drag || event.button !== 0) return;
      cancelAnimationFrame(adjustment);
      const length = set.getBoundingClientRect().width * .23;
      const angle = angles[index] * degree;
      drag = {
        handle, id:event.pointerId, x:event.clientX, y:event.clientY,
        dx:length * Math.cos(angle), dy:length * Math.sin(angle), moved:false
      };
      handle.setPointerCapture(event.pointerId);
      restore();
    });
    handle.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const x = event.clientX - drag.x, y = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(x,y) < 1.5) return;
      drag.moved = true;
      const dx = drag.dx + (index ? x : -x);
      adjust(index, Math.atan2(Math.max(.1,drag.dy - y), dx) / degree, false);
    });
    function release(event) {
      if (drag?.id !== event.pointerId) return;
      if (event.type === 'pointerup') {
        if (!drag.moved) nudge(index);
        antennaFeedback();
      }
      drag = null;
      reception();
      schedule();
    }
    handle.addEventListener('pointerup', release);
    handle.addEventListener('lostpointercapture', release);
    handle.addEventListener('pointercancel', release);
    handle.addEventListener('keydown', event => {
      const value = angles[index];
      const next = {ArrowUp:value+5, ArrowRight:value+5, ArrowDown:value-5, ArrowLeft:value-5, Home:min, End:max};
      if (!Object.hasOwn(next, event.key) || drag) return;
      event.preventDefault();
      adjust(index, next[event.key], false);
      restore();
      antennaFeedback();
    });
  });

  function fit() {
    if (!visible || !ctx) return;
    const bounds = glass.getBoundingClientRect();
    const scale = Math.min(3, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(bounds.width * scale));
    const h = Math.max(1, Math.round(bounds.height * scale));
    if (snow?.width === w && snow.height === h) return;
    glass.width = w;
    glass.height = h;
    snow = ctx.createImageData(w, h);
    draw(0, -1);
  }

  function show(index) {
    const direction = Math.sign(index - channel);
    channel = (index + channels.length) % channels.length;
    const app = channels[channel];
    slide?.cancel();
    const previous = station.lastElementChild;
    station.innerHTML = app.art;
    button.setAttribute('aria-label', 'Open ' + app.title);
    if (!previous || !moving() || !station.animate) return;

    // Pan the two icons together behind the fixed glass and grain.
    const distance = direction * 158;
    previous.style.transform = `translateX(${-distance}%)`;
    station.prepend(previous);
    slide = station.animate([
      {transform:`translateX(${distance}%)`},
      {transform:'translateX(0)'}
    ], {duration:430, easing:'cubic-bezier(.42,0,.2,1)'});
    slide.onfinish = slide.oncancel = () => previous.remove();
  }

  function schedule() {
    clearTimeout(timer);
    if (!moving() || drag || hovered || set.classList.contains('snowy') || set.querySelector(':focus-visible')) return;
    timer = setTimeout(() => {
      show(channel + 1);
      draw(0, -1);
      schedule();
    }, 5000);
  }

  function step(direction) {
    show(channel + direction);
    restore();
  }
  button.addEventListener('click', () => channels[channel].open());
  set.querySelectorAll('[data-tune]').forEach(key => {
    key.addEventListener('click', () => step(Number(key.dataset.tune)));
  });
  set.addEventListener('keydown', event => {
    if (event.defaultPrevented || drag) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });
  // Hold the choice under the pointer or keyboard focus while the visitor decides.
  set.addEventListener('pointerenter', event => { hovered = event.pointerType !== 'touch'; schedule(); });
  set.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  set.addEventListener('pointerdown', () => clearTimeout(timer));
  set.addEventListener('pointerup', schedule);
  set.addEventListener('pointercancel', schedule);
  set.addEventListener('focusin', schedule);
  set.addEventListener('focusout', () => queueMicrotask(schedule));

  function sync() {
    if (!moving()) {
      clearTimeout(feedbackTimer);
      clearTimeout(receptionTimer);
      set.classList.remove('snowy');
      if (drag) drag.handle.releasePointerCapture(drag.id);
      drag = null;
      cancelAnimationFrame(adjustment);
      slide?.cancel();
      cancelAnimationFrame(frame);
      if (visible && snow) draw(0, -1);
    } else reception(12000);
    schedule();
  }
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(root, {attributeFilter:['data-motion']});
  new ResizeObserver(fit).observe(glass);
  show(0);
  return function setVisible(showing) {
    visible = showing;
    if (showing) {
      fit();
      tune(1350);
    } else hovered = false;
    sync();
  };
};
