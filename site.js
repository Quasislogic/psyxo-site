// Psyanctuary public site: Home / Psyanctuary / Privacy / Terms as tabs on one page (#privacy, #terms).
// The privacy notice and terms are read from privacy.html and terms.html in this site (copies of the
// game server's /privacy.html and /terms.html, which the Twitch panel links to: keep them in step).
(() => {
  const routes = ['overview', 'psyanctuary', 'privacy', 'terms'];
  const loaded = {};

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
        document.title = sec.dataset.title;
        if (sec.dataset.src && !loaded[sec.id]) { loaded[sec.id] = true; loadDoc(sec); }
      }
    }
    document.querySelectorAll('.tabs a, .foot-links a[data-route]').forEach(a => {
      if (a.dataset.route === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const current = () => (location.hash || '#overview').slice(1);
  window.addEventListener('hashchange', () => show(current(), true));
  document.addEventListener('DOMContentLoaded', () => {
    const y = document.getElementById('year'); if (y) y.textContent = String(new Date().getFullYear());
    show(current(), false);
  });
})();
