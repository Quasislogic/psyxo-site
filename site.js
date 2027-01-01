// Psyanctuary public site: Home / Psyanctuary / Privacy / Terms as tabs on one page (#privacy, #terms).
// The privacy notice and terms are read from privacy.html and terms.html in this site (copies of the
// game server's /privacy.html and /terms.html, which the Twitch panel links to: keep them in step).
(() => {
  const routes = ['overview', 'psyanctuary', 'leaderboard', 'privacy', 'terms'];
  const loaded = {};
  let title = document.title;

  async function loadDoc(section) {
    const box = section.querySelector('.doc');
    try {
      const res = await fetch(section.dataset.src, { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      const page = new DOMParser().parseFromString(await res.text(), 'text/html');
      const main = page.querySelector('main') || page.body;
      main.querySelectorAll('script, style, link').forEach(n => n.remove());
      box.replaceChildren(...[...main.childNodes].map(n => document.importNode(n, true)));
      box.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
    } catch {
      box.innerHTML = '';
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = section.dataset.src; a.textContent = 'Open it on its own page';
      p.append('This page could not be loaded just now. ', a, '.');
      box.append(p);
      loaded[section.id] = false;
    }
  }

  function show(name, scroll) {
    if (!routes.includes(name)) name = 'overview';
    for (const r of routes) {
      const sec = document.getElementById('route-' + r);
      sec.hidden = r !== name;
      if (r === name) {
        title = sec.dataset.title; drawTitle();
        if (sec.dataset.src && !loaded[sec.id]) { loaded[sec.id] = true; loadDoc(sec); }
      }
    }
    document.querySelectorAll('.tabs a, .foot-links a[data-route]').forEach(a => {
      if (a.dataset.route === (name === 'leaderboard' ? 'psyanctuary' : name)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (name === 'leaderboard') boards();
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ---------- what the game's server knows about her Twitch channel ----------
  // It asks Twitch and this page asks the server: when the page opens, then /live once a minute and /channel every ten minutes
  // while somebody is looking. In a tab in the background only /live, every three minutes: its title says when she goes live.
  // No cookies, nothing sent along, nothing kept, and the browser never contacts Twitch itself.
  const API = 'https://psyanctuary.psyxo.co.uk/api/', MIN = 60000;
  const all = sel => document.querySelectorAll(sel);
  let stream = null, plan = [], lit = false, timer = 0, busy = false, liveAsked = 0, liveHeard = 0, planAsked = 0, planHeard = 0;

  async function ask(what) {
    const res = await fetch(API + what, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout?.(10000) });
    if (!res.ok) throw new Error(res.status);
    return res.json();
  }

  // Times in words, always in the visitor's own time: "Tonight, 7pm", "Tomorrow, midday", "Wednesday, 2:30pm", "Fri 8 Jan, 7pm".
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function clock(d) {
    const h = d.getHours(), m = d.getMinutes();
    if (!m && h % 12 === 0) return h ? 'midday' : 'midnight';
    return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm');
  }
  function day(d, now) {
    const date = x => new Date(x.getFullYear(), x.getMonth(), x.getDate());
    const days = Math.round((date(d) - date(now)) / 864e5), night = d.getHours() < 5;
    if (days === 0) return night || d.getHours() >= 18 ? 'Tonight' : 'Today';
    if (days === 1) return night && now.getHours() >= 5 ? 'Tonight' : 'Tomorrow';   // 1am belongs to the evening before
    return days < 7 ? DAYS[d.getDay()] : `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  }
  /** Is it another time where this visitor is than in the UK? Then the button says whose time it shows. */
  function abroad(d) {
    const there = timeZone => new Intl.DateTimeFormat('en-GB', { timeZone, dateStyle: 'short', timeStyle: 'short' }).format(d);
    try { return there('Europe/London') !== there(undefined); } catch { return true; }
  }

  function drawPlan() {
    const now = new Date(), next = plan.filter(s => now - s.at < 45 * MIN), first = next[0];
    const late = first && first.at <= now, soon = first && (late ? 'Any minute now' : `${day(first.at, now)}, ${clock(first.at)}`);
    all('[data-next]').forEach(n => {
      const small = n.querySelector('small'), big = n.querySelector('b');
      n.dataset.usual ??= small.textContent + '|' + big.textContent;
      const [line, words] = first ? ['Next stream' + (first.game ? ' · ' + first.game : '') + (!late && abroad(first.at) ? ' · your time' : ''), soon] : n.dataset.usual.split('|');
      if (big.textContent === words && small.textContent === line) return;
      small.textContent = line; big.textContent = words;
      n.classList.remove('new'); void n.offsetWidth; n.classList.add('new');
    });
    all('[data-plan]').forEach(n => {
      n.dataset.usual ??= n.textContent;
      n.textContent = next.map(s => (s.at <= now ? 'Any minute now' : `${day(s.at, now)} ${clock(s.at)}`)).join(' · ') || n.dataset.usual;
    });
    if (first) all('[data-calendar]').forEach(n => { n.hidden = false; });      // once shown it stays: somebody may have it open
  }

  /** "🔴 LIVE · World of Warcraft · Psy_XO · ..." while she is live: the front of a title is all that shows on a narrow tab. */
  function drawTitle() { document.title = (stream ? '🔴 LIVE · ' + (stream.game ? stream.game + ' · ' : '') : '') + title; }

  function drawLive() {
    const on = Boolean(stream);
    drawTitle();
    all('[data-live]').forEach(n => { n.hidden = !on; });
    all('[data-offline]').forEach(n => { n.hidden = on; });
    document.documentElement.classList.toggle('is-live', on);
    all('[data-live-game]').forEach(n => { n.textContent = (on && stream.game) || 'on Twitch'; });
    if (on !== lit) all('[data-live-say]').forEach(n => { n.textContent = on ? 'Psy_XO is live on Twitch now.' : ''; });
    lit = on;
  }

  // A clip is a picture that opens on Twitch. Its title was written by a viewer: it is only ever put in as text.
  function drawClips(list) {
    const box = document.querySelector('[data-clips]'), grid = box?.querySelector('.clips');
    if (!box) return;
    const clips = (Array.isArray(list) ? list : []).filter(c => /^[\w-]{1,120}$/.test(c?.id) && typeof c.title === 'string' && c.title.trim()).slice(0, 3);
    const ids = clips.map(c => c.id).join(' ');
    if (grid.dataset.ids === ids) return;
    grid.dataset.ids = ids;
    grid.replaceChildren(...clips.map(c => {
      const a = document.createElement('a'), pic = document.createElement('span'), img = document.createElement('img'), title = document.createElement('b'), game = document.createElement('small');
      a.className = 'clip'; a.href = 'https://clips.twitch.tv/' + c.id; a.target = '_blank'; a.rel = 'noopener';
      Object.assign(img, { loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer', width: 480, height: 272, alt: '', src: `${API}channel/clip/${c.id}` });
      img.addEventListener('error', () => { a.remove(); box.hidden = !grid.children.length; });
      pic.className = 'clip-pic'; pic.innerHTML = '<span class="clip-play"><svg class="ico" aria-hidden="true"><use href="#i-play"/></svg></span>'; pic.prepend(img);
      title.textContent = c.title; game.textContent = typeof c.game === 'string' ? c.game : '';
      a.append(pic, title, ...(game.textContent ? [game] : []));
      return a;
    }));
    box.hidden = !clips.length;
  }

  // "128 Psyonics online now": Discord's own rounded number. Without one, or with nobody there, nothing is shown.
  function drawOnline(discord) {
    const n = discord?.online, known = Number.isSafeInteger(n) && n > 0;
    all('[data-online]').forEach(box => {
      box.hidden = !known;
      if (known) box.querySelector('b').textContent = `${n.toLocaleString('en-GB')} ${n === 1 ? 'Psyonic' : 'Psyonics'}`;
    });
    all('[data-online-short]').forEach(small => {      // the Discord tile in "Find Psy": "67 online" in place of "Psyonics"
      small.dataset.usual ??= small.textContent;
      small.textContent = known ? `${n.toLocaleString('en-GB')} online` : small.dataset.usual;
      small.classList.toggle('is-online', known);
    });
  }

  // The leaderboard: asked for only when somebody opens it, and again after a minute. Names come from Twitch and are only ever put in as text.
  // The server can send more lists with words of their own (`more`); without them nothing is there.
  let boardsAsked = 0, boardsDrawn = false;
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  const figure = n => n.toLocaleString('en-GB', n >= 1e5 ? { notation: 'compact', maximumFractionDigits: 1 } : {});
  const rowsOf = list => (Array.isArray(list) ? list : []).filter(r => (typeof r?.name === 'string' || r?.name === null) && Number.isFinite(r.value)).slice(0, 10);
  function rowOf(r, unit, extra, cls = '') {
    const li = el('li', r.rank <= 3 ? 'medal m' + r.rank : '', ''), who = el('span', 'who', ''), val = el('span', 'val', figure(r.value));
    who.append(el('b', r.name === null ? 'shy' : '', r.name ?? 'A shy Psyonic'));      // null: they have hidden their name
    if (extra) who.append(el('small', cls, extra));
    val.append(el('span', 'sr-only', ' ' + unit)); li.append(el('i', 'rank', r.rank), who, val);
    return li;
  }
  function drawMore(more) {
    const box = document.querySelector('[data-more]'), lists = (Array.isArray(more?.boards) ? more.boards : []).filter(b => rowsOf(b?.rows).length);
    const open = box.querySelector('select')?.value;      // what somebody has chosen stays chosen
    box.hidden = !lists.length; if (!lists.length) return box.replaceChildren();
    const grid = el('div', 'boards', '');
    grid.append(...lists.map((b, i) => {
      const card = el('section', 'board', ''), title = el('h2', '', b.title ?? ''), list = el('ol', '', ''), units = Array.isArray(b.unit) ? b.unit : ['', ''], parts = (Array.isArray(b.parts) ? b.parts : []).filter(q => rowsOf(q?.rows).length);
      const draw = rows => list.replaceChildren(...rowsOf(rows).map(r => rowOf(r, units[r.value === 1 ? 0 : 1], r.note)));
      title.id = 'board-more-' + i; card.setAttribute('aria-labelledby', title.id); card.append(title, el('p', '', b.text ?? '')); draw(b.rows);
      if (parts.length) {
        const pick = el('select', 'board-pick', ''); pick.setAttribute('aria-label', b.title ?? ''); pick.append(new Option(b.name ?? '', ''), ...parts.map(q => new Option(q.name, q.name)));
        const show = () => draw((parts.find(q => q.name === pick.value) ?? b).rows);
        if (parts.some(q => q.name === open)) { pick.value = open; show(); }
        pick.addEventListener('change', show); card.append(pick);
      }
      card.append(list); return card;
    }));
    const head = el('div', 'boards-head', ''); head.append(el('h2', '', more.title ?? ''), el('p', '', more.text ?? '')); box.replaceChildren(head, grid);
  }
  async function boards() {
    if (Date.now() - boardsAsked < MIN) return;
    boardsAsked = Date.now();
    const note = document.querySelector('[data-boards-note]'), box = document.querySelector('[data-boards]');
    try {
      const v = await ask('leaderboard'), UNIT = { found: n => n === 1 ? 'butterfly' : 'butterflies', rarity: () => 'points', streak: n => n === 1 ? 'stream' : 'streams' };
      let any = false;
      box.querySelectorAll('[data-board]').forEach(list => {
        const key = list.dataset.board, rows = rowsOf(v[key]);
        any ||= rows.length > 0; list.closest('.board').hidden = !rows.length;
        list.replaceChildren(...rows.map(r => rowOf(r, UNIT[key](r.value), r.title || (r.best && `Rarest find: ${r.best}`), r.best ? 'best ' + String(r.best).toLowerCase().replace(/[^a-z]/g, '') : '')));
      });
      drawMore(v.more);
      boardsDrawn = any; box.hidden = !any; note.hidden = any;
      if (!any) note.textContent = 'Nobody is on the list yet. The first garden could be yours.';
    } catch {
      boardsAsked = 0; if (boardsDrawn) return;      // what is there stays
      note.hidden = false; note.textContent = 'The leaderboard is resting just now. Please try again in a little while.';
    }
  }

  async function look() {
    if (busy) return;
    clearTimeout(timer); busy = true;
    const jobs = [];
    if (Date.now() - liveAsked > 20000) {
      liveAsked = Date.now();
      jobs.push(ask('live').then(a => { stream = a.live === true ? { game: typeof a.game === 'string' ? a.game : '' } : null; liveHeard = Date.now(); }).catch(() => {
        if (Date.now() - liveHeard > 5 * MIN) stream = null;      // no answer for five minutes: rather no button than a wrong one
      }).then(drawLive));
    }
    if (!document.hidden && Date.now() - planAsked > 10 * MIN) {
      planAsked = Date.now();
      jobs.push(ask('channel').then(a => {
        plan = (Array.isArray(a.next) ? a.next : []).map(s => ({ at: new Date(s?.at), game: typeof s?.game === 'string' ? s.game : '' })).filter(s => !Number.isNaN(+s.at)).sort((x, y) => x.at - y.at).slice(0, 3);
        planHeard = Date.now();
        drawClips(a.clips); drawOnline(a.discord);
      }).catch(() => {
        const silent = Date.now() - planHeard;
        if (silent > 30 * MIN) drawOnline(null);
        if (silent > 3 * 60 * MIN) plan = [];
      }));
    }
    await Promise.allSettled(jobs);
    busy = false; timer = setTimeout(look, document.hidden ? 3 * MIN : MIN);
    drawPlan();
  }

  // Nothing here can be highlighted, so an address gets a button that copies it.
  function copyButtons() {
    all('[data-copy]').forEach(b => {
      const word = b.querySelector('[data-word]'), usual = word.textContent; let back = 0;
      b.addEventListener('click', async () => {
        const text = b.dataset.copy; let ok = true;
        try { await navigator.clipboard.writeText(text); } catch {
          const field = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
          field.style.cssText = 'position:fixed;top:0;opacity:0;user-select:text;-webkit-user-select:text';
          document.body.append(field); field.select();
          try { ok = document.execCommand('copy'); } catch { ok = false; }
          field.remove(); b.focus();
        }
        word.textContent = ok ? 'Copied' : text; b.classList.toggle('copied', ok);
        clearTimeout(back); back = setTimeout(() => { word.textContent = usual; b.classList.remove('copied'); }, 2500);
      });
    });
  }

  const tabbed = () => Boolean(document.getElementById('route-overview'));      // the business page has no tabs of its own
  const current = () => (location.hash || '#overview').slice(1);
  window.addEventListener('hashchange', () => { if (tabbed()) show(current(), true); });
  document.addEventListener('DOMContentLoaded', () => {
    const y = document.getElementById('year'); if (y) y.textContent = String(new Date().getFullYear());
    copyButtons();
    if (!tabbed()) return;
    show(current(), false);
    if (new URLSearchParams(location.search).get('preview') === 'live') {      // psyxo.co.uk/?preview=live shows the Live button any time
      stream = { game: 'League of Legends' }; drawLive(); liveAsked = Infinity;
    }
    look();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
  });
})();
