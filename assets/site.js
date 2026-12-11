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

  /* photographs that fill their half of the screen: the edge facing the middle of the
     screen dissolves into halftone dots, smaller the closer they get to the middle. When a
     photograph first comes into view its dots grow in, from the outer edge inward. Drawn on
     a canvas over the <img>, which stays for its alt text and as the no-script fallback. */
  const bleeds = document.querySelectorAll('.bleed');
  if (bleeds.length && 'IntersectionObserver' in window && window.CanvasRenderingContext2D) {
    const CELL = 10;      // CSS pixels between dot centres
    const FADE = 0.45;    // share of the photo, from its inner edge, that turns to dots (--ht-fade overrides)
    const SPREAD = 0.55;  // how far behind the outer edge the inner dots start growing
    const DUR = 1500;     // ms for the whole growth
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

    const setup = (fig) => {
      const img = fig.querySelector('img');
      if (!img) return;
      const cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      fig.appendChild(cv);
      const ctx = cv.getContext('2d');
      let w = 0, h = 0, dpr = 1, side = 'left', fade = FADE, t = reduce ? 1 : 0, ready = false, seen = false, raf = 0, t0 = 0;

      const measure = () => {
        const r = fig.getBoundingClientRect();
        w = r.width; h = r.height;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.max(1, Math.round(w * dpr));
        cv.height = Math.max(1, Math.round(h * dpr));
        const cs = getComputedStyle(fig);
        side = cs.getPropertyValue('--ht-side').trim() || 'left';
        fade = parseFloat(cs.getPropertyValue('--ht-fade')) || FADE;
      };

      const draw = () => {
        if (!ready || !w || !h) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, w, h);
        if (t <= 0) return;
        // the photograph, cropped like object-fit: cover at the image's object-position
        const iw = img.naturalWidth, ih = img.naturalHeight;
        const s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s;
        const pos = getComputedStyle(img).objectPosition.split(' ');
        const px = parseFloat(pos[0]) / 100, py = parseFloat(pos[1] || '50%') / 100;
        ctx.drawImage(img, (w - dw) * (isNaN(px) ? 0.5 : px), (h - dh) * (isNaN(py) ? 0.5 : py), dw, dh);
        // keep only what lies under the dots (and the solid part)
        ctx.globalCompositeOperation = 'destination-in';
        ctx.fillStyle = '#000';
        ctx.beginPath();
        const horiz = side === 'left' || side === 'right';
        const len = horiz ? w : h;             // along the fade, from the inner edge out
        const across = horiz ? h : w;
        const rowStep = CELL * 0.866;          // staggered rows: a triangle grid
        const closed = CELL * 0.6;             // radius at which neighbouring dots close up
        let row = 0;
        for (let u = rowStep / 2; u < len + rowStep; u += rowStep, row++) {
          const p = u / len;                              // 0 at the inner edge, 1 at the outer edge
          const shape = smooth(p / fade);                 // final size: none at the middle, full past the fade
          const lp = Math.min(1, Math.max(0, (t * (1 + SPREAD) - (1 - p)) / SPREAD));
          const r = closed * 1.12 * shape * ease(lp);
          if (r < 0.35) continue;
          const at = side === 'left' ? w - u : side === 'right' ? u : side === 'bottom' ? h - u : u;
          if (r >= closed) {                              // dots have merged: fill the whole row
            if (horiz) ctx.rect(at - rowStep / 2 - 0.5, 0, rowStep + 1, h);
            else ctx.rect(0, at - rowStep / 2 - 0.5, w, rowStep + 1);
            continue;
          }
          for (let v = (row % 2) * CELL / 2; v < across + CELL; v += CELL) {
            const x = horiz ? at : v, y = horiz ? v : at;
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, Math.PI * 2);
          }
        }
        ctx.fill();
      };

      const play = () => {
        if (!ready || !seen || t >= 1) return;
        const step = (now) => {
          if (!t0) t0 = now - t * DUR;
          t = Math.min(1, (now - t0) / DUR);
          draw();
          raf = t < 1 ? requestAnimationFrame(step) : 0;
        };
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(step);
      };

      const start = () => {
        ready = true;
        measure();
        fig.classList.add('ht-on');
        draw();
        play();
      };
      if (img.complete && img.naturalWidth) start();
      else img.addEventListener('load', start, { once: true });

      new IntersectionObserver((entries, io) => {
        if (entries.some((e) => e.isIntersecting)) { seen = true; play(); io.disconnect(); }
      }, { threshold: 0.2 }).observe(fig);

      if ('ResizeObserver' in window) new ResizeObserver(() => { if (ready) { measure(); draw(); } }).observe(fig);
    };
    bleeds.forEach(setup);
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
