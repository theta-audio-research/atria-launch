/* THETA AUDIO RESEARCH: email gate (downloads + launch waitlist)
   ---------------------------------------------------------------
   Two modes, one modal:
     <a data-gate="PLUGIN" href="...dmg">    free download, collects, then releases the file
     <a data-notify="PLUGIN" href="mailto:"> launch waitlist, collects, no file
     <a data-trial="PLUGIN" href="...dmg">   paid-plugin trial, every field required
     <a data-trial-pending="PLUGIN" href="#"> same required form, no build yet: no file

   Waitlist signups land in Kit with fields[plugin] = "PLUGIN (waitlist)",
   so they can be segmented and mailed when that instrument ships.

   >>> CONNECT YOUR LIST HERE <<<
   Until ENDPOINT is set, submissions are stored in the browser only
   (and the download still works). Run  thetaLeads()  in the browser
   console on this site to download everything collected so far as a
   CSV: nothing is lost while the service is being set up.

   Kit (ConvertKit):  https://app.kit.com/forms/<FORM_ID>/subscriptions
   Buttondown:        https://buttondown.email/api/emails/embed-subscribe/<USERNAME>
   Formspree:         https://formspree.io/f/<FORM_ID>
   --------------------------------------------------------------- */
(function () {
  var CONFIG = {
    ENDPOINT: 'https://app.kit.com/forms/9746211/subscriptions',
    PROVIDER: 'kit',       // 'kit' | 'buttondown' | 'formspree'
    STORAGE: 'theta_lead'
  };


  // Kit tag for each download, keyed by the plugin value sent to Kit
  // (trial: X / free: X / waitlist: X tags, created 2026-12-04).
  // New plugin = add one line here + create the tag in Kit.
  var KIT_TAGS = {
    'ANANKE (trial)': 26883082,
    'BARYON (trial)': 26883083,
    'CATHODE (trial)': 26883084,
    'CINDER (trial)': 26883085,
    'CONCORD (trial)': 26883086,
    'CREOSOTE (trial)': 26883087,
    'EIDOS (trial)': 26883088,
    'EUCLID (trial)': 26883089,
    'GIRE (trial)': 26883090,
    'HORME (trial)': 26883091,
    'MOIRE (trial)': 26883092,
    'PNEUMA (trial)': 26883093,
    'RGB COLLECTION (trial)': 26883094,
    'VESTIGE (trial)': 26883095,
    'PARADOXICAL UNDRESSING (trial)': 26959542,
    'RING BEARER (trial)': 26959541,
    'CATHARSIS (trial)': 28139504,
    'THE CREATOR (trial)': 0, // TODO Kit tag id for "THE CREATOR (trial)"
    'EFFEK': 26883096,
    'ENTROPY': 26883097,
    'OLFACTORY': 26883098,
    'PENROSE': 26883099,
    'WINDOWS BETA': 0, // TODO Kit tag id for "windows beta"
    'ARECIBO (waitlist)': 26883100,
    'ATRIA (waitlist)': 26883101,
    'CATHARSIS (waitlist)': 26883102,
    'COMPLIANCE (waitlist)': 26883103,
    'SMOLL (waitlist)': 26883104,
    'THE CREATOR (waitlist)': 26883105,
    'TWILIGHT (waitlist)': 26883106
  };

  var C = {
    bg: '#0C1519', panel: '#080F12', line: '#283B28', lineDim: '#3A3534',
    cream: '#DCCDBF', silver: '#B0B2B7', dim: '#81848A',
    green: '#6E9B6E', greenLt: '#A6DCA6', greenDim: '#87B387'
  };

  var CREAM = {
    accent: C.cream, accentLt: C.cream, accentDim: C.cream, line: C.lineDim
  };
  var GREEN = {
    accent: C.green, accentLt: C.greenLt, accentDim: C.greenDim, line: C.line
  };
  var GOLD = {
    accent: '#C8A86B', accentLt: C.cream, accentDim: '#C8A86B', line: C.lineDim
  };

  /* confirmed policy: one installer per product; it runs 7 days unlicensed, then a license unlocks it */
  var TRIAL_TERM = '7 days unlicensed';
  var TRIAL_DAYS = 7;
  /* 2026-12: trials run through Moonbase. The plugin starts the 7 days
     when the user signs in or creates a free THETA account inside it. */
  /* Add a plugin here once its DMG has the Moonbase trial card. */
  var ACCOUNT_TRIAL = { 'PARADOXICAL UNDRESSING': 1, 'RING BEARER': 1,
    'CATHODE': 1, 'CINDER': 1, 'CONCORD': 1, 'CREOSOTE': 1, 'EUCLID': 1, 'HORME': 1, 'MOIRE': 1, 'RGB COLLECTION': 1,
    'THE CREATOR': 1,
    'BARYON': 1, 'EIDOS': 1, 'GIRE': 1, 'PNEUMA': 1,
    'ANANKE': 1, 'VESTIGE': 1,
    'CATHARSIS': 1 };
  /* Free plug-ins whose DMG activates with a free THETA account (Moonbase,
     $0 license claimed at sign-in, no trial). Steve 2026-12-08. */
  var ACCOUNT_FREE = { 'EFFEK': 1, 'ENTROPY': 1, 'OLFACTORY': 1, 'PENROSE': 1 };

  /* Windows BETA (Steve 2026-12-07): a plugin listed here gets a
     "Download for Windows (BETA)" button in its trial panel. Add a line
     once NAME_Windows.zip is on the installers261125 release. */
  var REL = 'https://github.com/theta-audio-research/atria-launch/releases/download/installers261125/';
  var WINDOWS = {

  };
  var MARK = false;
  var WANT_WIN = false; // set when the page's Windows BETA button was clicked
  var IS_WIN = /Windows/i.test(navigator.userAgent || '');

  var ROLES = ['Composer', 'Mixer / re-recording', 'Sound designer / editor', 'Producer / artist', 'Post supervisor', 'Hobbyist', 'Other'];
  var SOURCES = ['A friend or colleague', 'Instagram', 'YouTube', 'A forum or Reddit', 'Search', 'At work / on a show', 'Other'];

  function el(tag, style, text) {
    var n = document.createElement(tag);
    if (style) n.setAttribute('style', style);
    if (text != null) n.textContent = text;
    return n;
  }

  function privacyLink(color) {
    var a = el('a', 'color:' + color + ';text-decoration:underline;text-underline-offset:2px', 'Privacy');
    a.href = 'privacy.html';
    return a;
  }

  var LABEL = 'display:block;font-family:Montserrat,sans-serif;font-size:9px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:' + C.cream + ';opacity:0.75;margin:0 0 8px 0';
  var FIELD = 'width:100%;box-sizing:border-box;background:rgba(255,255,255,0.03);border:1px solid ' + C.lineDim + ';color:' + C.silver + ';font-family:Montserrat,sans-serif;font-size:13px;font-weight:300;letter-spacing:1px;padding:13px 14px;outline:none;border-radius:0;appearance:none';

  function field(labelText, node) {
    var w = el('div', 'margin-bottom:18px;text-align:left');
    var l = el('label', LABEL, labelText);
    l.setAttribute('for', node.id);
    w.appendChild(l); w.appendChild(node);
    return w;
  }

  function select(id, options, placeholder) {
    var s = el('select', FIELD + ';cursor:pointer');
    s.id = id;
    var o0 = el('option', null, placeholder); o0.value = '';
    s.appendChild(o0);
    options.forEach(function (t) { var o = el('option', null, t); o.value = t; s.appendChild(o); });
    s.addEventListener('focus', function () { s.style.borderColor = window.__thAccent || C.green; });
    s.addEventListener('blur', function () { s.style.borderColor = C.lineDim; });
    return s;
  }

  function input(id, type, placeholder) {
    var i = el('input', FIELD);
    i.id = id; i.type = type; i.placeholder = placeholder;
    if (type === 'email') { i.autocomplete = 'email'; i.name = 'email'; }
    if (id === 'th-name') { i.autocomplete = 'given-name'; i.name = 'first_name'; }
    i.addEventListener('focus', function () { i.style.borderColor = window.__thAccent || C.green; });
    i.addEventListener('blur', function () { i.style.borderColor = C.lineDim; });
    return i;
  }

  // ---- storage -------------------------------------------------
  function leads() {
    try { return JSON.parse(localStorage.getItem('theta_leads') || '[]'); } catch (e) { return []; }
  }
  function saveLead(rec) {
    try {
      var all = leads(); all.push(rec);
      localStorage.setItem('theta_leads', JSON.stringify(all));
      localStorage.setItem(CONFIG.STORAGE, JSON.stringify({ email: rec.email, first_name: rec.first_name, role: rec.role, source: rec.source }));
    } catch (e) {}
  }
  function waitlisted(plugin) {
    try { return (JSON.parse(localStorage.getItem('theta_waitlist') || '[]')).indexOf(plugin) > -1; } catch (e) { return false; }
  }
  function addWaitlist(plugin) {
    try {
      var all = JSON.parse(localStorage.getItem('theta_waitlist') || '[]');
      if (all.indexOf(plugin) < 0) all.push(plugin);
      localStorage.setItem('theta_waitlist', JSON.stringify(all));
    } catch (e) {}
  }
  function known() {
    try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE) || 'null'); } catch (e) { return null; }
  }

  window.thetaLeads = function () {
    var all = leads();
    if (!all.length) { console.log('No leads stored yet.'); return; }
    var cols = ['date', 'email', 'first_name', 'role', 'source', 'plugin'];
    var csv = cols.join(',') + '\n' + all.map(function (r) {
      return cols.map(function (c) { return '"' + String(r[c] == null ? '' : r[c]).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'theta-leads-' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    console.log(all.length + ' lead(s) exported.');
    return all;
  };

  // ---- submit --------------------------------------------------
  function send(rec) {
    if (!CONFIG.ENDPOINT) return Promise.resolve();
    var body;
    if (CONFIG.PROVIDER === 'buttondown') {
      body = new URLSearchParams({ email: rec.email });
    } else if (CONFIG.PROVIDER === 'formspree') {
      body = new URLSearchParams({
        email: rec.email, first_name: rec.first_name,
        role: rec.role, source: rec.source, plugin: rec.plugin
      });
    } else {
      body = new URLSearchParams();
      body.append('email_address', rec.email);
      body.append('fields[first_name]', rec.first_name);
      if (rec.role) body.append('fields[role]', rec.role);
      if (rec.source) body.append('fields[source]', rec.source);
      body.append('fields[plugin]', rec.plugin);
      var tag = KIT_TAGS[String(rec.plugin).toUpperCase()] || (/\(windows beta\)$/i.test(rec.plugin) ? KIT_TAGS['WINDOWS BETA'] : 0);
      if (tag) body.append('tags[]', tag);
    }
    return fetch(CONFIG.ENDPOINT, { method: 'POST', body: body, mode: 'cors' })
      .catch(function (e) { console.warn('[theta] list submit failed, lead kept locally', e); });
  }

  // ---- the file ------------------------------------------------
  function deliver(href) {
    var a = document.createElement('a');
    a.href = href; a.download = ''; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---- THETA account (Moonbase embedded storefront) -------------
  // Account trials: the Try button opens Moonbase's sign-up panel (email is
  // typed only there). Once the account exists, Kit gets the email + trial
  // tag, the download starts and an "Account ready" panel shows.
  var MB_URL = 'https://theta-audio-research.moonbase.sh';
  var MB_OPTS = {
    toolbar: { enabled: false },
    theme: {
      dark: true,
      colors: { primary: '#C8A86B' },
      fonts: { heading: 'Montserrat' },
      corners: 'sharp',
      buttons: 'outlined',
      cards: 'outlined'
    }
  };
  var mbReady = null;
  // While the widget starts up it must not move the page: for 3 seconds,
  // focus landing on a page field (not the account panel) is undone,
  // unless the visitor is scrolling or typing themselves.
  function keepScroll() {
    var y = window.scrollY, user = false, t0 = Date.now();
    function mine() { user = true; }
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (k) { window.addEventListener(k, mine, { once: true, passive: true }); });
    function back(e) {
      if (user || Date.now() - t0 > 3000) return document.removeEventListener('focusin', back, true);
      var n = e.target;
      if (n && n.closest && n.closest('nav, [data-th-gate-overlay]')) return;
      if (n && n.ownerDocument === document && n.closest && !n.closest('[class*="moonbase" i],[id*="moonbase" i]')) {
        n.blur && n.blur(); window.scrollTo(0, y);
      }
    }
    document.addEventListener('focusin', back, true);
    setTimeout(function () { if (!user && Math.abs(window.scrollY - y) > 200) window.scrollTo(0, y); }, 1500);
  }
  function mb() {
    if (mbReady) return mbReady;
    mbReady = new Promise(function (res, rej) {
      if (window.Moonbase && window.Moonbase.__thReady) return res(window.Moonbase);
      var s = document.createElement('script');
      s.src = 'https://assets.moonbase.sh/storefront/moonbase.js';
      s.onload = function () { keepScroll(); window.Moonbase.setup(MB_URL, MB_OPTS); window.Moonbase.__thReady = true; res(window.Moonbase); };
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return mbReady;
  }
  window.thetaAccount = mb;
  // Moonbase email links (confirm account, reset password, my products...)
  // arrive as ?mb_intent=... on any page: load the widget so it handles them.

  // Trial flow with email confirmation ON (Steve 2026-12-06):
  // Try -> our panel: 1) create account (Moonbase sign-up) 2) download.
  // The trial is remembered; when they confirm their email and land back
  // signed in (any page, ?mb_intent=...), Kit gets email + name + trial tag.
  var PEND = 'theta_pending_trials';
  function pendList() { try { return JSON.parse(localStorage.getItem(PEND) || '[]'); } catch (e) { return []; } }
  function pendAdd(p) { var l = pendList(); if (l.indexOf(p) < 0) l.push(p); try { localStorage.setItem(PEND, JSON.stringify(l)); } catch (e) {} }
  function pendTake() { var l = pendList(); try { localStorage.removeItem(PEND); } catch (e) {} return l; }
  var mbHooked = false;
  function hookMb(M) {
    if (mbHooked) return; mbHooked = true;
    var go = function (ev) {
      var u = (ev && ev.user) || {};
      if (!u.email) return;
      kitPending(u);
      panelSignedIn(u);
      navMark(u);
    };
    M.on('signed-up', go);
    M.on('signed-in', go);
    M.on('signed-out', function () { navMark(null); });
  }
  // Send every remembered trial to Kit with the account's email + name.
  function kitPending(u) {
    pendTake().forEach(function (p) {
      var win = / \(windows beta\)$/.test(p);
      var free = / \(free\)$/.test(p);
      var rec = { date: new Date().toISOString(), email: u.email, first_name: String(u.name || '').split(' ')[0], role: '', source: '', plugin: win ? p : free ? p.replace(/ \(free\)$/, '') : p + ' (trial)' };
      saveLead(rec); send(rec);
    });
  }
  // Already signed in (or just signed in): the open trial panel drops the
  // create-account step and shows only the download.
  function panelSignedIn(u) {
    var who = u.name || u.email;
    [].forEach.call(document.querySelectorAll('[data-th-acct-out]'), function (n) { n.style.display = 'none'; });
    var intro = document.querySelector('[data-th-acct-intro]');
    if (intro) intro.textContent = 'Signed in as ' + who + '. Download, open ' + intro.getAttribute('data-plugin') + ' in your DAW and sign in with the same account. ' + (intro.hasAttribute('data-free') ? 'It is yours to keep.' : 'Your 7 days start there.');
    var dl = document.querySelector('[data-th-acct-dl]');
    if (dl) dl.textContent = WINDOWS[dl.getAttribute('data-plugin')] ? 'Download for macOS' : 'Download ' + dl.getAttribute('data-plugin');
    var wd = document.querySelector('[data-th-acct-win]');
    if (wd) wd.textContent = 'Download for Windows \u00b7 BETA';
  }
  // The signed-in user, once the widget has checked the saved session
  // (null when signed out or if the widget can't load).
  // Moonbase saves the signed-in customer (name, email, tokens) in this
  // site's storage under moonbase_auth: read it directly, no widget needed.
  function localUser() {
    try {
      var o = JSON.parse(localStorage.getItem('moonbase_auth') || 'null');
      if (o && o.email) return { name: o.name || '', email: o.email };
    } catch (e) {}
    return null;
  }
  function mbUser() {
    var lu = localUser();
    if (lu) { navMark(lu); mb().then(hookMb).catch(function () {}); return Promise.resolve(lu); }
    return mb().then(function (M) {
      hookMb(M);
      return new Promise(function (res) {
        var s = M.storefront, n = 0;
        (function poll() {
          var done = s && s.loadedUser && s.loadedUser.value;
          if (done || n++ > 30) { var u = (s && s.currentUser && s.currentUser.value) || null; if (u && u.email) navMark(u); return res(u); }
          setTimeout(poll, 150);
        })();
      });
    }).catch(function () { return null; });
  }
  window.thetaUser = mbUser;

  // Nav: the ACCOUNT button shows a signed-in THETA account on every page.
  // Moonbase keeps the session in this site's storage (moonbase_auth), so
  // no widget load is needed to know someone is signed in.
  var ACCT = 'theta_account';
  function savedSession() {
    try {
      if (localStorage.getItem(ACCT)) return true;
      var v = localStorage.getItem('moonbase_auth'); return !!(v && v.length > 4 && v !== 'null');
    } catch (e) { return false; }
  }
  var navUser = null;
  function storedName() { try { var n = localStorage.getItem(ACCT); return n && n !== '1' ? n : ''; } catch (e) { return ''; } }
  function navMark(u) {
    navUser = u || null;
    try { if (u) localStorage.setItem(ACCT, (u && u.name) || '1'); else localStorage.removeItem(ACCT); } catch (e) {}
    paintNav();
  }
  function paintNav() {
    var u = navUser;
    var links = document.querySelectorAll('nav a[href$="account.html"]');
    [].forEach.call(links, function (a) {
      if (!a.hasAttribute('data-th-nav')) a.setAttribute('data-th-nav', a.textContent);
      if (u) {
        if (a.hasAttribute('data-th-on')) return;
        a.setAttribute('data-th-on', '');
        a.textContent = '';
        a.appendChild(el('span', 'display:inline-block;width:6px;height:6px;border-radius:50%;background:#7fc28a;box-shadow:0 0 6px #7fc28a;margin-right:8px;vertical-align:1px'));
        a.appendChild(document.createTextNode('MY ACCOUNT'));
        a.title = 'Signed in' + (u.name ? ' as ' + u.name : '');
      } else {
        if (!a.hasAttribute('data-th-on')) return;
        a.removeAttribute('data-th-on');
        a.textContent = a.getAttribute('data-th-nav');
        a.removeAttribute('title');
      }
    });
  }
  function accountTrial(plugin, href, free) {
    pendAdd(free ? plugin + ' (free)' : plugin);
    accountDone(plugin, href, {}, free);
    var lu = localUser();
    if (lu) { kitPending(lu); panelSignedIn(lu); navMark(lu); mb().then(hookMb).catch(function () {}); return; }
    mbUser().then(function (u) {
      if (u && u.email) { kitPending(u); panelSignedIn(u); }
    });
  }

  function accountDone(plugin, href, rec, free) {
    var T = free ? GREEN : GOLD;
    var overlay = el('div', 'position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:2000;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;overflow-y:auto;animation:thGateIn 0.25s ease');
    overlay.setAttribute('data-th-gate-overlay', '');
    var panel = el('div', 'background:' + C.panel + ';border:1px solid ' + T.line + ';max-width:460px;width:100%;padding:38px 36px;box-sizing:border-box;text-align:center;position:relative;margin:auto');
    var close = el('button', 'position:absolute;top:12px;right:14px;background:none;border:none;color:' + C.dim + ';font-size:20px;line-height:1;cursor:pointer;padding:6px;font-family:Montserrat,sans-serif', '×');
    close.setAttribute('aria-label', 'Close');
    function shut() { overlay.remove(); document.body.style.overflow = ''; }
    close.addEventListener('click', shut);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) shut(); });
    panel.appendChild(close);
    panel.appendChild(el('div', 'font-family:Montserrat,sans-serif;font-size:9px;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:' + T.accentDim + ';margin-bottom:14px', free ? 'Free Download' : 'Trial Download'));
    panel.appendChild(el('h2', 'font-family:Montserrat,sans-serif;font-weight:300;font-size:26px;letter-spacing:8px;text-transform:uppercase;color:' + T.accentLt + ';margin:0 0 14px 0', plugin));
    var intro = panel.appendChild(el('p', 'font-family:Montserrat,sans-serif;font-weight:300;font-size:12px;line-height:1.8;color:' + C.dim + ';margin:0 0 26px 0', free
      ? 'Free with a THETA account. Create yours and confirm it from the email we send, then download, open ' + plugin + ' in your DAW and sign in once.'
      : 'Two steps. Create your free THETA account and confirm it from the email we send. Then download, open ' + plugin + ' in your DAW and sign in to start your 7 days.'));
    intro.setAttribute('data-th-acct-intro', ''); intro.setAttribute('data-plugin', plugin);
    if (free) intro.setAttribute('data-free', '');
    var B = 'display:block;font-family:Montserrat,sans-serif;font-weight:700;font-size:10px;letter-spacing:4px;text-transform:uppercase;padding:16px;text-decoration:none;cursor:pointer;margin-bottom:12px;';
    var one = el('a', B + 'border:1px solid ' + T.accent + ';color:' + T.accentLt, '1 · Create your THETA account');
    one.href = '#'; one.setAttribute('data-th-acct-out', '');
    one.addEventListener('click', function (e) { e.preventDefault(); mb().then(function (M) { hookMb(M); M.sign_up(); }); });
    panel.appendChild(one);
    var have = el('a', 'display:block;font-family:Montserrat,sans-serif;font-size:10px;letter-spacing:2px;color:' + C.dim + ';margin:0 0 18px 0;cursor:pointer;text-decoration:underline', 'I already have an account');
    have.href = '#'; have.setAttribute('data-th-acct-out', '');
    have.addEventListener('click', function (e) { e.preventDefault(); mb().then(function (M) { hookMb(M); M.sign_in(); }); });
    panel.appendChild(have);
    var two = el('a', B + 'border:1px solid ' + C.green + ';color:' + C.greenLt + ';margin-bottom:28px', '2 · Download ' + plugin);
    // Steve 2026-12-29: installers come from Moonbase Releases (signed-in
    // THETA account), not GitHub. The widget's download view asks the visitor
    // to sign in if they haven't yet. Product id = plugin name, lowercase, hyphens.
    var pid = plugin.toLowerCase().replace(/\s+/g, '-');
    two.href = '?mb_intent=download_product&mb_product_id=' + pid;
    two.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      function go(M, n) { Promise.resolve(M.download_product({ product_id: pid })).catch(function () { if (n < 12) setTimeout(function () { go(M, n + 1); }, 500); else location.href = two.href; }); }
      mb().then(function (M) { hookMb(M); go(M, 0); }).catch(function () { location.href = href; });
    });
    two.setAttribute('data-th-acct-dl', ''); two.setAttribute('data-plugin', plugin);
    panel.appendChild(two);
    if (WINDOWS[plugin]) {
      two.textContent = '2 \u00b7 Download for macOS';
      var win = el('a', B + 'border:1px solid ' + C.green + ';color:' + C.greenLt + ';margin-bottom:8px', '2 \u00b7 Download for Windows \u00b7 BETA');
      win.href = WINDOWS[plugin]; win.setAttribute('download', ''); win.setAttribute('data-th-acct-win', '');
      win.addEventListener('click', function () {
        pendAdd(plugin + ' (windows beta)');
        var lu = localUser(); if (lu) kitPending(lu);
      });
      var wnote = el('p', 'font-family:Montserrat,sans-serif;font-weight:300;font-size:11px;line-height:1.7;color:' + C.dim + ';margin:0 0 28px 0', 'Windows 10 or later \u00b7 VST3 / AAX. An early build: tell us how it runs at support@theta.audio.');
      two.style.marginBottom = '12px';
      if (IS_WIN || WANT_WIN) { panel.insertBefore(wnote, two); panel.insertBefore(win, wnote); }
      else { panel.appendChild(win); panel.appendChild(wnote); }
      if (MARK) { win.style.outline = '3px solid #ffd400'; wnote.style.outline = '3px solid #ffd400'; two.style.outline = '3px solid #ffd400'; }
    }
    var pv = panel.appendChild(el('p', 'font-family:Montserrat,sans-serif;font-weight:400;font-size:10px;line-height:1.75;letter-spacing:1px;color:' + C.dim + ';margin:0 0 18px 0', free
      ? 'By downloading you\u2019ll join the THETA mailing list for release notes and new instruments. One-click unsubscribe in every email; we never share your address. '
      : 'You\u2019ll join the THETA mailing list for release notes and new instruments, one-click unsubscribe in every email, and we never share your address. '));
    pv.appendChild(privacyLink(C.dim));
    if (rec.email) {
      var form = el('form', 'display:block;text-align:left');
      var role = select('th-role', ROLES, 'Optional');
      var src = select('th-src', SOURCES, 'Optional');
      form.appendChild(field('What do you do?', role));
      form.appendChild(field('How did you hear about THETA?', src));
      var save = el('button', 'width:100%;background:none;border:1px solid ' + T.accent + ';color:' + T.accentLt + ';font-family:Montserrat,sans-serif;font-weight:700;font-size:11px;letter-spacing:5px;text-transform:uppercase;padding:16px;cursor:pointer', 'Save');
      save.type = 'submit';
      form.appendChild(save);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        rec.role = role.value; rec.source = src.value;
        saveLead(rec); send(rec);
        save.textContent = 'Thank you'; save.disabled = true;
      });
      panel.appendChild(form);
    }
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
  }

  if (/[?&]mb_/.test(location.search) || pendList().length) mb().then(hookMb);

  // ---- store handoff -------------------------------------------
  // A data-gate whose href is a Lemon Squeezy checkout collects the address
  // for Kit first, then hands the visitor to checkout with it pre-filled.
  function isStore(h) { return /lemonsqueezy\.com\/checkout/i.test(h || ''); }

  function withCustomer(h, email, first) {
    var q = 'checkout%5Bemail%5D=' + encodeURIComponent(email);
    if (first) q += '&checkout%5Bname%5D=' + encodeURIComponent(first);
    return h + (h.indexOf('?') > -1 ? '&' : '?') + q;
  }

  // ---- modal ---------------------------------------------------
  function openGate(plugin, href, notify, trial, pending) {
    if (document.querySelector('[data-th-gate-overlay]')) return;
    var prior = known();
    var store = isStore(href);
    var T = notify ? CREAM : trial ? GOLD : GREEN;
    window.__thAccent = T.accent;

    var overlay = el('div', 'position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:2000;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;overflow-y:auto;animation:thGateIn 0.25s ease');
    overlay.setAttribute('data-th-gate-overlay', '');
    var panel = el('div', 'background:' + C.panel + ';border:1px solid ' + T.line + ';max-width:460px;width:100%;padding:38px 36px;box-sizing:border-box;text-align:center;position:relative;margin:auto');

    var close = el('button', 'position:absolute;top:12px;right:14px;background:none;border:none;color:' + C.dim + ';font-size:20px;line-height:1;cursor:pointer;padding:6px;font-family:Montserrat,sans-serif', '\u00d7');
    close.setAttribute('aria-label', 'Close');
    panel.appendChild(close);

    panel.appendChild(el('div', 'font-family:Montserrat,sans-serif;font-size:9px;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:' + T.accentDim + ';opacity:' + (notify ? '0.7' : '1') + ';margin-bottom:12px', notify ? 'Launch Notice' : pending ? 'Trial Access' : trial ? 'Trial Download' : store ? 'Free Instrument' : 'Free Download'));
    panel.appendChild(el('h2', 'font-family:Montserrat,sans-serif;font-weight:300;font-size:26px;letter-spacing:8px;text-transform:uppercase;color:' + T.accentLt + ';margin:0 0 10px 0', plugin));
    panel.appendChild(el('p', 'font-family:Montserrat,sans-serif;font-weight:300;font-size:12px;line-height:1.8;color:' + C.dim + ';margin:0 0 28px 0',
      notify ? 'We\u2019ll email you the moment it ships, and your welcome note carries the THETA instruments that are already free.'
             : pending ? 'The same installer everyone buys, running unlicensed for seven days. Answer all four and the link comes to you.'
             : trial && ACCOUNT_TRIAL[plugin] ? 'Open it, sign in with a free THETA account, and you have seven days with everything unlocked. A license turns it permanent in place.'
             : trial ? 'The same installer everyone buys. It runs unlicensed for seven days, every module, no quality reduction, and a license turns it permanent in place.'
             : store ? 'Leave your address and we hand you straight to the secure checkout with it filled in. The installer arrives by email, no account, no unlock.'
             : 'Tell us where to send it. No account, no unlock, the download starts immediately.'));

    var form = el('form', 'display:block');
    var name = input('th-name', 'text', 'Jordan');
    var email = input('th-email', 'email', 'you@studio.com');
    var role = select('th-role', ROLES, trial ? 'Select one' : 'Optional');
    var src = select('th-src', SOURCES, trial ? 'Select one' : 'Optional');

    if (prior) { name.value = prior.first_name || ''; email.value = prior.email || ''; if (prior.role) role.value = prior.role; if (prior.source) src.value = prior.source; }

    form.appendChild(field('First name', name));
    form.appendChild(field('Email', email));
    form.appendChild(field('What do you do?', role));
    form.appendChild(field('How did you hear about THETA?', src));

    var err = el('p', 'font-family:Montserrat,sans-serif;font-size:10px;letter-spacing:2px;color:#C98A7A;margin:0 0 14px 0;display:none;text-transform:uppercase;font-weight:700');
    form.appendChild(err);

    var submit = el('button', 'width:100%;background:none;border:1px solid ' + T.accent + ';color:' + T.accentLt + ';font-family:Montserrat,sans-serif;font-weight:700;font-size:11px;letter-spacing:5px;text-transform:uppercase;padding:19px;cursor:pointer;transition:0.3s', notify ? 'Notify me at launch' : pending ? 'Request the trial' : trial ? 'Start the trial' : store ? 'Continue to checkout' : 'Get the download');
    submit.type = 'submit';
    submit.addEventListener('mouseenter', function () { submit.style.background = T.accent; submit.style.color = '#000'; });
    submit.addEventListener('mouseleave', function () { submit.style.background = 'none'; submit.style.color = T.accentLt; });
    form.appendChild(submit);

    var fine = form.appendChild(el('p', 'font-family:Montserrat,sans-serif;font-weight:400;font-size:10px;line-height:1.75;letter-spacing:1px;color:' + C.dim + ';margin:18px 0 0 0', notify ? 'You\u2019ll join the THETA mailing list for release notes and new instruments. One-click unsubscribe in every email; we never share your address.'
             : pending ? 'The installer runs ' + TRIAL_DAYS + ' days from first launch with no license. One-click unsubscribe in every email; we never share your address.'
             : trial && ACCOUNT_TRIAL[plugin] ? 'The 7 days start when you sign in inside the plugin. Buying later unlocks the same install. You\u2019ll join the THETA mailing list for release notes and new instruments, one-click unsubscribe in every email, and we never share your address.'
             : trial ? 'It runs ' + TRIAL_TERM + ', then needs a license to keep passing audio. Buying later needs no reinstall. You\u2019ll join the THETA mailing list for release notes and new instruments, one-click unsubscribe in every email, and we never share your address.'
             : 'By downloading you\u2019ll join the THETA mailing list for release notes and new instruments. One-click unsubscribe in every email; we never share your address.'));
    fine.appendChild(document.createTextNode(' ')); fine.appendChild(privacyLink(T.accent));

    panel.appendChild(form);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    setTimeout(function () { (prior ? submit : name).focus(); }, 60);

    function shut() {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    }
    function onKey(e) { if (e.key === 'Escape') shut(); }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    close.addEventListener('click', shut);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) shut(); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = email.value.trim();
      if (!name.value.trim()) { err.textContent = 'First name, please'; err.style.display = 'block'; name.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { err.textContent = 'That email doesn\u2019t look right'; err.style.display = 'block'; email.focus(); return; }
      if (trial && !role.value) { err.textContent = 'Tell us what you do'; err.style.display = 'block'; role.focus(); return; }
      if (trial && !src.value) { err.textContent = 'Tell us how you found us'; err.style.display = 'block'; src.focus(); return; }
      err.style.display = 'none';
      submit.textContent = 'Sending\u2026'; submit.disabled = true; submit.style.opacity = '0.6';

      var rec = {
        date: new Date().toISOString(), email: v, first_name: name.value.trim(),
        role: role.value, source: src.value,
        plugin: notify ? plugin + ' (waitlist)' : pending ? plugin + ' (trial requested)' : trial ? plugin + ' (trial)' : plugin
      };
      saveLead(rec);
      if (notify || pending) addWaitlist(plugin);

      send(rec).then(function () {
        if (store) {
          var target = withCustomer(href, v, name.value.trim());
          panel.innerHTML = '';
          panel.appendChild(close);
          panel.appendChild(el('div', 'font-family:Montserrat,sans-serif;font-size:9px;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:' + T.accentDim + ';margin-bottom:14px', 'One moment'));
          panel.appendChild(el('h2', 'font-family:Montserrat,sans-serif;font-weight:300;font-size:26px;letter-spacing:8px;text-transform:uppercase;color:' + T.accentLt + ';margin:0 0 14px 0', plugin));
          panel.appendChild(el('p', 'font-family:Montserrat,sans-serif;font-weight:300;font-size:12px;line-height:1.8;color:' + C.dim + ';margin:0 0 26px 0', 'Taking you to the secure checkout, with your details already filled in. The installer arrives by email the moment it completes.'));
          var go = el('a', 'display:block;border:1px solid ' + C.green + ';color:' + C.greenLt + ';font-family:Montserrat,sans-serif;font-weight:700;font-size:10px;letter-spacing:4px;text-transform:uppercase;padding:16px;text-decoration:none', 'Continue to checkout');
          go.href = target; go.rel = 'noopener';
          panel.appendChild(go);
          setTimeout(function () { window.location.href = target; }, 900);
          return;
        }
        if (!notify && !pending) deliver(href);
        panel.innerHTML = '';
        panel.appendChild(close);
        panel.appendChild(el('div', 'font-family:Montserrat,sans-serif;font-size:9px;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:' + T.accentDim + ';opacity:' + (notify ? '0.7' : '1') + ';margin-bottom:14px', notify ? 'On the list' : pending ? 'First in line' : trial ? 'Trial Started' : 'Downloading'));
        panel.appendChild(el('h2', 'font-family:Montserrat,sans-serif;font-weight:300;font-size:26px;letter-spacing:8px;text-transform:uppercase;color:' + T.accentLt + ';margin:0 0 14px 0', plugin));
        panel.appendChild(el('p', 'font-family:Montserrat,sans-serif;font-weight:300;font-size:12px;line-height:1.8;color:' + C.dim + ';margin:0 0 26px 0',
          notify ? 'You\u2019ll hear from us the moment it ships. Check your inbox and confirm your email so the notice can reach you.'
                 : pending ? 'You are first in line for the trial. Confirm your email and the download link comes straight to you when the batch goes out.'
                 : trial && ACCOUNT_TRIAL[plugin] ? 'Your download has started. Install it, open ' + plugin + ' in your DAW and press Start trial. Sign in or create your free THETA account, and your 7 days begin.'
                 : trial ? 'Your download has started. It runs ' + TRIAL_DAYS + ' days from first launch, and a license later unlocks the same install. Confirm your email and we\u2019ll remind you before it lapses.'
                 : 'Your download has started. Check your inbox and confirm your email so we can send you release notes, the plug-in is yours either way.'));
        var again;
        if (pending) {
          again = el('a', 'display:block;border:1px solid ' + C.lineDim + ';color:' + C.cream + ';font-family:Montserrat,sans-serif;font-weight:700;font-size:10px;letter-spacing:4px;text-transform:uppercase;padding:16px;text-decoration:none', 'Read the ' + plugin.replace(' TRIAL', '') + ' page');
          again.href = '#';
          again.addEventListener('click', function (e) { e.preventDefault(); shut(); });
        } else if (notify) {
          again = el('a', 'display:block;border:1px solid ' + C.green + ';color:' + C.greenLt + ';font-family:Montserrat,sans-serif;font-weight:700;font-size:10px;letter-spacing:4px;text-transform:uppercase;padding:16px;text-decoration:none', 'Some of the lab is free today');
          again.href = 'free.html';
        } else {
          again = el('a', 'display:block;border:1px solid ' + C.green + ';color:' + C.greenLt + ';font-family:Montserrat,sans-serif;font-weight:700;font-size:10px;letter-spacing:4px;text-transform:uppercase;padding:16px;text-decoration:none', 'Download didn\u2019t start? Click here');
          again.href = href; again.setAttribute('download', '');
        }
        panel.appendChild(again);
      });
    });
  }

  // ---- wire up -------------------------------------------------
  function init() {
    if (window.__thGateInit) return;
    window.__thGateInit = true;
    if (!document.getElementById('th-gate-anim')) {
      var st = el('style'); st.id = 'th-gate-anim';
      st.textContent = '@keyframes thGateIn{from{opacity:0}to{opacity:1}}';
      document.head.appendChild(st);
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-gate],a[data-notify],a[data-trial],a[data-trial-pending]');
      if (!a) return;
      e.preventDefault();
      var n = a.hasAttribute('data-notify');
      var p = a.hasAttribute('data-trial-pending');
      var t = p || a.hasAttribute('data-trial');
      var key = n ? 'data-notify' : p ? 'data-trial-pending' : t ? 'data-trial' : 'data-gate';
      WANT_WIN = a.getAttribute('data-os') === 'win';
      if (t && !p && ACCOUNT_TRIAL[a.getAttribute(key)]) { accountTrial(a.getAttribute(key), a.getAttribute('href')); return; }
      if (!n && !t && ACCOUNT_FREE[a.getAttribute(key)] && !isStore(a.getAttribute('href'))) { accountTrial(a.getAttribute(key), a.getAttribute('href'), true); return; }
      openGate(a.getAttribute(key), a.getAttribute('href'), n, t, p);
    }, true);

    // a visitor who already signed up sees that reflected on the button
    function markWaitlisted() {
      var list = document.querySelectorAll('a[data-notify],a[data-trial-pending]');
      for (var i = 0; i < list.length; i++) {
        if (waitlisted(list[i].getAttribute(list[i].hasAttribute('data-notify') ? 'data-notify' : 'data-trial-pending'))) {
          list[i].textContent = 'YOU\u2019RE ON THE LIST';
          list[i].style.opacity = '0.55';
        }
      }
    }
    markWaitlisted();
    if (localUser()) navMark(localUser());
    else if (savedSession()) navMark({ name: storedName() });
    // pages that draw themselves after load replace the nav: paint it again
    if (window.MutationObserver) new MutationObserver(function () {
      if (navUser && document.querySelector('nav a[href$="account.html"]:not([data-th-on])')) paintNav();
    }).observe(document.documentElement, { childList: true, subtree: true });
    // Buy buttons (Steve 2026-12-28: sell direct through Moonbase):
    // a[data-buy="<moonbase product id>"] opens Moonbase checkout in place.
    // Without the widget, the href (?mb_intent=purchase...) does the same on reload.
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-buy]');
      if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      var id = a.getAttribute('data-buy');
      // Right after setup the catalogue is still loading and purchase() rejects
      // with 'not found': retry for a few seconds. (A successful purchase()
      // only settles when the checkout closes.)
      function go(M, n) { M.purchase({ product_id: id }).catch(function () { if (n < 12) setTimeout(function () { go(M, n + 1); }, 500); else location.href = a.href; }); }
      mb().then(function (M) { hookMb(M); go(M, 0); }).catch(function () { location.href = a.href; });
    }, true);
    // Signed in: ACCOUNT opens the account panel (plugins, account, KVR
    // serial) right on the page. Signed out: it goes to account.html.
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('nav a[href$="account.html"]');
      if (!a || !savedSession() || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      mb().then(function (M) { hookMb(M); M.view_products(); }).catch(function () { location.href = a.href; });
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
