/* Road signs quiz (road-signs.html): ten-question rounds. One tap answers; a right answer moves on by itself. */
(async function () {
  const ROUND = 10;
  const PAUSE = 1100; // how long a right answer is celebrated before moving on
  let timer;

  // Reward: three rounds at 8 or more earn 10% off. payment.html reads the same key and gets the account's own code.
  const PASS = 8, NEEDED = 3, KEY = 'signs_good_rounds';
  let good = 0, used = false;
  try { good = Math.min(NEEDED, parseInt(localStorage.getItem(KEY), 10) || 0); used = !!localStorage.getItem('signs_code_used'); } catch (e) { /* storage off: count this visit only */ }

  // Same numbering as the live page: there is no sign 69, and 79 duplicates 75.
  const lines = (await (await fetch('signs.txt')).text()).split('\n').map(l => l.trim().replace(/^\d+\.\s*/, '')).filter(Boolean);
  const nameOf = n => lines[n <= 68 ? n - 1 : n - 2];
  const img = n => `All%20signs%20test%20day/${n}.png`;
  const ALL = [];
  for (let i = 1; i <= 141; i++) if (i !== 69 && i !== 79) ALL.push(i);
  // 65 means the same as 60, so never offer them together
  const key = n => nameOf(n === 65 ? 60 : n).toLowerCase().replace(/\.$/, '');
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let round, at;
  function newRound() {
    clearTimeout(timer);
    round = shuffle([...ALL]).slice(0, ROUND).map(n => {
      const used = new Set([key(n)]), opts = [n];
      for (const w of shuffle([...ALL])) {
        if (opts.length === 4) break;
        if (!used.has(key(w))) { used.add(key(w)); opts.push(w); }
      }
      return { n, opts: shuffle(opts), pick: null, done: false };
    });
    at = 0;
  }

  const GROUPS = {
    Warning: n => n === 30 || (n >= 70 && n <= 128),
    Regulatory: n => n <= 23 || n === 28 || n === 29 || n >= 129,
    Roadworks: n => n >= 31 && n <= 58,
    Motorway: n => n >= 24 && n <= 27,
    'Road markings': n => n >= 59 && n <= 68
  };

  const $ = id => document.getElementById(id);

  function progress(finished) {
    const answered = round.filter(q => q.done);
    $('score').textContent = `${answered.filter(q => q.pick === q.n).length}/${answered.length}`;
    $('count').textContent = finished ? 'Round complete' : `Question ${at + 1} of ${ROUND}`;
    $('dots').innerHTML = round.map((q, i) => `<i class="${!finished && i === at && !q.done ? 'now' : q.done ? (q.pick === q.n ? 'y' : 'n') : ''}"></i>`).join('');
  }

  // fresh: the learner has just tapped, so animate. Looking back at an old question stays still.
  function question(fresh) {
    const q = round[at];
    const right = q.done && q.pick === q.n;
    const moving = fresh && right;
    clearTimeout(timer);
    progress(false);
    if (fresh) {
      $('score').classList.remove('bump'); void $('score').offsetWidth;
      if (right) $('score').classList.add('bump');
      $('dots').children[at].classList.add('grow');
    }
    if (round[at + 1]) new Image().src = img(round[at + 1].n);
    const rows = q.opts.map((o, i) => {
      let cls = '', mark = 'ABCD'[i];
      if (q.done && o === q.n) { cls = 'ok'; mark = '✓'; }
      else if (q.done && o === q.pick) { cls = 'no'; mark = '✗'; }
      return `<button class="opt ${cls}" data-o="${o}" ${q.done ? 'disabled' : ''}><span class="key">${mark}</span>${nameOf(o)}</button>`;
    }).join('');
    const said = !q.done ? '' : q.pick === q.n ? '✓ Correct! Well done.' : `✗ Incorrect. The correct answer is: ${nameOf(q.n)}`;
    const main = at === ROUND - 1 ? 'See results' : 'Next';
    $('stage').innerHTML = `<div class="quiz${fresh ? ' fresh' : ''}">
      <img class="sign" src="${img(q.n)}" alt="${q.done ? `Irish road sign: ${nameOf(q.n)}` : 'Irish road sign for quiz question'}">
      <div><p class="q">What is the name of this sign?</p><div class="grid">${rows}</div>
      <p class="said" aria-live="polite">${said}</p>
      <div class="actions"><button class="btn ghost" id="prev" ${at ? '' : 'disabled'}>Previous</button>
      <button class="btn" id="main" ${!q.done || moving ? 'style="visibility:hidden"' : ''}>${main}</button></div></div></div>`;
    if (moving) timer = setTimeout(next, PAUSE);
  }

  function next() {
    if (at < ROUND - 1) { at++; question(); }
    else { results(); scrollTo(0, 0); }
  }

  function goal() {
    $('goal').hidden = used;
    $('goal').innerHTML = good >= NEEDED
      ? `You've earned <b>10% off</b> your driving test routes`
      : `Score ${PASS} or more in three rounds to get <b>10% off</b> your driving test routes. <b>${good} of ${NEEDED}</b> done`;
  }

  function reward(got) {
    if (good >= NEEDED && !used) return `<div class="reward"><h3>You've earned 10% off your test routes</h3>
      <p>We'll add it at checkout. It works once, on your own account.</p>
      <a class="btn" href="payment.html">Choose your test centre</a></div>`;
    const left = NEEDED - good;
    return `<div class="reward"><h3>Practice your driving test routes too</h3>
      <p>Drive the roads around your test centre before the day.${used ? '' : ` ${got >= PASS ? 'That round counts. ' : ''}Score ${PASS} or more in ${left} ${good ? 'more ' : ''}${left === 1 ? 'round' : 'rounds'} to get 10% off.`}</p>
      <a class="btn ghost" href="routes.html">Find your test routes</a></div>`;
  }

  function results() {
    clearTimeout(timer);
    const missed = round.filter(q => q.pick !== q.n);
    const got = ROUND - missed.length;
    if (got >= PASS && good < NEEDED) {
      good++;
      try { localStorage.setItem(KEY, good); } catch (e) { /* storage off */ }
    }
    goal();
    progress(true);
    $('stage').innerHTML = `
      <div class="results"><p class="big">${got}<span>/${ROUND}</span></p>
        <h2>${got === ROUND ? 'Full marks' : got >= 8 ? 'Nearly there' : got >= 5 ? 'Good start' : 'Keep practicing'}</h2>
        <button class="btn" id="again">Try another round</button></div>
      ${reward(got)}
      ${missed.length ? `<div class="missed"><h3>${missed.length === 1 ? 'One to look at again' : 'Look at these again'}</h3>
        ${missed.map(q => `<div class="row"><img src="${img(q.n)}" alt="">${nameOf(q.n)}</div>`).join('')}</div>` : ''}`;
  }

  $('stage').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'again') { newRound(); question(); return; }
    const q = round[at];
    if (b.dataset.o) { q.pick = +b.dataset.o; q.done = true; question(true); }
    else if (b.id === 'prev') { at--; question(); }
    else next();
  });

  // The sign list stays closed until asked for, and only loads its pictures then
  const tabs = document.querySelector('.tabs'), signs = document.querySelector('.signs');
  function show(group) {
    tabs.innerHTML = Object.keys(GROUPS).map(g => `<button role="tab" aria-selected="${g === group}">${g}</button>`).join('');
    signs.innerHTML = ALL.filter(GROUPS[group]).map(n => `<div><img loading="lazy" src="${img(n)}" alt="Irish road sign: ${nameOf(n)}"><p>${nameOf(n)}</p></div>`).join('');
  }
  show('Warning');
  const learn = $('learn'), trigger = learn.querySelector('.acc-trigger');
  trigger.addEventListener('click', () => trigger.setAttribute('aria-expanded', learn.classList.toggle('open')));
  tabs.addEventListener('click', e => { if (e.target.matches('button')) show(e.target.textContent); });

  goal();
  newRound();
  question();
})();
