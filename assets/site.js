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
     screen dissolves into halftone dots, smaller the closer they get to the middle. It stops
     at both ends before anything turns into specks: no tiny dots trailing into the page, no
     tiny gaps scattered into the photograph. When a
     photograph first comes into view its dots grow in, from the outer edge inward. Drawn on
     a canvas over the <img>, which stays for its alt text and as the no-script fallback. */
  const bleeds = document.querySelectorAll('.bleed');
  if (bleeds.length && 'IntersectionObserver' in window && window.CanvasRenderingContext2D) {
    const CELL = 10;      // CSS pixels between dot centres
    const FADE = 0.45;    // share of the photo, from its inner edge, that turns to dots (--ht-fade overrides)
    const MIN = 2;        // smallest dot, as a radius: past this the photo simply ends
    const MAX = CELL / 2; // dots that touch: past this the gaps are specks, so the photo is solid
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
        let row = 0, solid = false;
        for (let u = rowStep / 2; u < len + rowStep; u += rowStep, row++) {
          const p = u / len;                              // 0 at the inner edge, 1 at the outer edge
          const size = closed * 1.12 * smooth(p / fade);  // final size: none at the middle, full past the fade
          if (size < MIN) continue;
          const lp = Math.min(1, Math.max(0, (t * (1 + SPREAD) - (1 - p)) / SPREAD));
          let r = (size > MAX ? closed * 1.12 : size) * ease(lp);
          if (r < 0.35) continue;
          const at = side === 'left' ? w - u : side === 'right' ? u : side === 'bottom' ? h - u : u;
          if (r > MAX) {                                  // dots have merged: the photo is solid from here out
            const from = side === 'left' || side === 'bottom' ? 0 : at, to = side === 'left' || side === 'bottom' ? at : len;
            if (horiz) ctx.rect(from, 0, to - from, h);
            else ctx.rect(0, from, w, to - from);
            r = MAX; solid = true;                        // one last row of touching dots rounds off its edge
          }
          for (let v = (row % 2) * CELL / 2; v < across + CELL; v += CELL) {
            const x = horiz ? at : v, y = horiz ? v : at;
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, Math.PI * 2);
          }
          if (solid) break;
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
     fields, then sends the request to the team (see send below) */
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
      form.querySelectorAll('[required], [pattern]').forEach((f) => {
        const ok = f.checkValidity();
        const err = document.getElementById(f.id + '-err');
        f.setAttribute('aria-invalid', String(!ok));
        err.textContent = ok ? '' : (f.validity.valueMissing ? 'Please fill this in.' : f.type === 'tel' ? 'Please enter a valid phone number.' : 'Please enter a valid email address.');
        if (!ok && !first) first = f;
      });
      if (first) { first.focus(); return; }
      if (sending) return;
      const d = new FormData(form);
      const name = String(d.get('name')).trim();
      const interest = select ? select.options[select.selectedIndex].text : '';
      const message = [
        'Interested in: ' + interest,
        'Role: ' + (String(d.get('role') || '').trim() || '-'),
        'Timing: ' + d.get('when'),
        '',
        String(d.get('message') || '').trim() || '(No message)'
      ].join('\n');
      // a bot filled the hidden field: act as if it went, send nothing
      if (String(d.get('site') || '')) { done(name); return; }
      send({
        fullName: name,
        email: String(d.get('email')).trim(),
        phone: String(d.get('phone') || '').trim(),
        organization: String(d.get('org') || '').trim(),
        interest: INTEREST[select ? select.value : ''] || 'Something Else',
        message
      }, name, message);
    });

    /* Requests go to the same sender the old site uses: the
       send-contact-email function on its Supabase project, which emails the
       team. The key below is the project's public key, already shipped in
       the old site's own code; it can only call what the public may call. */
    const SENDER = 'https://tagnwpxqeebktlcjtpnc.supabase.co/functions/v1/send-contact-email';
    const PUBLIC_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRhZ253cHhxZWVia3RsY2p0cG5jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0MDE4NjYsImV4cCI6MjA4Mzk3Nzg2Nn0.xBp9lsJArnABbw9k9I4xhYTB2isOb3IJ13ijs6Y-BKc';
    // the old form's choices; anything else goes in the message
    const INTEREST = { keynote: 'Keynote Speaking', accelerator: 'Workshop', coaching: 'Coaching' };
    const button = form.querySelector('button[type="submit"]');
    const status = document.getElementById('f-status');
    let sending = false;

    async function send(payload, name, message) {
      sending = true;
      button.setAttribute('aria-busy', 'true');
      status.className = 'form-status';
      status.textContent = 'Sending…';
      const stop = new AbortController();
      const timer = setTimeout(() => stop.abort(), 20000);
      try {
        const res = await fetch(SENDER, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: PUBLIC_KEY, Authorization: 'Bearer ' + PUBLIC_KEY },
          body: JSON.stringify(payload),
          signal: stop.signal
        });
        if (!res.ok) throw new Error('status ' + res.status);
        done(name);
      } catch (err) {
        // the request did not go: say so, and offer email with it filled in
        const mail = 'mailto:info@leadingwithlove.com?subject=' +
          encodeURIComponent('Consultation request from ' + name) +
          '&body=' + encodeURIComponent('Organization: ' + (payload.organization || '-') + '\nPhone: ' + (payload.phone || '-') + '\n' + message);
        status.className = 'form-status is-error';
        status.innerHTML = 'Your message didn’t send. Please try again, or <a href="' + mail + '">email it to us instead</a>.';
        status.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      } finally {
        clearTimeout(timer);
        sending = false;
        button.removeAttribute('aria-busy');
      }
    }

    function done(name) {
      const first = name.split(/\s+/)[0];
      const box = document.createElement('div');
      box.className = 'form-done';
      box.tabIndex = -1;
      const h = document.createElement('h2');
      h.textContent = 'Thanks, ' + first + '.';
      const p = document.createElement('p');
      p.textContent = 'Your request is with the team. Someone will reply within 24 to 48 hours.';
      box.append(h, p);
      form.replaceChildren(box);
      form.setAttribute('aria-label', 'Request sent');
      box.focus();
    }
    form.querySelectorAll('[required], [pattern]').forEach((f) => f.addEventListener('input', () => {
      if (f.getAttribute('aria-invalid') === 'true' && f.checkValidity()) {
        f.setAttribute('aria-invalid', 'false');
        document.getElementById(f.id + '-err').textContent = '';
      }
    }));
  }
})();
