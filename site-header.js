/* The site header from the home page, shared by every other page.
   Usage, as the first thing in <body>:
   <script src="/site-header.js"></script><site-header></site-header>
   It lives in a shadow root so each page's own CSS can't change how it looks. */
(function () {
  if (window.customElements.get('site-header')) return;

  var API_URL = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    ? 'http://localhost:8080'
    : 'https://driving-test-backend-production.up.railway.app';

  var CSS = `
    :host { display: block; position: sticky; top: 0; z-index: 100; align-self: stretch; grid-column: 1 / -1; pointer-events: none; }
    :host([fixed]) { position: fixed; left: 0; right: 0; } /* pages that centre their content in a flex body */
    * { margin: 0; padding: 0; box-sizing: border-box; }
    [hidden] { display: none !important; }
    .space { padding: 0.75rem 1rem; }
    .bar {
      pointer-events: auto; display: flex; justify-content: space-between; align-items: center;
      max-width: 1200px; margin: 0 auto; padding: 0.5rem 0.5rem 0.5rem 1.75rem;
      background: #fdfdfc; border: 1px solid #e6e6e3; border-radius: 999px; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.07);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
      line-height: 1.5; letter-spacing: normal; text-align: left; color: #1a1a1a;
    }
    a { color: #1a1a1a; text-decoration: none; }
    .logo { display: inline-flex; align-items: center; gap: 10px; flex-shrink: 0; font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; }
    .logo img { width: 32px; height: 32px; border-radius: 8px; }
    nav { display: flex; align-items: center; gap: 2rem; min-width: 0; font-size: 0.95rem; }
    nav a { white-space: nowrap; }
    nav a:hover { color: #444; }
    .pill, summary {
      display: flex; align-items: center; gap: 0.6rem; height: 2.6rem; padding: 0 1.25rem;
      border-radius: 999px; background: #151515; color: #fff; font-weight: 500; white-space: nowrap; cursor: pointer;
    }
    nav a.pill, nav a.pill:hover { color: #fff; }
    nav a.pill:hover { background: #333; }
    details { position: relative; }
    summary { list-style: none; height: 2.25rem; padding: 0 0.95rem; font-size: 0.9rem; user-select: none; }
    summary::-webkit-details-marker { display: none; }
    summary:hover { background: #333; }
    .name { max-width: 9rem; overflow: hidden; text-overflow: ellipsis; }
    a:focus-visible, summary:focus-visible { outline: 2px solid #151515; outline-offset: 2px; }
    /* The menu is a card cut from the same cloth as the header bar, hung just below it */
    .menu {
      position: absolute; top: calc(100% + 0.9rem); right: -0.55rem; width: 15rem; padding: 0.4rem;
      background: #fdfdfc; border: 1px solid #e6e6e3; border-radius: 22px; box-shadow: 0 14px 32px rgba(0, 0, 0, 0.11);
      transform-origin: top right; animation: drop 0.18s ease;
    }
    @keyframes drop { from { opacity: 0; transform: translateY(-6px) scale(0.98); } }
    .who { padding: 0.55rem 0.85rem 0.65rem; margin-bottom: 0.3rem; border-bottom: 1px solid #ececea; }
    .who strong, .who span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .who strong { font-size: 0.95rem; }
    .who span { font-size: 0.8rem; color: #6b6b68; }
    .menu a { display: flex; align-items: center; height: 2.5rem; padding: 0 0.85rem; border-radius: 999px; font-size: 0.92rem; font-weight: 500; }
    .menu a:hover { background: #f0f0ed; color: #1a1a1a; }
    @media (prefers-reduced-motion: reduce) { .menu { animation: none; } }
    @media (max-width: 640px) {
      .space { padding: 0.75rem 0.5rem; }
      .bar { padding: 0.35rem 0.35rem 0.35rem 0.9rem; gap: 0.5rem; }
      .logo { font-size: 1.05rem; }
      nav { gap: 0.75rem; font-size: 0.8rem; }
      .pill { padding: 0 0.9rem; }
      summary { height: 2rem; padding: 0 0.75rem; font-size: 0.8rem; }
      .name { max-width: 7rem; }
    }
    @media (max-width: 420px) {
      .bar { gap: 0.35rem; }
      .logo { font-size: 0.98rem; }
      .logo img { width: 26px; height: 26px; }
      nav { gap: 0.55rem; font-size: 0.75rem; white-space: nowrap; }
      .pill { padding: 0 0.7rem; }
    }
    @media (max-width: 360px) {
      nav { gap: 0.45rem; }
      .name { max-width: 3.5rem; }
    }
    @media (max-width: 300px) {
      .bar { padding-left: 0.6rem; }
      .logo { gap: 6px; font-size: 0.9rem; }
      .logo img { width: 22px; height: 22px; }
    }
    @media print { :host { display: none; } }
  `;

  var HTML = `
    <div class="space"><header class="bar">
      <a href="/index.html" class="logo"><img src="/favicon.png" alt="" width="32" height="32">Driveflow</a>
      <nav>
        <a href="/daily/">Daily game</a>
        <a href="/login.html" class="pill" id="login">Log in</a>
        <details id="userMenu" hidden>
          <summary aria-label="Account menu"><span class="name" id="userName">Account</span></summary>
          <div class="menu">
            <div class="who"><strong id="whoName">User</strong><span id="whoEmail"></span></div>
            <a href="/dashboard.html" id="dashboardLink">Dashboard</a>
            <a href="/routes.html">Test routes</a>
            <a href="/contact.html" data-action="contact">Contact</a>
            <a href="#" id="logout">Log out</a>
          </div>
        </details>
      </nav>
    </header></div>
  `;

  class SiteHeader extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      var root = this.attachShadow({ mode: 'open' });
      this.fillWidth();
      root.innerHTML = '<style>' + CSS + '</style>' + HTML;
      root.getElementById('logout').addEventListener('click', function (e) {
        e.preventDefault();
        localStorage.removeItem('auth_token');
        location.href = '/login.html';
      });
      this.wireMenu(root);
      this.showUser(root);
    }

    wireMenu(root) {
      var host = this;
      var menu = root.getElementById('userMenu');
      // A page can handle "contact" itself (the home page opens a pop-up) with preventDefault()
      root.addEventListener('click', function (e) {
        var link = e.target.closest('a');
        if (!link) return;
        menu.open = false;
        var action = link.dataset.action;
        if (action && !host.dispatchEvent(new CustomEvent('site-header:' + action, { cancelable: true, bubbles: true }))) {
          e.preventDefault();
        }
      });
      document.addEventListener('click', function (e) {
        if (menu.open && e.composedPath().indexOf(menu) === -1) menu.open = false;
      });
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || !menu.open) return;
        menu.open = false;
        menu.querySelector('summary').focus();
      });
    }

    // Some pages pad their <body>; pull the header back out so it looks the same everywhere.
    fillWidth() {
      if (this.hasAttribute('fixed')) return;
      var body = getComputedStyle(document.body);
      var top = parseFloat(body.paddingTop);
      this.style.setProperty('margin', -top + 'px ' + -parseFloat(body.paddingRight) + 'px ' + top + 'px ' + -parseFloat(body.paddingLeft) + 'px', 'important');
    }

    async showUser(root) {
      var token = localStorage.getItem('auth_token');
      if (!token) return;
      try {
        var res = await fetch(API_URL + '/auth/protected', { headers: { Authorization: 'Bearer ' + token } });
        if (!res.ok) return; // leave signing out to the pages that need a login
        var body = await res.json();
        var user = body.user;
        if (body.isAdmin) {
          root.getElementById('dashboardLink').href = '/admin.html';
          localStorage.setItem('df_no_track', '1'); // your own visits aren't counted
        }
        var name = user.username || (user.email || '').split('@')[0] || 'User';
        root.getElementById('userName').textContent = 'Hi, ' + name.trim().split(/\s+/)[0];
        root.getElementById('whoName').textContent = name;
        root.getElementById('whoEmail').textContent = user.email || '';
        root.querySelector('nav').classList.add('signed-in');
        root.getElementById('login').hidden = true;
        root.getElementById('userMenu').hidden = false;
      } catch (err) {
        console.warn('Header could not check the login:', err);
      }
    }
  }

  window.customElements.define('site-header', SiteHeader);
})();
