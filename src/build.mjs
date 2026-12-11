// Builds the Leading with Love website into plain HTML pages.
//
//   node src/build.mjs
//
// Every page shares one header, phone menu, footer and closing call to action,
// written once below. Each page's own content lives in src/pages/<name>.html,
// starting with a <!--meta {...} --> line; Healthcare and Who we serve are filled
// from the data in src/industries.mjs. The output is one .html file per page at
// the top of this folder, which opens straight from disk or from GitHub Pages.
// Old addresses from the previous site get small pages that forward to the new ones.

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { industries, renderHealthcare, renderSectors } from './industries.mjs';

const src = dirname(fileURLToPath(import.meta.url));
const out = join(src, '..');
const SITE = 'https://leadingwithlove.com';
const EMAIL = 'info@leadingwithlove.com';

export const arrow = '<svg class="i-arrow" aria-hidden="true"><use href="#arrow"/></svg>';
export const out_ = '<svg class="i-out" aria-hidden="true"><use href="#out"/></svg>';

const nav = [
  { key: 'programs', href: 'programs.html', t: 'Programs' },
  { key: 'healthcare', href: 'healthcare.html', t: 'Healthcare' },
  { key: 'sectors', href: 'who-we-serve.html', t: 'Who we serve' },
  { key: 'about', href: 'about.html', t: 'About' },
  { key: 'books', href: 'books.html', t: 'Books' },
];

const MARK_HEART = 'M365.80856,31.66268c-1.85615,-3.2326 -3.45856,-7.39961 -3.45856,-11.46268c0,-2.80441 0.97559,-5.52293 2.4081,-7.43996c1.44096,-1.92834 3.66314,-3.50204 5.89727,-4.28398c2.22835,-0.77992 4.97965,-0.95713 7.41223,-0.37694c2.41122,0.57509 3.92435,1.48056 5.6848,2.94562c1.76125,-1.45592 3.26879,-2.37053 5.68001,-2.94562c2.43258,-0.58018 5.18388,-0.40298 7.41223,0.37694c2.23413,0.78195 4.45631,2.35564 5.89727,4.28398c1.43251,1.91703 2.4081,4.63555 2.4081,7.43996c0,3.15387 -0.97041,6.45923 -2.20571,9.12839c-0.40275,0.87022 -0.95994,1.81935 -1.52934,2.70504l-1.76495,2.36658l-0.77349,1.03716c-0.39538,-0.15779 -1.77537,-1.01159 -2.52944,-1.4569l0.05868,-0.95789c0.45534,-0.56888 1.08215,-1.37316 1.45872,-1.94569c0.65008,-0.98839 1.25403,-2.05309 1.81274,-3.26031c1.1242,-2.4291 1.87279,-4.97024 1.87279,-7.61636c0,-2.19559 -0.57441,-3.78957 -1.6919,-5.28504c-1.10904,-1.48416 -2.43686,-2.42296 -4.20273,-3.04102c-1.77165,-0.62008 -3.47035,-0.73037 -5.38777,-0.27306c-1.83523,0.43771 -3.43879,1.25299 -4.94153,2.84335c-0.49293,-0.17436 -1.02342,-0.26924 -1.57607,-0.26924c-0.55265,0 -1.08314,0.09488 -1.57607,0.26924c-1.50274,-1.59036 -3.1063,-2.40564 -4.94153,-2.84335c-1.91742,-0.45732 -3.61612,-0.34702 -5.38777,0.27306c-1.76587,0.61805 -3.09369,1.55686 -4.20273,3.04102c-1.11749,1.49547 -1.6919,3.08945 -1.6919,5.28504c0,5.07094 2.77083,10.08773 5.14629,12.85564l0.04529,0.73933l-2.22694,2.03257l-1.06463,-1.42754z';
const MARK_ANCHOR = 'M379.025,18.9c0,-2.60955 2.11545,-4.725 4.725,-4.725c2.60955,0 4.725,2.11545 4.725,4.725c0,2.04794 -1.30289,3.79157 -3.125,4.44722v0.45278h5.9v3h-5.9v15.75504l6.3,-4.90204l-1.7,-1.453l6.5,-3.9l-0.4,6.53l-12.3,9.57l-12.3,-9.57l-0.4,-6.53l6.5,3.9l-1.7,1.453l6.3,4.90204v-15.75504h-5.9v-3h5.9v-0.45278c-1.82211,-0.65565 -3.125,-2.39928 -3.125,-4.44722zM383.75,17.025c-1.03553,0 -1.875,0.83947 -1.875,1.875c0,1.03553 0.83947,1.875 1.875,1.875c1.03553,0 1.875,-0.83947 1.875,-1.875c0,-1.03553 -0.83947,-1.875 -1.875,-1.875z';
const VIEWBOX = '360.638 4.966 46.224 46.224';
const favicon = 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}"><path fill="#960A1E" d="${MARK_HEART}"/><path fill="#032D88" d="${MARK_ANCHOR}"/></svg>`);

const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <symbol id="mark" viewBox="${VIEWBOX}"><path fill="#960A1E" d="${MARK_HEART}"/><path fill="#032D88" d="${MARK_ANCHOR}"/></symbol>
  <symbol id="mark-light" viewBox="${VIEWBOX}"><path fill="#F2909C" d="${MARK_HEART}"/><path fill="#F3EEE4" d="${MARK_ANCHOR}"/></symbol>
  <symbol id="arrow" viewBox="0 0 16 16"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="out" viewBox="0 0 16 16"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const here = (file, href) => (file === href ? ' aria-current="page"' : '');

function header(meta) {
  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="index.html" aria-label="Leading with Love, home">
      <svg aria-hidden="true"><use href="#mark"/></svg>
      <span class="brand-name">Leading <i>with</i> Love</span>
    </a>
    <nav aria-label="Main">
      <ul class="nav-links">
        ${nav.map((n) => `<li><a class="u" href="${n.href}"${here(meta.file, n.href)}>${n.t}</a></li>`).join('\n        ')}
      </ul>
    </nav>
    <a class="btn btn-primary header-cta" href="contact.html">Request a consultation</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu">
      <svg class="bars" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 6h14M2 12h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      <svg class="x" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </div>
</header>
<!-- outside the header: its backdrop blur would otherwise trap this fixed panel inside the bar -->
<nav class="menu-panel" id="menu" aria-label="Menu" hidden>
  <a href="index.html"${here(meta.file, 'index.html')}>Home</a>
  ${nav.map((n) => `<a href="${n.href}"${here(meta.file, n.href)}>${n.t}</a>`).join('\n  ')}
  <a href="contact.html"${here(meta.file, 'contact.html')}>Contact</a>
  <a class="btn btn-primary" href="contact.html">Request a consultation</a>
</nav>`;
}

function cta(meta) {
  if (meta.cta === false) return '';
  const c = {
    h: 'Ready when you are.',
    p: 'No pressure and no pitch. Tell us about your leaders and what you want to change, and we’ll suggest where to start.',
    label: 'Request a consultation',
    ...(meta.cta || {}),
  };
  const href = c.interest ? `contact.html?interest=${c.interest}` : 'contact.html';
  return `
  <section class="cta" aria-labelledby="cta-h">
    <div class="wrap">
      <div class="cta-card dark">
        <svg class="sig-mark" aria-hidden="true"><use href="#mark-light"/></svg>
        <div>
          <h2 id="cta-h">${c.h}</h2>
          <p>${c.p}</p>
        </div>
        <div class="actions">
          <a class="btn btn-primary" href="${href}">${c.label} ${arrow}</a>
          <a class="btn btn-ghost" href="mailto:${EMAIL}">Email the team</a>
        </div>
      </div>
    </div>
  </section>`;
}

function footer() {
  const sectorLinks = industries.map((i) => ({ href: i.slug === 'healthcare' ? 'healthcare.html' : `who-we-serve.html#${i.slug}`, t: i.short || i.name }));
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="brand" href="index.html" aria-label="Leading with Love, home">
          <svg aria-hidden="true"><use href="#mark-light"/></svg>
          <span class="brand-name">Leading <i>with</i> Love<sup>®</sup></span>
        </a>
        <p>Redefining leadership worldwide. Anchored in science, trust and heart.</p>
      </div>
      <div class="footer-col">
        <h2>Programs</h2>
        <ul>
          <li><a class="u" href="programs.html#keynotes">Keynotes</a></li>
          <li><a class="u" href="programs.html#accelerator">Accelerator</a></li>
          <li><a class="u" href="programs.html#academy">Academy</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h2>Who we serve</h2>
        <ul>
          ${sectorLinks.map((s) => `<li><a class="u" href="${s.href}">${s.t}</a></li>`).join('\n          ')}
        </ul>
      </div>
      <div class="footer-col">
        <h2>Company</h2>
        <ul>
          <li><a class="u" href="about.html">About</a></li>
          <li><a class="u" href="about.html#team">Team</a></li>
          <li><a class="u" href="books.html">Books</a></li>
          <li><a class="u" href="contact.html">Contact</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h2>Connect</h2>
        <ul>
          <li><a class="u" href="mailto:${EMAIL}">Email</a></li>
          <li><a class="u" href="https://www.linkedin.com/company/navybobleadingwithlove/" target="_blank" rel="noopener">LinkedIn</a></li>
          <li><a class="u" href="https://www.instagram.com/leadingwithlove.navybob/" target="_blank" rel="noopener">Instagram</a></li>
          <li><a class="u" href="https://www.facebook.com/profile.php?id=61580470887520" target="_blank" rel="noopener">Facebook</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2026 Leading with Love®. All rights reserved.</p>
      <nav aria-label="Legal">
        <a class="u" href="terms-of-use.html">Terms of use</a>
        <a class="u" href="privacy-policy.html">Privacy policy</a>
      </nav>
    </div>
  </div>
</footer>`;
}

function page(meta, main) {
  const path = meta.file === 'index.html' ? '' : meta.file.replace(/\.html$/, '');
  return `<!doctype html>
<html lang="en" data-type="service">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="page-type" content="service">
<meta name="site-kind" content="other">
<meta name="theme-color" content="#F2EDE3">
<link rel="canonical" href="${SITE}/${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Leading with Love">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${SITE}/${path}">
<meta property="og:image" content="${SITE}/assets/img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="${favicon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
<script src="assets/site.js" defer></script>
</head>
<body>
<!-- Generated by src/build.mjs from ${meta.source}. Edit that file, then run: node src/build.mjs -->
${sprite}
<a class="skip" href="#main">Skip to content</a>
${header(meta)}
<main id="main">
${main.trim()}
${cta(meta)}
</main>
${footer()}
</body>
</html>
`;
}

// a leader and a team member joined by the three strands LMX research measures
const diagram = `<div class="diagram">
          <svg viewBox="28 62 504 276" role="img" aria-labelledby="dg-t">
            <title id="dg-t">A leader and a team member, joined by three strands: trust, respect and mutual obligation.</title>
            <g fill="none" stroke="#960A1E" stroke-width="2" stroke-linecap="round">
              <path d="M178 168 C 245 72, 315 72, 382 168"/>
              <path d="M192 200 L 368 200"/>
              <path d="M178 232 C 245 328, 315 328, 382 232"/>
            </g>
            <g fill="#960A1E">
              <circle cx="178" cy="168" r="4"/><circle cx="382" cy="168" r="4"/>
              <circle cx="192" cy="200" r="4"/><circle cx="368" cy="200" r="4"/>
              <circle cx="178" cy="232" r="4"/><circle cx="382" cy="232" r="4"/>
            </g>
            <g font-family="Instrument Sans, system-ui, sans-serif" font-size="15" font-weight="600" text-anchor="middle">
              <rect x="243" y="83" width="74" height="32" rx="16" fill="#FBF9F5" stroke="rgba(14,26,51,.24)"/>
              <text x="280" y="104" fill="#0E1A33">Trust</text>
              <rect x="234" y="184" width="92" height="32" rx="16" fill="#FBF9F5" stroke="rgba(14,26,51,.24)"/>
              <text x="280" y="205" fill="#0E1A33">Respect</text>
              <rect x="200" y="281" width="160" height="32" rx="16" fill="#FBF9F5" stroke="rgba(14,26,51,.24)"/>
              <text x="280" y="302" fill="#0E1A33">Mutual obligation</text>
            </g>
            <circle cx="112" cy="200" r="76" fill="#0A1A3F"/>
            <circle cx="448" cy="200" r="76" fill="#E8E1D2" stroke="#032D88" stroke-width="1.5"/>
            <g font-family="Instrument Serif, Georgia, serif" font-size="26" text-anchor="middle">
              <text x="112" y="208" fill="#F3EEE4">Leader</text>
              <text x="448" y="196" fill="#0E1A33">Team</text>
              <text x="448" y="222" fill="#0E1A33">member</text>
            </g>
          </svg>
        </div>`;

const BOB = 'Dr. Robert “Navy Bob” Roncska';
const portraitHero = `<figure class="portrait reveal rise" style="--d:2">
          <img src="assets/img/bob-portrait.jpg" width="880" height="880" alt="${BOB}, founder of Leading with Love" fetchpriority="high">
          <figcaption class="name-tag">
            <strong>${BOB}</strong>
            <span>Founder &amp; CEO · Captain, U.S. Navy (Ret.)</span>
          </figcaption>
        </figure>`;

const helpers = { arrow, out: out_, diagram };

const fill = (body) => body
  .replace(/\{\{diagram\}\}/g, diagram)
  .replace(/\{\{portrait-hero\}\}/g, portraitHero)
  .replace(/\{\{arrow\}\}/g, arrow)
  .replace(/\{\{out\}\}/g, out_)
  .replace(/\{\{email\}\}/g, EMAIL)
  .replace(/\{\{sector-rows\}\}/g, () => industries.map((i) => {
    const href = i.slug === 'healthcare' ? 'healthcare.html' : `who-we-serve.html#${i.slug}`;
    const tag = i.slug === 'healthcare' ? '<small>Focus</small>' : '';
    return `
        <li><a class="row" href="${href}"><span class="row-name">${i.short || i.name}${tag}</span><span class="row-desc">${i.line}</span><span class="row-go" aria-hidden="true">${arrow}</span></a></li>`;
  }).join(''));

let count = 0;
const write = (file, html) => { writeFileSync(join(out, file), html); count++; };

for (const name of readdirSync(join(src, 'pages')).filter((f) => f.endsWith('.html'))) {
  const raw = readFileSync(join(src, 'pages', name), 'utf8');
  const m = raw.match(/^<!--meta\s+([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`${name}: missing <!--meta {...} --> line`);
  const meta = { file: name, source: `src/pages/${name}`, ...JSON.parse(m[1]) };
  write(name, page(meta, fill(raw.slice(m[0].length))));
}

const hc = industries.find((i) => i.slug === 'healthcare');
write('healthcare.html', page({
  file: 'healthcare.html', source: 'src/industries.mjs', section: 'healthcare',
  title: 'Healthcare leadership development | Leading with Love',
  description: hc.lede,
  cta: { h: hc.ctaH, interest: 'unsure' },
}, fill(renderHealthcare(hc, helpers))));

write('who-we-serve.html', page({
  file: 'who-we-serve.html', source: 'src/industries.mjs', section: 'sectors',
  title: 'Who we serve | Leading with Love',
  description: 'Leadership development for public safety, business, technology, government and higher education, built on trust, accountability and high-reliability principles.',
}, fill(renderSectors(industries.filter((i) => i.slug !== 'healthcare'), helpers))));

// Old addresses from the previous site, forwarded so shared links keep working.
const moved = {
  'services': 'programs.html',
  'services/accelerator': 'programs.html#accelerator',
  'services/academy': 'programs.html#academy',
  'services/keynotes': 'programs.html#keynotes',
  'industries': 'who-we-serve.html',
  'industries/healthcare': 'healthcare.html',
  'industries/public-safety': 'who-we-serve.html#public-safety',
  'industries/business': 'who-we-serve.html#business',
  'industries/technology': 'who-we-serve.html#technology',
  'industries/government': 'who-we-serve.html#government',
  'industries/academic-institutions': 'who-we-serve.html#academic',
  'resources/books': 'books.html',
};
for (const [from, to] of Object.entries(moved)) {
  const depth = from.split('/').length - 1;
  const target = '../'.repeat(depth) + to;
  const file = `${from}.html`;
  mkdirSync(join(out, dirname(file)), { recursive: true });
  write(file, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>This page has moved | Leading with Love</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE}/${to.replace(/\.html/, '')}">
<meta http-equiv="refresh" content="0; url=${target}">
</head>
<body>
<p>This page has moved to <a href="${target}">${SITE}/${to.replace(/\.html/, '')}</a>.</p>
</body>
</html>
`);
}

write('404.html', page({
  file: '404.html', source: 'src/build.mjs', section: 'none', cta: false,
  title: 'Page not found | Leading with Love',
  description: 'The page you were looking for isn’t here.',
}, `<section class="section page-hero" aria-labelledby="page-h">
    <div class="wrap">
      <p class="eyebrow">Page not found</p>
      <h1 id="page-h">This page isn’t <em>here.</em></h1>
      <p class="lede">It may have moved when the site was rebuilt. These will get you back on course.</p>
      <div class="actions">
        <a class="btn btn-primary" href="/">Go to the home page ${arrow}</a>
        <a class="btn btn-ghost" href="/programs">See the programs</a>
      </div>
    </div>
  </section>`).replace(/href="(?!https?:|mailto:|data:|#|\/)([^"]+)"/g, 'href="/$1"').replace(/src="assets\//g, 'src="/assets/'));

console.log(`built ${count} pages into ${out}`);
