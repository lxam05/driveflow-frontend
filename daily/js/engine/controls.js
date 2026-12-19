// Driving controls for touch, mouse and keyboard. Each touch control tracks its own pointer.
import { approach, clamp } from './math.js';
import { SPEC } from './car.js';

const LOCK = SPEC.wheelDegrees;
const EYE = '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const ARROW = { left: '<svg viewBox="0 0 24 24"><path d="M10 5 3 12l7 7v-4h11V9H10Z"/></svg>', right: '<svg viewBox="0 0 24 24"><path d="m14 5 7 7-7 7v-4H3V9h11Z"/></svg>' };
const WHEEL = `<svg viewBox="-50 -50 100 100">
  <circle r="44" class="rim"/><circle r="44" class="rim-shine"/>
  <path d="M-40 6 Q-24 2 -12 6 L-9 9 M40 6 Q24 2 12 6 L9 9 M0 12 V42" class="spoke"/>
  <circle r="12" class="boss"/><rect x="-3.5" y="-49" width="7" height="10" rx="2" class="mark"/></svg>`;

export function createControls(mount, round, { onRestart, onCamera } = {}) {
  const spec = { wheel: true, d: 'D', r: true, hb: 'hold', check: true, indicators: false, ...(round.instance.controls ?? {}) };
  const input = round.input;
  input.custom = {};
  const releases = [];
  const root = document.createElement('div');
  root.className = 'controls';
  mount.append(root);
  const nodes = {};

  const el = (tag, cls, html = '', parent = root) => {
    const node = document.createElement(tag);
    node.className = cls;
    node.innerHTML = html;
    if (tag === 'button') { node.type = 'button'; node.tabIndex = -1; }
    parent.append(node);
    return node;
  };

  // press-and-hold that survives multi-touch
  function hold(node, onDown, onUp) {
    let id = null;
    const release = (e) => {
      if (id === null || (e && e.pointerId !== id)) return;
      id = null;
      node.classList.remove('down');
      onUp?.();
    };
    node.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (id !== null) return;
      id = e.pointerId;
      try { node.setPointerCapture(id); } catch { /* pointer already gone */ }
      node.classList.add('down');
      onDown();
    });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) node.addEventListener(t, release);
    releases.push(() => release());
  }

  // ---- check + signals ----
  const actions = el('div', 'actions');
  const signal = (side, key) => {
    const b = el('button', `act ind ${side}`, `${ARROW[side]}<span>Signal</span><kbd>${key}</kbd>`, actions);
    b.setAttribute('aria-label', `Signal ${side}`);
    hold(b, () => round.setIndicator(side));
    nodes[side] = b;
  };
  if (spec.indicators && spec.indicators !== 'right') signal('left', 'Q');
  if (spec.check) {
    nodes.check = el('button', 'act check', `${EYE}<span>Check</span><kbd>C</kbd>`, actions);
    nodes.check.setAttribute('aria-label', 'Check mirrors and blind spots');
    hold(nodes.check, () => round.check());
  }
  if (spec.indicators && spec.indicators !== 'left') signal('right', 'E');

  // ---- steering wheel ----
  let wheel = 0, centring = false, drag = null;
  if (spec.wheel) {
    const holder = el('div', 'wheel-wrap');
    nodes.wheel = el('div', 'wheel', WHEEL, holder);
    nodes.wheel.setAttribute('aria-label', 'Steering wheel');
    el('div', 'keys', '<kbd>A</kbd><kbd>D</kbd><span>steer</span>', holder);
    const centre = el('button', 'centre', '&#8634;', holder);
    centre.setAttribute('aria-label', 'Straighten the wheel (X)');
    hold(centre, () => { centring = true; });
    const angleAt = (e) => {
      const r = holder.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    };
    nodes.wheel.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { nodes.wheel.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      drag = { id: e.pointerId, last: angleAt(e) };
      centring = false;
      round.start();
    });
    nodes.wheel.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = angleAt(e);
      const delta = Math.atan2(Math.sin(now - drag.last), Math.cos(now - drag.last));
      drag.last = now;
      wheel = clamp(wheel + (delta * 180) / Math.PI / LOCK, -1, 1); // turns exactly as far as your finger
    });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      nodes.wheel.addEventListener(t, (e) => { if (drag?.id === e.pointerId) drag = null; });
    }
  }

  // ---- pedals ----
  const held = { d: false, r: false, hb: false };
  const pedals = el('div', 'pedals');
  const pedal = (id, cls, label, sub, key) => {
    nodes[id] = el('button', `pedal ${cls}`, `<b>${label}</b><small>${sub}</small><kbd>${key}</kbd>`, pedals);
    return nodes[id];
  };
  if (spec.hb) {
    pedal('hb', 'hb', 'HB', 'brake', 'Space');
    if (spec.hb === 'toggle') hold(nodes.hb, () => round.action('handbrake'));
    else hold(nodes.hb, () => { held.hb = true; round.start(); }, () => { held.hb = false; });
  }
  if (spec.d) {
    pedal('d', 'fwd', spec.d, spec.d === 'D' ? 'drive' : '', 'W');
    hold(nodes.d, () => { held.d = true; round.start(); }, () => { held.d = false; });
  }
  if (spec.r) {
    pedal('r', 'rev', 'R', 'reverse', 'S');
    hold(nodes.r, () => { held.r = true; round.start(); }, () => { held.r = false; });
  }

  // ---- keyboard ----
  const keys = new Set();
  const DRIVING = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
  const onKey = (e) => {
    const down = e.type === 'keydown';
    const k = e.code;
    if (e.defaultPrevented) return; // a card already used this key (Space / Enter on "Go" must not also hit the handbrake)
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (mount.querySelector('.overlay.show')) return; // cards handle their own keys
    if (DRIVING.includes(k)) e.preventDefault();
    if (down) keys.add(k); else keys.delete(k);
    if (!down || e.repeat) return;
    if (k === 'KeyR') return onRestart?.();
    if (k === 'KeyV') return onCamera?.();
    if (DRIVING.includes(k)) round.start();
    if (spec.check && ['KeyC', 'KeyJ', 'KeyK', 'KeyL'].includes(k)) round.check();
    if (nodes.left && k === 'KeyQ') round.setIndicator('left');
    if (nodes.right && k === 'KeyE') round.setIndicator('right');
    if (spec.wheel && k === 'KeyX') centring = true;
    if (spec.hb === 'toggle' && k === 'Space') round.action('handbrake');
  };
  const onBlur = () => { keys.clear(); Object.assign(held, { d: false, r: false, hb: false }); for (const r of releases) r(); };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  window.addEventListener('blur', onBlur);

  return {
    update(dt) {
      if (round.done) return;
      const right = keys.has('KeyD') || keys.has('ArrowRight'), left = keys.has('KeyA') || keys.has('ArrowLeft');
      const turn = (right ? 1 : 0) - (left ? 1 : 0);
      if (turn) { centring = false; wheel = clamp(wheel + turn * SPEC.wheelRate * dt, -1, 1); }
      else if (centring) { wheel = approach(wheel, 0, SPEC.centreRate * dt); if (!wheel) centring = false; }
      // the wheel stays put when stopped and straightens itself as the car rolls
      else if (!drag && !left && !right && !spec.holdWheel) wheel -= wheel * Math.min(1, SPEC.selfCentre * Math.abs(round.car.v) * dt);
      input.wheel = wheel;
      const fwd = !!spec.d && (held.d || keys.has('KeyW') || keys.has('ArrowUp'));
      const rev = !!spec.r && (held.r || keys.has('KeyS') || keys.has('ArrowDown'));
      input.drive = fwd === rev ? 0 : fwd ? 1 : -1;
      input.brake = spec.hb === 'hold' && (held.hb || keys.has('Space'));
      nodes.d?.classList.toggle('key', fwd);
      nodes.r?.classList.toggle('key', rev);
    },
    draw() {
      if (nodes.wheel) nodes.wheel.style.transform = `rotate(${wheel * LOCK}deg)`;
      nodes.left?.classList.toggle('on', round.indicator === 'left');
      nodes.right?.classList.toggle('on', round.indicator === 'right');
      nodes.hb?.classList.toggle('on', round.car.handbrake || input.brake);
      // glow whatever the player should press next
      const next = [round.instance.next?.() ?? []].flat();
      for (const [id, node] of Object.entries(nodes)) node.classList.toggle('hint', !round.done && next.includes(id));
    },
    dispose() {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', onBlur);
      root.remove();
    },
  };
}
