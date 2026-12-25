/* The wrapped car: used on the gift pages, the unlocked page and the dashboard.
   const car = giftCar(element, { wrap, to, from }) */
(function () {
  const WRAPS = {
    learner: { name: 'L plates', tint: '#fbe1de', ribbon: '#d7263d', shade: '#a81a2d', confetti: ['#d7263d', '#ffffff', '#f2c94c'],
      paper: '<rect width="64" height="64" fill="#fffdfa"/><g fill="none" stroke="#d7263d" stroke-width="6"><path d="M13 9v20h13"/><path d="M45 41v20h13"/></g>' },
    road: { name: 'Open road', tint: '#dfe6ec', ribbon: '#f7c531', shade: '#cc9a0c', confetti: ['#33393f', '#f7c531', '#ffffff'],
      paper: '<rect width="64" height="64" fill="#33393f"/><g fill="none" stroke-width="5"><path d="M16 4v24M16 40v20" stroke="#fff"/><path d="M42 0v64M50 0v64" stroke="#f7c531" stroke-width="3"/></g>' },
    signs: { name: 'Road signs', upright: true, tint: '#fff0c2', ribbon: '#1f1f1f', shade: '#000', confetti: ['#ffc72c', '#1f1f1f', '#ffffff'],
      paper: '<rect width="64" height="64" fill="#ffc72c"/><g fill="none" stroke="#1f1f1f" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M32 6l26 26-26 26L6 32z"/><path d="M27 44V34c0-6 10-4 10-11M32 26l5-5 5 5"/></g>' },
    go: { name: 'Green light', tint: '#d9efe0', ribbon: '#ffffff', shade: '#c9d8ce', confetti: ['#1f8a4c', '#8fd6a9', '#f2c94c'],
      paper: '<rect width="64" height="64" fill="#1f8a4c"/><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 26V8M9 15l7-7 7 7"/><path d="M48 58V40M41 47l7-7 7 7"/></g>' }
  };

  const CSS = `
    .gift-car { display: block; width: 100%; height: auto; overflow: visible; fill: #000; stroke: none; stroke-width: 1; }
    .gift-car, .gift-car * { stroke-linecap: butt; stroke-linejoin: miter; }
    .gift-car .piece, .gift-car .wheel, .gift-car .plate { transform-box: fill-box; transform-origin: center; }
    .gift-car .piece { transition: transform .75s cubic-bezier(.2,.7,.4,1), opacity .35s ease .4s; }
    .gift-car .bow.off { transform: translate(40px, -190px) rotate(50deg); opacity: 0; }
    .gift-car .left.off { transform: translate(-230px, -60px) rotate(-48deg); opacity: 0; }
    .gift-car .right.off { transform: translate(230px, -80px) rotate(52deg); opacity: 0; }
    .gift-car.torn .piece.off { visibility: hidden; transition: transform .75s cubic-bezier(.2,.7,.4,1), opacity .35s ease .4s, visibility 0s .8s; }
    .gift-car .body.shake { animation: gift-shake .4s ease; }
    .gift-car .body { transform-origin: 257px 270px; }
    .gift-car.driving .body { animation: gift-bob .36s ease-in-out infinite alternate; }
    .gift-car.driving .wheel { animation: gift-spin .5s linear infinite; }
    .gift-car .beam { opacity: 0; transition: opacity .3s; }
    .gift-car.lights .beam { opacity: 1; }
    /* The plate springs up once the bow is out of the way */
    .gift-car .plate { transform: translateY(50px); transition: transform .28s ease-in; }
    .gift-car.torn .plate { transform: none; }
    .gift-car.torn .plate.turning { transform: scaleX(0); }
    @keyframes gift-shake { 20% { transform: rotate(-2.5deg) scale(1.02, .98); } 50% { transform: rotate(2.5deg) scale(.99, 1.02); } 80% { transform: rotate(-1deg); } }
    @keyframes gift-bob { to { transform: translateY(-3px); } }
    @keyframes gift-spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .gift-car * { animation: none !important; transition: none !important; } }
  `;

  const BODY = 'M58 226V176C58 158 68 150 84 147L128 139 166 92C172 84 180 80 190 80H298C308 80 317 84 323 92L362 138 428 150C446 154 456 164 456 182V226C456 236 450 240 442 240H72C64 240 58 236 58 226Z';
  const PAPER = 'M44 250V172C44 150 57 141 79 137L119 130 158 83C166 73 176 68 190 68H300C314 68 323 73 331 83L371 129 433 140C456 144 470 158 470 182V250L452 245 430 252 404 246 372 253 338 246 300 252 262 246 226 252 190 246 150 253 112 246 78 252Z';
  const wheel = (x) => `<g class="wheel"><circle cx="${x}" cy="240" r="34" fill="#22252a"/><circle cx="${x}" cy="240" r="19" fill="#d9dde1"/><path d="M${x} 223v34M${x - 17} 240h34M${x - 12} 228l24 24M${x + 12} 228l-24 24" stroke="#9aa1a8" stroke-width="3"/><circle cx="${x}" cy="240" r="6" fill="#22252a"/></g>`;

  let count = 0;
  window.giftWraps = WRAPS;
  window.giftCar = function (holder, options) {
    if (!document.getElementById('gift-car-css')) {
      document.head.append(Object.assign(document.createElement('style'), { id: 'gift-car-css', textContent: CSS }));
    }
    const id = 'gift' + (++count);
    const paper = (side, clip) => `<g class="piece ${side}"><g clip-path="url(#${id}${clip})"><path d="${PAPER}" fill="url(#${id}p)" stroke="#000" stroke-opacity=".28" stroke-width="3"/>
      <path d="M119 130C160 142 190 134 214 150M371 129C340 146 310 136 286 152M79 137C96 170 82 214 78 252M433 140C414 176 436 210 430 252M158 83C176 100 180 116 172 134M150 253C158 226 150 210 164 190M338 246C330 222 342 208 330 190" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="2.5"/>
      <path d="M44 214H470V260H44Z" clip-path="url(#${id}o)" fill="#000" fill-opacity=".07"/>
      <g clip-path="url(#${id}o)"><path class="ribbon" d="M30 176H490V200H30Z"/></g></g></g>`;
    holder.innerHTML = `<svg class="gift-car" viewBox="0 0 520 276" aria-hidden="true">
      <defs>
        <pattern id="${id}p" width="64" height="64" patternUnits="userSpaceOnUse"></pattern>
        <clipPath id="${id}o"><path d="${PAPER}"/></clipPath>
        <clipPath id="${id}l"><path d="M0 0H254L240 88 260 116 238 146 258 178 240 212 254 276H0Z"/></clipPath>
        <clipPath id="${id}r"><path d="M520 0H254L240 88 260 116 238 146 258 178 240 212 254 276H520Z"/></clipPath>
        <linearGradient id="${id}b"><stop stop-color="#fff3b8" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient>
      </defs>
      <ellipse cx="257" cy="272" rx="222" ry="7" fill="#000" opacity=".22"/>
      <g class="body">
        <path class="beam" d="M452 172L640 140V256L452 192Z" fill="url(#${id}b)"/>
        <g class="plate"><rect x="225" y="32" width="44" height="46" rx="4" fill="#fff" stroke="#1a1a1a" stroke-width="2"/><path class="letter" d="M239 42V67H257" fill="none" stroke="#d7263d" stroke-width="7"/></g>
        <path d="${BODY}" fill="#3b82f6"/>
        <path d="M58 204H456V226C456 236 450 240 442 240H72C64 240 58 236 58 226Z" fill="#2563c9"/>
        <path d="M150 138L179 101C182 97 186 95 191 95H240V138ZM252 95H296C302 95 307 97 310 101L340 138H252Z" fill="#dff0fb"/>
        <path d="M196 138L220 95H232L208 138ZM282 138L300 97 308 99 292 138Z" fill="#fff" opacity=".7"/>
        <path d="M246 138V232M134 150H356" stroke="#1d4fa3" stroke-width="2" fill="none"/>
        <path d="M206 160H228M266 160H288" stroke="#1d4fa3" stroke-width="5"/>
        <rect x="440" y="170" width="16" height="22" rx="6" fill="#fff3b8"/><rect x="58" y="172" width="11" height="24" rx="4" fill="#e5484d"/>
      </g>
      ${wheel(144)}${wheel(372)}
      <g class="body">
        ${paper('left', 'l')}${paper('right', 'r')}
        <g class="piece bow">
          <path class="ribbon" d="M236 68H262V249L249 244 236 249Z"/>
          <path class="ribbon" d="M244 66C214 78 206 96 198 116L212 110 222 122C228 100 238 84 252 70Z"/><path class="ribbon" d="M254 66C278 78 288 92 296 110L282 107 274 120C268 100 260 84 246 70Z"/>
          <path class="ribbon" d="M249 64C222 20 176 14 176 40C176 64 218 70 249 64Z"/><path class="ribbon" d="M249 64C276 20 322 14 322 40C322 64 280 70 249 64Z"/>
          <path class="shade" d="M240 60C222 38 194 28 190 40C188 54 218 62 240 60ZM258 60C276 38 304 28 308 40C310 54 280 62 258 60Z"/>
          <rect class="ribbon" x="235" y="50" width="28" height="26" rx="9"/><path class="shadeline" d="M241 54V72M257 54V72" fill="none" stroke-width="2"/>
          <g class="tag"><path d="M256 70C286 74 300 82 322 126" fill="none" stroke="#8b6f47" stroke-width="2.5"/><g transform="translate(308 92) rotate(7)">
            <path d="M18 0H168C172 0 175 3 175 7V67C175 71 172 74 168 74H18L0 56V18Z" fill="#fffaf0" stroke="#d9c9a8" stroke-width="2"/>
            <circle cx="14" cy="37" r="5" fill="#d9c9a8"/>
            <text x="32" y="31" class="to"></text><text x="32" y="57" class="from"></text>
          </g></g>
        </g>
      </g></svg>`;

    const svg = holder.firstElementChild;
    const $ = (s) => svg.querySelector(s);
    const pieces = ['.bow', '.left', '.right'];
    let torn = 0;

    const car = {
      svg,
      wrap(name) {
        const w = WRAPS[name] || WRAPS.learner;
        car.style = w;
        $('pattern').innerHTML = w.paper;
        $('pattern').setAttribute('patternTransform', `rotate(${w.upright ? 0 : -14}) scale(.8)`); // tilted road signs stop looking like road signs
        svg.querySelectorAll('.ribbon').forEach((r) => r.setAttribute('fill', w.ribbon));
        $('.shade').setAttribute('fill', w.shade);
        $('.shadeline').setAttribute('stroke', w.shade);
      },
      tag(to, from) {
        $('.tag').style.display = to || from ? '' : 'none';
        for (const [cls, word, name] of [['.to', 'To', to], ['.from', 'From', from]]) {
          const text = $(cls), line = `${word} ${name || '…'}`;
          text.textContent = line;
          // Long names shrink to stay on the tag
          text.setAttribute('style', `font: 700 ${Math.min(20, 220 / line.length)}px Inter, system-ui, sans-serif; fill: #1a1a1a`);
        }
      },
      // Takes one layer off; returns how many are left
      tear() {
        if (torn >= pieces.length) return 0;
        svg.classList.add('torn');
        $(pieces[torn++]).classList.add('off');
        car.shake();
        return pieces.length - torn;
      },
      unwrap() { while (car.tear()); },
      shake() {
        svg.querySelectorAll('.body').forEach((b) => { b.classList.remove('shake'); void b.getBoundingClientRect(); b.classList.add('shake'); });
      },
      drive(on) {
        svg.querySelectorAll('.body').forEach((b) => b.classList.remove('shake'));
        svg.classList.toggle('driving', on);
      },
      lights(on) { svg.classList.toggle('lights', on); },
      // The learner's L turns over to the N you get when you pass
      novice() {
        const plate = $('.plate');
        plate.classList.add('turning');
        setTimeout(() => { $('.letter').setAttribute('d', 'M237.5 68V42H238.5L255.5 68H256.5V42'); $('.letter').setAttribute('stroke-width', 6); plate.classList.remove('turning'); }, 280);
      }
    };
    car.wrap(options.wrap);
    car.tag(options.to, options.from);
    return car;
  };
})();
