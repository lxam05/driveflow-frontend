// Admin → Games: the pipeline of daily games. Today is live, tomorrow is next, then the queue.
// Drag a game between two days to put it there: the days after it move back one. Nothing is ever swapped.
// The picker on a row replaces that day's game. Every change is saved at once and can be undone.
// Uses admin.html's globals: API, data, store, esc, render, panel, ghost, failed.
const Games = (() => {
  let names = null, info = null, problem = null;
  let drag = null, saving = false, note = null, ask = null;
  let showAllPast = false;
  const open = new Map(); // previous days showing their drivers: day -> { players } | { error } | {}

  import("./daily/js/catalogue.js")
    .then((m) => { names = m.NAMES; info = m.INFO; })
    .catch(() => { problem = "The list of games couldn't load."; })
    .finally(() => { if (location.hash === "#games") render(); });

  /* ---------- dates and lookups ---------- */
  const text = (day, options) => new Intl.DateTimeFormat("en-IE", { timeZone: "UTC", ...options }).format(Date.parse(day));
  const date = (day) => text(day, { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
  const state = () => data.games;
  const dayRow = (day) => state().days.find((d) => d.day === day);
  const after = (day, n) => new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
  const label = (day) => day === state().today ? "today" : day === after(state().today, 1) ? "tomorrow" : date(day);
  const Label = (day) => label(day).replace(/^t/, "T");
  const name = (id) => names[id] ?? id;
  const place = (id) => info[id]?.place ?? "";
  const real = (id) => info[id] && info[id].place !== "Practice round"; // only these can be a daily game
  const drivers = (n) => `${n} driver${n === 1 ? "" : "s"}`;
  const games = (n) => `${n} game${n === 1 ? "" : "s"}`;
  const ahead = () => state().ahead ?? 14;
  const lastDay = () => after(state().today, ahead());
  // the pipeline after today, in order; the day after it is where an insert pushes the last game
  const queue = () => state().days.filter((d) => d.day > state().today && d.day <= lastDay());
  const overflow = () => dayRow(after(lastDay(), 1));
  const ran = (id) => state().days.some((d) => d.level === id && d.day <= state().today);
  const nextDate = (id) => state().days.find((d) => d.level === id && d.day >= state().today && d.day <= lastDay())?.day;

  /* ---------- pieces ---------- */
  const grip = '<span class="grip" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg></span>';
  const tryLink = (id) => `<a class="more" href="daily/dev.html?level=${encodeURIComponent(id)}" target="_blank" rel="noopener">Try it ↗</a>`;
  const picker = (day, id) => `<select class="pick" data-set="${day}" aria-label="Game for ${esc(label(day))}">${Object.keys(names).filter((k) => real(k) || k === id).map((k) => `<option value="${k}"${k === id ? " selected" : ""}>${esc(name(k))}</option>`).join("")}</select>`;
  const shot = (id) => `<img class="shot" src="daily/img/${id}.jpg" alt="" loading="lazy">`;
  const kind = (d) => !d.chosen ? '<span class="tag auto" title="Nobody picked this day, so a random junction plays">Auto</span>'
    : real(d.level) ? '<span class="tag real">Real junction</span>' : '<span class="tag">Classic</span>';

  function stop(d, i, n) {
    const when = d.day === after(state().today, 1) ? "Tomorrow" : date(d.day);
    return `<li class="stop${i === 0 ? " next" : ""}" data-row="${i}" data-drag="day:${d.day}">
      <span class="when"><b>${when}</b><small>${i === 0 ? date(d.day) + " · " : ""}#${d.number}</small></span>
      <span class="node" aria-hidden="true"></span>
      ${shot(d.level)}
      <span class="what"><strong>${esc(name(d.level))}</strong><small>${esc(place(d.level))}${info[d.level]?.blurb ? ` · ${esc(info[d.level].blurb)}` : ""}</small></span>
      ${kind(d)}${picker(d.day, d.level)}${grip}</li>`;
  }

  function pipeline() {
    const today = dayRow(state().today), q = queue();
    const live = `<div class="live">
      <span class="when"><b>Today</b><small>${date(today.day)} · #${today.number}</small></span>
      <span class="node" aria-hidden="true"></span>
      ${shot(today.level)}
      <div class="what"><span class="badge-live">Live now</span>
        <strong>${esc(name(today.level))}</strong><small>${esc(place(today.level))} · ${drivers(today.players)} so far${today.players ? `, ${today.passes} passed` : ""}</small>
        <div class="live-side">${picker(today.day, today.level)}${tryLink(today.level)}</div></div></div>`;
    return `<div class="pipe">${live}
      <div class="stage">Coming up</div>
      <ol class="games" data-list="queue">${q.map((d, i) => stop(d, i, q.length)).join("")}</ol>
      <p class="pipe-end"><span class="when"></span><span class="node" aria-hidden="true"></span><span>Planned to ${date(lastDay())}. Days nobody picks play a random junction.</span></p></div>`;
  }

  function summary() {
    const q = queue();
    // real junctions that have never run and are not in the queue yet: the ones waiting to go out
    const missing = Object.keys(names).filter((id) => real(id) && !nextDate(id) && !ran(id));
    const auto = q.filter((d) => !d.chosen).length;
    const stat = (big, small) => `<div class="pstat"><b>${big}</b><span>${small}</span></div>`;
    return `<div class="pstats">
      ${stat(esc(name(dayRow(state().today).level)), "live today")}
      ${stat(`${q.length} days`, `planned to ${date(lastDay())}`)}
      ${stat(q.filter((d) => real(d.level)).length, "real junctions queued")}
      ${stat(missing.length, missing.length ? `new junctions not queued: ${missing.slice(0, 3).map((id) => esc(place(id).split(",")[0])).join(", ")}${missing.length > 3 ? "…" : ""}` : "every new junction is queued")}
      ${auto ? stat(auto, "days on auto") : ""}</div>`;
  }

  const time = (ms) => {
    const t = Math.round(ms / 100), m = Math.floor(t / 600), sec = ((t % 600) / 10).toFixed(1);
    return m ? `${m}:${sec.padStart(4, "0")}` : `${sec}s`;
  };

  function driverList(day) {
    const got = open.get(day);
    if (got.error) return `<p class="drivers empty">Couldn't load the drivers: ${esc(got.error)}</p>`;
    if (!got.players) return '<p class="drivers empty">Loading…</p>';
    if (!got.players.length) return '<p class="drivers empty">Nobody played this day.</p>';
    return `<ol class="drivers">${got.players.map((p, i) => `<li><span>${i + 1}</span><strong>${esc(p.name)}</strong><em class="${p.passed ? "pass" : "fail"}">${p.passed ? (p.faults2 ? `${p.faults2}× G2` : "Pass") : "Fail"}</em><b>${time(p.total)}</b></li>`).join("")}</ol>`;
  }

  const line = (d) => `<li class="prev"><div class="prevrow" data-drag="day:${d.day}">${grip}
    <span class="when">${date(d.day)}<small>#${d.number}</small></span>
    ${shot(d.level)}<span class="what"><strong>${esc(name(d.level))}</strong><small>${esc(place(d.level))} · ${drivers(d.players)}${d.players ? `, ${d.passes} passed` : ""}</small>${d.players ? `<button class="more" data-who="${d.day}" aria-expanded="${open.has(d.day)}">${open.has(d.day) ? "Hide drivers" : "Show drivers"}</button>` : ""}</span>
    ${picker(d.day, d.level)}</div>${open.has(d.day) ? driverList(d.day) : ""}</li>`;

  function previous(past) {
    const total = past.reduce((n, d) => n + d.players, 0);
    const body = past.length ? `<ul class="games">${(showAllPast ? past : past.slice(0, 14)).map(line).join("")}</ul>${past.length > 14 ? `<button class="more" data-past>${showAllPast ? "Show fewer" : `Show all ${past.length}`}</button>` : ""}` : '<p class="empty">No earlier days yet.</p>';
    return panel("Previous days", body, { sub: `${past.length} day${past.length === 1 ? "" : "s"}, ${drivers(total)}. Open a day to see who played, or drag it into the pipeline to run it again.` });
  }

  async function showDrivers(day) {
    open.set(day, {});
    render();
    try {
      const res = await fetch(`${API}/admin/games/players?day=${day}`, { headers: { Authorization: "Bearer " + store("auth_token") } });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || (res.status === 404 ? "The server needs a restart" : "HTTP " + res.status));
      if (open.has(day)) open.set(day, out);
    } catch (err) {
      if (open.has(day)) open.set(day, { error: err.message });
    }
    render();
  }

  function library() {
    const ids = Object.keys(names).filter(real);
    const row = (id) => {
      const next = nextDate(id);
      const status = next ? `next: ${label(next)}` : ran(id) ? "ran before" : '<span class="warn-text">never run</span>';
      return `<li data-drag="lib:${id}">${grip}${shot(id)}<span class="what"><strong>${esc(name(id))}</strong><small>${esc(place(id))} · ${status}</small></span>${tryLink(id)}</li>`;
    };
    // never-run junctions first: they are the ones waiting to go out
    const waiting = ids.filter((id) => !nextDate(id)).sort((a, b) => ran(a) - ran(b));
    const queued = ids.filter((id) => nextDate(id)).sort((a, b) => nextDate(a).localeCompare(nextDate(b)));
    return `${waiting.length ? `<div class="subhead">Not in the queue</div><ul class="games">${waiting.map(row).join("")}</ul>` : ""}
      ${queued.length ? `<div class="subhead">In the queue</div><ul class="games">${queued.map(row).join("")}</ul>` : ""}`;
  }

  function practiceList() {
    const list = state().practice.filter((id) => names[id] && !real(id));
    const others = Object.keys(names).filter((id) => !real(id) && !list.includes(id));
    return `<div data-drop="practice">${list.length ? `<ol class="games" data-list="practice">${list.map((id, i) => `<li data-row="${i}" data-drag="prac:${id}">${grip}${shot(id)}<span class="what"><strong>${esc(name(id))}</strong><small>${esc(place(id))}</small></span><button class="remove" data-remove="${id}" aria-label="Remove ${esc(name(id))} from Practice">✕</button></li>`).join("")}</ol>` : '<p class="empty" data-list="practice">Practice is empty. Add a round below.</p>'}
      ${others.length ? `<select class="pick" data-add aria-label="Add a game to Practice"><option value="">Add a game…</option>${others.map((id) => `<option value="${id}">${esc(name(id))}</option>`).join("")}</select>` : ""}</div>`;
  }

  function bar() {
    if (ask) return `<div class="gamebar ask" role="alertdialog" aria-label="Confirm change"><span>${ask.message}</span><button class="outline solid" data-confirm>Change it</button><button class="outline" data-cancel>Keep it</button></div>`;
    if (!note) return "";
    return `<div class="gamebar${note.bad ? " bad" : ""}" role="status"><span>${note.message}</span>${note.undo ? '<button class="outline" data-undo>Undo</button>' : ""}<button class="remove" data-dismiss aria-label="Dismiss">✕</button></div>`;
  }

  function view() {
    if (problem) return panel("Games", `<p class="empty">${problem}</p>`, { wide: true });
    if (!state() || !names) return panel("Games", ghost(34, 4), { wide: true });
    if (state().failed) return panel("Games", failed("games", "The games"), { wide: true });
    const past = state().days.filter((d) => d.day < state().today).reverse();
    return `<section class="panel wide pipeline-top">${summary()}</section>
      <div class="column two-thirds">
        ${panel("Pipeline", pipeline(), { sub: "Drag a game between two days to put it there. The days after it move back one.", side: '<a class="more" href="daily/" target="_blank" rel="noopener">Open the game ↗</a>' })}
        ${previous(past)}
      </div>
      <div class="column third shelf">
        ${panel("Daily games", library(), { sub: "Drag one between two days in the pipeline" })}
        ${panel("Practice", practiceList(), { sub: "Only ever in Practice, never a daily game" })}
      </div>
      ${bar()}`;
  }

  /* ---------- changing things ---------- */
  async function post(path, body) {
    const res = await fetch(`${API}/admin/games/${path}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + store("auth_token") }, body: JSON.stringify(body) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out.error || (res.status === 404 ? "The server needs a restart" : "HTTP " + res.status));
    return out;
  }

  async function save(path, body, message, undo) {
    if (saving) return;
    saving = true;
    ask = null;
    note = { message: "Saving…" };
    render();
    try {
      data.games = await post(path, body);
      note = { message, undo };
    } catch (err) {
      note = { message: `Not saved: ${esc(err.message)}`, bad: true };
    }
    saving = false;
    render();
  }

  // changes: { day: level }; message: what to say once it's saved
  function setDays(changes, message) {
    const changed = Object.entries(changes).filter(([day, id]) => dayRow(day) && dayRow(day).level !== id);
    if (!changed.length) return;
    const to = Object.fromEntries(changed);
    // a day nobody had picked goes back to the fallback on undo, not to a copy of it
    const before = Object.fromEntries(changed.map(([day]) => [day, dayRow(day).chosen ? dayRow(day).level : null]));
    message ??= changed.map(([day, id]) => `<b>${Label(day)}</b> is now ${esc(name(id))}`).join(" · ");
    const go = () => save("days", { days: to }, message, { path: "days", body: { days: before } });
    // today and the past are already out in the world: check first
    const live = changed.filter(([day]) => day < state().today || (day === state().today && dayRow(day).players));
    if (!live.length) return go();
    ask = {
      go,
      message: live.map(([day, id]) => {
        const d = dayRow(day);
        return `<b>${Label(day)}</b> ${d.players ? `has ${drivers(d.players)} on ${esc(name(d.level))}` : `already happened as ${esc(name(d.level))}`}. Change it to ${esc(name(id))}?${d.players ? " Their times are hidden while it's changed." : ""}`;
      }).join("<br>"),
    };
    note = null;
    render();
  }

  // put `id` into the queue before position `gap`; a game already in the queue (at `from`) moves instead of copying
  function insert(id, gap, from = -1) {
    const q = queue(), seq = q.map((d) => d.level);
    let pushed = null;
    if (from >= 0) {
      if (gap === from || gap === from + 1) return;
      seq.splice(from, 1);
      seq.splice(gap > from ? gap - 1 : gap, 0, id);
    } else {
      seq.splice(gap, 0, id);
      pushed = seq.pop();
    }
    const changes = {};
    q.forEach((d, i) => { if (seq[i] !== d.level) changes[d.day] = seq[i]; });
    const spill = overflow();
    if (pushed && spill && spill.level !== pushed) changes[spill.day] = pushed;
    const target = from >= 0 && gap > from ? gap - 1 : gap;
    const at = target < q.length ? q[target].day : overflow()?.day ?? lastDay();
    const moved = Object.keys(changes).filter((day) => day !== at).length;
    const message = `<b>${esc(name(id))}</b> ${from >= 0 ? "moves to" : "goes in on"} <b>${Label(at)}</b>${moved ? `. ${games(moved)} ${from >= 0 && gap <= from ? "move back" : from >= 0 ? "move forward" : "move back"} a day` : ""}`
      + (pushed && spill ? `; ${esc(name(pushed))} drops to ${date(spill.day)}, past the pipeline` : "");
    setDays(changes, message);
  }

  function setPractice(levels) {
    const before = state().practice;
    if (levels.join() === before.join()) return;
    save("practice", { levels }, "Practice updated", { path: "practice", body: { levels: before } });
  }

  function practiceInsert(id, gap) {
    const list = state().practice.filter((x) => names[x]);
    const was = list.indexOf(id);
    if (was >= 0 && (gap === was || gap === was + 1)) return;
    const rest = list.filter((x) => x !== id);
    rest.splice(was >= 0 && gap > was ? gap - 1 : gap, 0, id);
    setPractice(rest);
  }

  function drop(from, spot) {
    const [kind, key] = from.split(":");
    const id = kind === "day" ? dayRow(key).level : key;
    if (spot.list === "queue") {
      const at = kind === "day" ? queue().findIndex((d) => d.day === key) : -1;
      return insert(id, spot.gap, at);
    }
    if (spot.list === "practice") return practiceInsert(id, spot.gap);
  }

  /* ---------- dragging (pointer events, so it works with a mouse and a finger) ---------- */
  const view$ = document.getElementById("view");
  // which list the pointer is over, and the gap between two rows it is nearest
  function spotAt(x, y) {
    const box = document.elementFromPoint(x, y)?.closest("[data-list], [data-drop='practice']");
    if (!box || !drag) return null;
    const list = box.dataset.list ?? box.querySelector("[data-list]")?.dataset.list;
    const holder = box.dataset.list ? box : box.querySelector("[data-list]");
    if (!list || !holder) return null;
    // the queue only takes games; practice takes anything but its own row on itself
    const [type, ref] = drag.from.split(":");
    if ((list === "queue") !== !!real(type === "day" ? dayRow(ref).level : ref)) return null;
    const rows = [...holder.querySelectorAll("[data-row]")];
    let gap = rows.length;
    for (const [i, r] of rows.entries()) {
      const b = r.getBoundingClientRect();
      if (y < b.top + b.height / 2) { gap = i; break; }
    }
    const [kind, key] = drag.from.split(":");
    const own = list === "queue" && kind === "day" ? queue().findIndex((d) => d.day === key)
      : list === "practice" && kind === "prac" ? state().practice.filter((x) => names[x]).indexOf(key) : -1;
    const still = own >= 0 && (gap === own || gap === own + 1);
    return { list, gap, rows, holder, still };
  }
  // a labelled line in the gap where the game will land
  function where(s) {
    if (s.list === "practice") return `Practice, ${s.gap + 1}${["st", "nd", "rd"][s.gap] ?? "th"}`;
    const q = queue(), [kind, key] = drag.from.split(":");
    const own = kind === "day" ? q.findIndex((d) => d.day === key) : -1;
    const at = own >= 0 && s.gap > own ? s.gap - 1 : s.gap;
    return at < q.length ? `Goes on ${Label(q[at].day)}` : `Goes on ${date(overflow().day)}, after the pipeline`;
  }
  function mark() {
    const s = spotAt(drag.lastX, drag.lastY);
    const key = s && !s.still ? `${s.list}:${s.gap}` : null;
    if (key === drag.key) return;
    view$.querySelectorAll(".insline").forEach((el) => el.remove());
    view$.querySelectorAll(".ins-empty").forEach((el) => el.classList.remove("ins-empty"));
    drag.key = key;
    drag.spot = key ? s : null;
    if (!key) return;
    if (!s.rows.length) return s.holder.classList.add("ins-empty");
    const line = document.createElement("div");
    line.className = "insline";
    line.innerHTML = `<span>${where(s)}</span>`;
    const r = s.rows[Math.min(s.gap, s.rows.length - 1)];
    line.style.top = `${s.gap < s.rows.length ? r.offsetTop : r.offsetTop + r.offsetHeight}px`;
    s.holder.append(line);
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.pointer) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.ghost = document.createElement("div");
      drag.ghost.className = "dragghost";
      drag.ghost.textContent = drag.text;
      document.body.append(drag.ghost);
      drag.row.classList.add("lifted");
      document.body.classList.add("dragging");
    }
    e.preventDefault();
    drag.lastX = e.clientX; drag.lastY = e.clientY;
    drag.ghost.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 10}px)`;
    mark();
  }
  // near the top or bottom of the window, scroll so far-off days can be reached
  function scroller() {
    if (!drag) return;
    if (drag.ghost) {
      const edge = 70, y = drag.lastY;
      const by = y < edge ? -14 : y > innerHeight - edge ? 14 : 0;
      // the side column scrolls on its own, so try it first
      const shelf = view$.querySelector(".shelf"), box = shelf?.getBoundingClientRect();
      let moved = false;
      if (box && drag.lastX >= box.left && drag.lastX <= box.right) {
        const step = y < Math.max(box.top, 0) + edge ? -14 : y > Math.min(box.bottom, innerHeight) - edge ? 14 : 0;
        const was = shelf.scrollTop;
        shelf.scrollTop += step;
        moved = shelf.scrollTop !== was;
      }
      if (moved) mark();
      else if (by) { scrollBy(0, by); mark(); }
    }
    requestAnimationFrame(scroller);
  }
  function end(e) {
    if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.pointer)) return;
    const { from, spot, ghost: g, row } = drag;
    const cancelled = !e || e.type !== "pointerup";
    drag = null;
    g?.remove();
    row.classList.remove("lifted");
    view$.querySelectorAll(".insline").forEach((el) => el.remove());
    view$.querySelectorAll(".ins-empty").forEach((el) => el.classList.remove("ins-empty"));
    document.body.classList.remove("dragging");
    if (g && spot && !cancelled) drop(from, spot);
  }
  view$.addEventListener("pointerdown", (e) => {
    const row = e.target.closest("[data-drag]");
    if (!row || drag || saving || e.button !== 0 || e.target.closest("select, button, a")) return;
    // a finger drags by the grip only, so the page still scrolls
    if (e.pointerType === "touch" && !e.target.closest(".grip")) return;
    const id = row.dataset.drag.split(":");
    drag = { from: row.dataset.drag, row, pointer: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, text: name(id[0] === "day" ? dayRow(id[1]).level : id[1]) };
    requestAnimationFrame(scroller);
  });
  addEventListener("pointermove", move, { passive: false });
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
  addEventListener("keydown", (e) => { if (e.key === "Escape") end(); });
  addEventListener("blur", () => end());

  view$.addEventListener("change", (e) => {
    const d = e.target.dataset;
    if (d.set) setDays({ [d.set]: e.target.value });
    else if ("add" in d && e.target.value) setPractice([...state().practice, e.target.value]);
  });
  view$.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.remove) return setPractice(state().practice.filter((id) => id !== d.remove));
    if ("confirm" in d) return ask?.go();
    if ("undo" in d) return save(note.undo.path, note.undo.body, "Undone", null);
    if ("cancel" in d) ask = null;
    else if ("dismiss" in d) note = null;
    else if (d.who && open.has(d.who)) open.delete(d.who);
    else if (d.who) return showDrivers(d.who);
    else if ("past" in d) showAllPast = !showAllPast;
    else return;
    render();
  });

  return { view, get dragging() { return !!drag?.ghost; } };
})();
