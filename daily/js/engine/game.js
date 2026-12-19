// Runs one mini-game full screen: how-to card -> play -> round card. Restartable at any time.
// Resolves with the result, or null if the player leaves.
import * as THREE from '../../vendor/three.module.min.js';
import { makeKit } from './kit.js';
import { createView } from './view.js';
import { createControls } from './controls.js';
import { Round, GRADE2_FAIL, countGrade, isPass } from './round.js';
import { seededRng } from './math.js';
import { createSound } from './sound.js';

const STEP = 1 / 60;
// Phone layout (upright, or a phone turned sideways). Must match the media query in css/game.css.
export const PHONE = '(max-width: 600px), (max-height: 520px) and (pointer: coarse)';
export const formatTime = (ms) => {
  const s = ms / 1000, m = Math.floor(s / 60);
  return m ? `${m}:${(s % 60).toFixed(1).padStart(4, '0')}` : `${s.toFixed(1)}s`;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Instructions name controls with tokens, so a keyboard player reads "Hold W" and a phone player reads "Hold D".
const LABELS = {
  keys: { D: 'W', R: 'S', GAS: 'W', CHECK: 'C', HB: 'Space', SIGL: 'Q', SIGR: 'E' },
  touch: { D: 'D', R: 'R', GAS: 'GAS', CHECK: 'CHECK', HB: 'HANDBRAKE', SIGL: 'left arrow', SIGR: 'right arrow' },
};
const fill = (text, kind) => String(text).replace(/\{(\w+)\}/g, (m, k) => LABELS[kind]?.[k] ?? m);
const key = (...caps) => caps.map((c) => `<kbd>${c}</kbd>`).join('');

export function playRound({ mount, level, seed, number = 1, total = 1, label = 'Practice' }) {
  return new Promise((resolve) => {
    const stage = document.createElement('div');
    stage.className = 'stage';
    stage.innerHTML = `
      <header class="hud">
        <div class="hud-left">
          <button type="button" class="pill quit" tabindex="-1">Back</button>
          <div class="title"><strong>${esc(level.name)}</strong><small>${total > 1 ? `Round ${number} of ${total}` : esc(label)}</small></div>
        </div>
        <div class="hud-right">
          <button type="button" class="pill more" tabindex="-1" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
          <div class="menu">
          <button type="button" class="pill sound" tabindex="-1" aria-label="Sound" aria-pressed="true" title="Sound (M)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="on" d="M16 9a4 4 0 0 1 0 6M18.5 6.500a8 8 0 0 1 0 11"/><path class="off" d="m16 9 6 6m0-6-6 6"/></svg></button>
          <button type="button" class="pill cam" tabindex="-1">Camera <kbd>V</kbd></button>
          <button type="button" class="pill restart" tabindex="-1">Restart <kbd>R</kbd></button>
          <button type="button" class="pill leave" tabindex="-1">Back</button>
          </div>
        </div>
        <div class="chips"><div class="chip time"><b class="clock">0.0s</b><small>time</small></div><div class="faults"><div class="chip g2"><b class="grade2">0/${GRADE2_FAIL}</b><small>grade 2</small></div><div class="chip g3"><b class="grade3">0</b><small>grade 3</small></div></div></div>
      </header>
      <div class="instruction" role="status"></div>
      <div class="gauges"></div>
      <div class="toasts" aria-live="polite"></div>
      <div class="overlay"></div>`;
    mount.append(stage);
    const q = (s) => stage.querySelector(s);

    // which device is this? starts from the hardware, then follows what the player actually uses
    let rawInstruction = '';
    const showInstruction = () => {
      const text = fill(rawInstruction, stage.dataset.input);
      const n = q('.instruction');
      if (n.textContent !== text) n.textContent = text;
    };
    const setInput = (kind) => { stage.dataset.input = kind; showInstruction(); };
    setInput(window.matchMedia('(hover: hover) and (pointer: fine)').matches ? 'keys' : 'touch');
    const onTouch = () => setInput('touch');
    const onAnyKey = (e) => { if (!e.metaKey && !e.ctrlKey) setInput('keys'); };
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('keydown', onAnyKey);

    const phone = window.matchMedia(PHONE);
    const gauges = new Map();
    let lastToast = { text: '', at: 0 };
    const hud = {
      instruction(text) { rawInstruction = text; showInstruction(); },
      toast(text, grade) {
        if (!grade && phone.matches) return; // a small screen only speaks up for a grade 2 or 3
        const now = performance.now();
        if (text === lastToast.text && now - lastToast.at < 4000) { lastToast.at = now; return; } // never spam
        lastToast = { text, at: now };
        const t = document.createElement('div');
        t.className = `toast g${grade ?? 0}`;
        t.textContent = fill(grade ? `Grade ${grade}  ${text}` : text, stage.dataset.input);
        q('.toasts').replaceChildren(t);
        setTimeout(() => t.remove(), 1900);
        if (grade) navigator.vibrate?.(grade === 3 ? [60, 40, 60] : 40);
      },
      // value and band are 0..1; pass value = null to remove
      gauge(id, label, value, band) {
        let g = gauges.get(id);
        if (value === null) { g?.remove(); gauges.delete(id); return; }
        if (!g) {
          g = document.createElement('div');
          g.className = 'gauge';
          g.innerHTML = '<span></span><div class="bar"><em></em><i></i></div>';
          q('.gauges').append(g);
          gauges.set(id, g);
        }
        g.querySelector('span').textContent = label;
        const v = Math.max(0, Math.min(1, value));
        g.querySelector('i').style.left = `${v * 100}%`;
        const em = g.querySelector('em');
        if (band) { em.style.left = `${band[0] * 100}%`; em.style.width = `${(band[1] - band[0]) * 100}%`; }
        g.classList.toggle('good', !!band && v >= band[0] && v <= band[1]);
      },
    };

    // sound can only start from a tap or a key press; the one that opened the round counts
    const sound = createSound();
    const showSound = () => q('.sound').setAttribute('aria-pressed', String(!sound.muted));
    const toggleSound = () => { sound.toggle(); showSound(); };
    const onGesture = () => sound.wake();
    window.addEventListener('keydown', onGesture);
    window.addEventListener('pointerdown', onGesture);
    window.addEventListener('pointerup', onGesture); // iPhones unlock on release
    const onSoundKey = (e) => { if (e.code === 'KeyM' && !e.repeat && !e.metaKey && !e.ctrlKey) toggleSound(); };
    window.addEventListener('keydown', onSoundKey);
    stage.addEventListener('click', (e) => { if (e.target.closest('.pill, .overlay button')) sound.play('button'); });
    q('.sound').onclick = toggleSound;
    showSound();
    sound.wake();

    const view = createView(THREE, stage);
    const kit = makeKit(THREE);
    const carMesh = kit.car({ color: kit.C.blue, lPlates: true });
    view.scene.add(carMesh);

    // a bright wedge that sweeps left, behind, right whenever the driver checks
    const beam = new THREE.Mesh(
      new THREE.CircleGeometry(10, 16, -0.4, 0.8),
      new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }),
    );
    beam.rotation.order = 'YXZ';
    beam.rotation.x = -Math.PI / 2;
    beam.renderOrder = 2;
    view.scene.add(beam);

    let world, round, controls, guide, guideKey, sweep, sweepArc = 'rear', seenChecks, paused, endTimer = null, started = false;
    let raf = 0, last = 0, acc = 0;

    function build() {
      clearTimeout(endTimer);
      endTimer = null;
      controls?.dispose();
      view.seeAll();
      sound.reset();
      if (world) view.scene.remove(world);
      for (const g of gauges.values()) g.remove();
      gauges.clear();
      q('.toasts').replaceChildren();
      q('.overlay').classList.remove('show');
      world = new THREE.Group();
      view.scene.add(world);
      round = new Round(level, { THREE, kit, scene: world, rng: seededRng(`${seed}:${level.id}`), hud });
      if (round.instance.camera) view.setCamera(round.instance.camera);
      controls = createControls(stage, round, { onRestart: restart, onCamera: () => view.cycle() });
      guide = null;
      guideKey = '';
      sweep = 0;
      seenChecks = 0;
      window.__round = round; // handy for testing in the console
    }

    function restart() { build(); paused = false; started = true; }

    const cleanup = () => {
      cancelAnimationFrame(raf);
      clearTimeout(endTimer);
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('keydown', onAnyKey);
      window.removeEventListener('keydown', onCardKey);
      window.removeEventListener('keydown', onGesture);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('pointerup', onGesture);
      window.removeEventListener('keydown', onSoundKey);
      sound.dispose();
      controls.dispose();
      view.dispose();
      stage.remove();
      delete window.__round;
    };
    const quit = (value) => { cleanup(); resolve(value); };
    const onHidden = () => { last = 0; acc = 0; };
    document.addEventListener('visibilitychange', onHidden);

    // Enter / Space take the main button on a card, R retries, Esc leaves
    const onCardKey = (e) => {
      if (e.repeat) return;
      if (e.code === 'Escape') return quit(null);
      if (!q('.overlay.show')) return;
      if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); q('.overlay .primary')?.click(); }
      if (e.code === 'KeyR' && started) q('.overlay .retry')?.click();
    };
    window.addEventListener('keydown', onCardKey);
    q('.quit').onclick = () => quit(null);
    q('.leave').onclick = () => quit(null);
    q('.cam').onclick = () => view.cycle();
    q('.restart').onclick = () => { showMenu(false); restart(); };
    // on a phone the buttons live in a drop-down; it closes on a tap anywhere else
    const showMenu = (open) => {
      q('.menu').classList.toggle('open', open);
      q('.more').setAttribute('aria-expanded', String(open));
    };
    q('.more').onclick = () => showMenu(!q('.menu').classList.contains('open'));
    stage.addEventListener('pointerdown', (e) => { if (!e.target.closest('.hud-right')) showMenu(false); });

    function showCard(html, buttons) {
      const overlay = q('.overlay');
      overlay.innerHTML = `<div class="sheet">${html}<div class="buttons"></div></div>`;
      for (const [label, cls, onClick] of buttons) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = cls;
        b.innerHTML = label;
        b.onclick = () => { overlay.classList.remove('show'); b.blur(); onClick(); };
        overlay.querySelector('.buttons').append(b);
      }
      overlay.classList.add('show');
    }

    function finishCard() {
      const r = round.result();
      const counts = new Map();
      for (const f of r.faults) {
        const k = `${f.grade}|${f.message}`;
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
      const technique = r.ratings.map((t) => `<li class="${t.seconds > 0.05 ? 'g1' : 'clean'}"><span>${esc(t.label)}: ${esc(t.word)}</span><b>${t.seconds ? `+${t.seconds}s` : 'No time added'}</b></li>`).join('');
      const rows = [...counts].map(([k, n]) => {
        const [grade, message] = k.split('|');
        return `<li class="g${grade}"><span>${esc(message)}${n > 1 ? ` &times;${n}` : ''}</span><b>Grade ${grade}</b></li>`;
      }).join('');
      showCard(
        `<small>${esc(level.name)}</small><h2 class="score">${formatTime(r.total)} <em class="${r.passed ? 'pass' : 'fail'}">${r.passed ? 'PASS' : 'FAIL'}</em></h2>
         <ul class="sums"><li><span>Driving</span><b>${formatTime(r.driving)}</b></li>${technique}${rows || '<li class="clean"><span>No faults</span><b>Clean</b></li>'}</ul>`,
        [
          [`${number < total ? 'Next round' : total > 1 ? 'See results' : 'Done'} <span class="keys">${key('Enter')}</span>`, 'primary', () => quit(r)],
          [`Retry round <span class="keys">${key('R')}</span>`, 'retry', restart],
        ],
      );
    }

    function howTo() {
      const c = level.controls ?? round.instance.controls ?? {};
      const legend = [
        c.r === false ? [key('W'), c.d === 'GAS' ? 'gas' : 'drive'] : [key('W', 'S'), 'drive / reverse'],
        c.wheel === false ? null : [key('A', 'D'), 'steer'],
        c.check === false ? null : [key('C'), 'check'],
        c.indicators ? [key(...(c.indicators === 'left' ? ['Q'] : c.indicators === 'right' ? ['E'] : ['Q', 'E'])), 'signal'] : null,
        c.hb === false ? null : [key('Space'), 'handbrake'],
        [key('R'), 'restart'],
      ].filter(Boolean).map(([k, label]) => `<div>${k}<span>${label}</span></div>`).join('');
      showCard(
        `<small>${total > 1 ? `Round ${number} of ${total}` : esc(label)}</small><h2>${esc(level.name)}</h2>
         <ol class="steps">${level.brief.map((line) => `<li>${esc(fill(line, stage.dataset.input))}</li>`).join('')}</ol>
         <div class="legend keys">${legend}</div>`,
        [[`Go <span class="keys">${key('Enter')}</span>`, 'primary', () => { paused = false; started = true; }]],
      );
    }

    build();
    paused = true;
    howTo();

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const ms = last ? Math.min(now - last, 100) : 16;
      last = now;
      if (!paused) {
        acc += ms / 1000;
        while (acc >= STEP) {
          controls.update(STEP);
          round.step(STEP);
          acc -= STEP;
        }
      }
      const car = round.car;
      kit.syncCar(carMesh, car, ms / 1000, { indicator: round.indicator, braking: round.input.brake || car.handbrake, time: round.elapsed });

      // guide line
      const path = typeof round.instance.path === 'function' ? round.instance.path() : round.instance.path;
      const pathKey = path ? JSON.stringify(path) : '';
      if (pathKey !== guideKey) {
        if (guide) { world.remove(guide); guide.children[0]?.geometry.dispose(); guide.children[0]?.material.dispose(); }
        guide = path?.length > 1 ? kit.guide(world, path) : null;
        guideKey = pathKey;
      }

      if ((round.checks ?? 0) > seenChecks) {
        seenChecks = round.checks; sweep = 1.2;
        const la = round.instance.lookArc;
        sweepArc = (typeof la === 'function' ? la() : la) ?? 'rear';
      }
      sweep = Math.max(0, sweep - ms / 1000);
      beam.material.opacity = sweep > 0 ? Math.min(0.55, sweep * 1.6) : 0;
      if (sweep > 0) {
        const t = Math.min(1, (1.2 - sweep) / 0.9);
        // 'rear': left -> behind -> right. 'front': left -> ahead -> right. 'full': all the way round from the left.
        // 'frontRight': ahead, then right (roundabout entry). 'mirror': left side, then behind (roundabout exit).
        const arc = sweepArc;
        const spin = arc === 'front' ? Math.PI * (0.5 - t) : arc === 'full' ? Math.PI * (0.5 + 2 * t)
          : arc === 'frontRight' ? -Math.PI * 0.5 * t : arc === 'mirror' ? Math.PI * (0.5 + 0.5 * t) : Math.PI * (0.5 + t);
        beam.position.set(car.x + Math.sin(car.h) * 1.4, 0.09, car.z + Math.cos(car.h) * 1.4);
        beam.rotation.y = car.h + spin - Math.PI / 2;
      }

      q('.clock').textContent = formatTime(round.time * 1000);
      const grade2 = countGrade(round.faults, 2), grade3 = countGrade(round.faults, 3);
      q('.grade2').textContent = `${grade2}/${GRADE2_FAIL}`;
      q('.grade3').textContent = `${grade3}`;
      q('.chip.g2').classList.toggle('bad', grade2 > 0);
      q('.chip.g3').classList.toggle('bad', grade3 > 0);
      q('.chips').classList.toggle('failed', !isPass(round.faults));
      sound.update(round, ms / 1000, paused);
      controls.draw();
      view.update(car, ms / 1000, round.instance.focus?.());
      view.seeThrough(world, [car]);
      view.render();
      view.adapt(ms);
      if (round.done && !endTimer) endTimer = setTimeout(finishCard, 700);
    }
    raf = requestAnimationFrame(frame);
  });
}
