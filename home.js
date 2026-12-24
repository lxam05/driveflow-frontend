/* Home page: the moving hero route and the "Find your test centre" walk-through */
const CENTRES=[["Athlone","athlone-routes.html"],["Ballina","ballina-routes.html"],["Ballincollig","ballincollig-routes.html"],["Birr (County Arms Hotel)","birr-county-arms-hotel-routes.html"],["Buncrana","buncrana-routes.html"],["Carlow","carlow-routes.html"],["Carlow Talbot Hotel","carlow-talbot-hotel-routes.html"],["Carrick-on-Shannon","carrick-on-shannon-routes.html"],["Castlebar","castlebar-routes.html"],["Cavan","cavan-routes.html"],["Clifden","clifden-routes.html"],["Clonmel","clonmel-routes.html"],["Cork (Wilton)","wilton-routes.html"],["Donegal","donegal-routes.html"],["Drogheda (Southgate)","drogheda-routes.html"],["Dun Laoghaire","dun-laoghaire-routes.html"],["Dundalk","dundalk-routes.html"],["Dungarvan","dungarvan-routes.html"],["Ennis","ennis-routes.html"],["Finglas","finglas-routes.html"],["Galway (Carnmore)","carnmore-routes.html"],["Galway (Clybaun)","clybaun-routes.html"],["Galway (Westside)","westside-routes.html"],["Gorey","gorey-routes.html"],["Kilkenny (Government Buildings)","kilkenny-government-buildings-routes.html"],["Kilkenny (O'Loughlin Gaels)","kilkenny-oloughlin-gaels-routes.html"],["Killarney","killarney-routes.html"],["Killester","killester-routes.html"],["Kilrush","kilrush-routes.html"],["Leixlip","leixlip-routes.html"],["Letterkenny","letterkenny-routes.html"],["Limerick Castlemungret","limerick-castlemungret-routes.html"],["Limerick Woodview","woodview-routes.html"],["Longford","longford-routes.html"],["Loughrea","loughrea-routes.html"],["Mallow","mallow-routes.html"],["Maple House (Mulhuddart)","maple-house-routes.html"],["Mitchelstown","mitchelstown-routes.html"],["Monaghan","monaghan-routes.html"],["Mulhuddart","mulhuddart-routes.html"],["Mullingar","mullingar-routes.html"],["Naas","naas-routes.html"],["Navan","navan-routes.html"],["Nenagh","nenagh-routes.html"],["Newcastle West","newcastle-west-routes.html"],["Newcastle West (Longcourt House Hotel)","newcastle-west-longcourt-house-hotel-routes.html"],["Portlaoise","portlaoise-routes.html"],["Portlaoise (Maldron Hotel)","maldron-hotel-routes.html"],["Raheny","raheny-routes.html"],["Roscommon","roscommon-routes.html"],["Shannon","shannon-routes.html"],["Skibbereen","skibbereen-routes.html"],["Sligo","sligo-routes.html"],["Tallaght","tallaght-routes.html"],["Thurles","thurles-routes.html"],["Tipperary","tipperary-routes.html"],["Tralee","tralee-routes.html"],["Tuam","tuam-routes.html"],["Tullamore","tullamore-routes.html"],["Waterford","waterford-routes.html"],["Wexford","wexford-routes.html"],["Wicklow","wicklow-routes.html"]];
(() => {
  // Where the checkout's name for a centre differs from ours (see /routes/centres-list)
  const PAY_NAMES = {
    "Birr (County Arms Hotel)": "Birr – County Arms Hotel", "Carlow Talbot Hotel": "Carlow – Talbot Hotel", "Cork (Wilton)": "Wilton",
    "Drogheda (Southgate)": "Drogheda", "Galway (Carnmore)": "Carnmore", "Galway (Clybaun)": "Clybaun", "Galway (Westside)": "Westside",
    "Kilkenny (Government Buildings)": "Kilkenny – Government Buildings", "Kilkenny (O'Loughlin Gaels)": "Kilkenny – O'Loughlin Gaels",
    "Limerick Castlemungret": "Limerick – Castlemungret", "Limerick Woodview": "Woodview", "Maple House (Mulhuddart)": "Maple House",
    "Newcastle West (Longcourt House Hotel)": "Newcastle West", "Portlaoise (Maldron Hotel)": "Maldron Hotel"
  };
  // The floating header stays out of the way on the map, and drops in once you scroll
  const header = document.querySelector("site-header");
  const showHeader = () => header?.classList.toggle("away", scrollY < 80);
  addEventListener("scroll", showHeader, { passive: true });
  showHeader();
  if (localStorage.getItem("auth_token")) {
    const login = document.querySelector(".hero-login");
    if (login) { login.textContent = "Dashboard"; login.href = "dashboard.html"; }
  }

  // The car drives the route on a loop; anyone who prefers less motion sees the whole route, still
  const map = document.querySelector(".hero-map svg");
  if (map && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const line = map.querySelector(".line"), car = map.querySelector(".car"), length = line.getTotalLength();
    line.style.strokeDasharray = length;
    car.style.display = "block";
    let start;
    const draw = (t) => {
      line.style.strokeDashoffset = length * (1 - t);
      const a = line.getPointAtLength(length * t), b = line.getPointAtLength(Math.min(length, length * t + 6)), c = line.getPointAtLength(Math.max(0, length * t - 6));
      car.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI})`);
    };
    const frame = (now) => {
      start ??= now;
      draw(Math.min(1, ((now - start) / 1000 % 11) / 9));
      requestAnimationFrame(frame);
    };
    draw(0);
    requestAnimationFrame(frame);
  }

  // Phone browsers resize the screen as their bars hide on scroll, which would zoom the map. Fix the
  // hero's height once, and only measure again when the width changes (the phone is turned).
  const hero = document.querySelector(".hero");
  if (hero && matchMedia("(pointer: coarse)").matches) {
    let width = 0;
    const pin = () => {
      if (innerWidth === width) return;
      width = innerWidth;
      hero.style.minHeight = Math.max(640, innerHeight) + "px";
    };
    addEventListener("resize", pin);
    pin();
  }

  const iso = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const daysUntil = (v) => Math.round((new Date(v + "T00:00") - new Date().setHours(0, 0, 0, 0)) / 864e5);
  const inDays = (k) => { const d = new Date(); d.setDate(d.getDate() + k); return d.toLocaleDateString("en-IE", { day: "numeric", month: "short" }); };

  const dialog = document.createElement("dialog");
  if (!dialog.showModal) return; // very old browsers just follow the link to the routes page
  dialog.className = "ob";
  dialog.setAttribute("aria-label", "Set up your practice plan");
  dialog.innerHTML = `<div class="ob-top"><button type="button" class="ob-back">Back</button><div class="ob-bar"><i></i></div><button type="button" class="ob-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="ob-body" aria-live="polite"></div>`;
  document.body.append(dialog);
  const body = dialog.querySelector(".ob-body"), bar = dialog.querySelector(".ob-bar i"), back = dialog.querySelector(".ob-back");
  let step = 0, centre = null, date = "";

  function picker(el) {
    el.innerHTML = `<input type="search" placeholder="Type your test centre" aria-label="Your test centre" autocomplete="off"><ul hidden></ul>`;
    const input = el.querySelector("input"), list = el.querySelector("ul");
    let hits = [], on = 0;
    const paint = () => {
      const q = input.value.trim().toLowerCase();
      hits = CENTRES.filter(([name]) => name.toLowerCase().includes(q));
      list.innerHTML = hits.length
        ? hits.map(([name], k) => `<li class="${k === on ? "on" : ""}"><button type="button" data-k="${k}">${name}</button></li>`).join("")
        : `<li><button type="button">No centre by that name. Try a town or county.</button></li>`;
      list.hidden = false;
      list.querySelector(".on")?.scrollIntoView({ block: "nearest" });
    };
    const choose = (c) => { if (c) { centre = c; go(1); } };
    input.onfocus = input.oninput = () => { on = 0; paint(); };
    input.onkeydown = (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); on = Math.max(0, Math.min(on + (e.key === "ArrowDown" ? 1 : -1), hits.length - 1)); paint(); }
      else if (e.key === "Enter") choose(hits[on]);
    };
    input.onblur = () => { list.hidden = true; };
    list.onpointerdown = (e) => e.preventDefault();
    list.onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) choose(hits[b.dataset.k]); };
    return choose;
  }

  // Twelve months on show, then one month of big days: no drop-downs, and no year to scroll to
  function calendar(el, next) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const months = Array.from({ length: 12 }, (_, k) => new Date(today.getFullYear(), today.getMonth() + k, 1));
    const last = new Date(today.getFullYear(), today.getMonth() + 12, 0);
    const fmt = (d, o) => d.toLocaleDateString("en-IE", o);
    let picked = date ? new Date(date + "T00:00") : null;
    let cursor = picked || today; // the day the arrow keys are on; its month is the one shown
    el.innerHTML = `<div class="cal-months" role="group" aria-label="Month">${months.map((m, k) => `<button type="button" data-m="${k}" aria-label="${fmt(m, { month: "long", year: "numeric" })}">${fmt(m, { month: "short" })}<small>${m.getFullYear()}</small></button>`).join("")}</div>
      <div class="cal-week" aria-hidden="true">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<span>${d}</span>`).join("")}</div>
      <div class="cal-days" role="group"></div>`;
    const days = el.querySelector(".cal-days");

    function paint(focus) {
      const y = cursor.getFullYear(), m = cursor.getMonth();
      el.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", months[b.dataset.m].getMonth() === m && months[b.dataset.m].getFullYear() === y));
      days.setAttribute("aria-label", fmt(cursor, { month: "long", year: "numeric" }));
      let html = "<span></span>".repeat((new Date(y, m, 1).getDay() + 6) % 7);
      for (let n = 1, end = new Date(y, m + 1, 0).getDate(); n <= end; n++) {
        const d = new Date(y, m, n), on = picked && +d === +picked;
        html += `<button type="button" data-d="${iso(d)}" aria-label="${fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}" aria-pressed="${!!on}" tabindex="${n === cursor.getDate() ? 0 : -1}"${+d === +today ? ' aria-current="date"' : ""}${d < today ? " disabled" : ""}>${n}</button>`;
      }
      days.innerHTML = html;
      next.disabled = !picked;
      next.textContent = picked ? `Show my plan for ${fmt(picked, { weekday: "short", day: "numeric", month: "long" })}` : "Pick a day";
      if (focus) days.querySelector('[tabindex="0"]').focus({ preventScroll: true });
    }
    const select = (d) => { picked = cursor = d; date = iso(d); paint(true); };

    el.querySelector(".cal-months").onclick = (e) => {
      const b = e.target.closest("[data-m]");
      if (!b) return;
      const m = months[b.dataset.m];
      cursor = picked && picked.getMonth() === m.getMonth() && picked.getFullYear() === m.getFullYear() ? picked : m < today ? today : m;
      paint();
    };
    days.onclick = (e) => { const b = e.target.closest("[data-d]"); if (b) select(new Date(b.dataset.d + "T00:00")); };
    days.onkeydown = (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!step) return;
      e.preventDefault();
      const d = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + step);
      if (d >= today && d <= last) { cursor = d; paint(true); }
    };
    paint();
  }

  function go(n) {
    step = n;
    bar.style.width = [25, 60, 100][n] + "%";
    back.style.visibility = n ? "visible" : "hidden";
    dialog.scrollTop = 0;
    if (n === 0) {
      body.innerHTML = `<h2 tabindex="-1">Where are you doing your test?</h2><p>Pick your test centre.</p><div class="ob-pick"></div><div class="ob-quick"></div>`;
      const choose = picker(body.querySelector(".ob-pick"));
      ["Tallaght", "Finglas", "Raheny", "Dun Laoghaire", "Naas", "Cork (Wilton)"].forEach((name) => {
        const c = CENTRES.find((x) => x[0] === name);
        if (!c) return;
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = name;
        b.onclick = () => choose(c);
        body.querySelector(".ob-quick").append(b);
      });
    } else if (n === 1) {
      body.innerHTML = `<h2 tabindex="-1">When is your test?</h2><p>Pick the month, then the day.</p><div class="cal"></div><button type="button" class="btn ob-next" disabled>Pick a day</button><button type="button" class="ob-skip">I don't have a date yet</button>`;
      calendar(body.querySelector(".cal"), body.querySelector(".ob-next"));
      body.querySelector(".ob-next").onclick = () => go(2);
      body.querySelector(".ob-skip").onclick = () => { date = ""; go(2); };
    } else {
      const [name] = centre, d = date ? daysUntil(date) : null;
      // Kept on this device until they're signed in, then saved to their account (test-date.js)
      if (date) {
        try { localStorage.setItem("df_test", JSON.stringify({ date, centre: name })); } catch (e) {}
        window.dfSendTestDate?.();
      }
      const when = (k) => d === null ? ["First", "Next", "Then", "Last"][k] : k === 0 ? "Today" : "From " + inDays(Math.round(d * k / 4));
      const steps = [["Learn the area", `Drive your first ${name} route slowly with your sponsor.`], ["Work the hard spots", "Repeat the roundabouts and right turns that felt shaky."], ["Rehearse manoeuvres", "Turnabout and reverse, marked on your route."], ["Test week", "Drive a full route as a mock test."]];
      body.innerHTML = (d === null ? `<h2 tabindex="-1">Your ${name} plan</h2>` : `<div class="ob-n">${d}</div><h2 tabindex="-1">${d === 1 ? "day" : "days"} to learn ${name}</h2>`)
        + `<ol class="ob-road">${steps.map(([h, p], k) => `<li><time>${when(k)}</time><b>${h}</b><span>${p}</span></li>`).join("")}</ol><a class="btn ob-next" href="payment.html?centre=${encodeURIComponent(PAY_NAMES[name] || name)}&from=plan">Get the ${name} routes, €11.99</a><p class="ob-also">Also worth doing: <a href="theory-test.html">theory test</a>, <a href="road-signs.html">road signs</a>, <a href="daily/">today's junction</a></p>`;
    }
    if (n) body.querySelector("h2").focus({ preventScroll: true });
  }

  // The plan eases away into the checkout instead of cutting to it
  body.addEventListener("click", (e) => {
    const link = e.target.closest("a.ob-next");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    dialog.classList.add("leaving");
    setTimeout(() => { location.href = link.href; }, 450);
  });
  // Coming back from the checkout shows the map and the drive again, not a half-faded plan
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    dialog.classList.remove("leaving");
    if (dialog.open) dialog.close();
    document.documentElement.classList.remove("ob-open");
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-start]") || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(centre ? 2 : 0);
    dialog.showModal();
    // Start on the question: otherwise the browser focuses the close button and rings it
    body.querySelector("h2").focus({ preventScroll: true });
    document.documentElement.classList.add("ob-open");
  });
  dialog.onclose = () => { document.documentElement.classList.remove("ob-open"); };
  dialog.querySelector(".ob-x").onclick = () => dialog.close();
  back.onclick = () => go(step - 1);
})();
