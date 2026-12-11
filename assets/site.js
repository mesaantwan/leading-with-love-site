/* Leading with Love: shared behaviour */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header edge once the page moves */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScrollHeader = () => header.classList.toggle('is-scrolled', scrollY > 8);
    onScrollHeader();
    addEventListener('scroll', onScrollHeader, { passive: true });
  }

  /* phone menu */
  const btn = document.querySelector('.menu-btn');
  const panel = document.getElementById('menu');
  if (btn && panel) {
    const setMenu = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      panel.hidden = !open;
      document.body.classList.toggle('menu-open', open);
    };
    btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); }
    });
    matchMedia('(min-width: 1001px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  /* the impact bars draw once, when the figures come into view */
  const stats = document.querySelector('.stats');
  if (stats) {
    if (reduce || !('IntersectionObserver' in window)) stats.classList.add('is-in');
    else {
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { stats.classList.add('is-in'); io.disconnect(); }
      }, { threshold: 0.35 });
      io.observe(stats);
    }
  }

  /* contact form: picks the program from the link that led here, checks the
     fields, then hands the message to the visitor's own email app */
  const form = document.getElementById('contact-form');
  if (form) {
    const want = new URLSearchParams(location.search).get('interest');
    const select = form.querySelector('#f-interest');
    if (want && select) {
      const opt = [...select.options].find((o) => o.value === want);
      if (opt) select.value = want;
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      form.querySelectorAll('[required]').forEach((f) => {
        const ok = f.checkValidity();
        const err = document.getElementById(f.id + '-err');
        f.setAttribute('aria-invalid', String(!ok));
        err.textContent = ok ? '' : (f.validity.valueMissing ? 'Please fill this in.' : 'Please enter a valid email address.');
        if (!ok && !first) first = f;
      });
      if (first) { first.focus(); return; }
      const d = new FormData(form);
      const interest = select ? select.options[select.selectedIndex].text : '';
      const body = [
        'Name: ' + d.get('name'),
        'Email: ' + d.get('email'),
        'Organization: ' + (d.get('org') || '-'),
        'Role: ' + (d.get('role') || '-'),
        'Interested in: ' + interest,
        'Timing: ' + d.get('when'),
        '',
        d.get('message') || ''
      ].join('\n');
      location.href = 'mailto:info@leadingwithlove.com?subject=' +
        encodeURIComponent('Consultation request from ' + d.get('name')) +
        '&body=' + encodeURIComponent(body);
    });
    form.querySelectorAll('[required]').forEach((f) => f.addEventListener('input', () => {
      if (f.getAttribute('aria-invalid') === 'true' && f.checkValidity()) {
        f.setAttribute('aria-invalid', 'false');
        document.getElementById(f.id + '-err').textContent = '';
      }
    }));
  }
})();
