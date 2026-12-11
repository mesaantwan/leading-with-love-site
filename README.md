# Leading with Love website

The public site for leadingwithlove.com: plain HTML and CSS, built by one small script and hosted on GitHub Pages.

## Pages

| Page | File | Made from |
|---|---|---|
| Home | `index.html` | `src/pages/index.html` |
| Programs (Keynotes, Accelerator, Academy) | `programs.html` | `src/pages/programs.html` |
| Healthcare | `healthcare.html` | `src/industries.mjs` |
| Who we serve (public safety, business, technology, government, higher education) | `who-we-serve.html` | `src/industries.mjs` |
| About | `about.html` | `src/pages/about.html` |
| Books | `books.html` | `src/pages/books.html` |
| Contact | `contact.html` | `src/pages/contact.html` |
| Terms of use, Privacy policy | `terms-of-use.html`, `privacy-policy.html` | `src/pages/` (copied from the old site, 10 Dec 2026) |
| Page not found | `404.html` | `src/build.mjs` |

`services/`, `industries/` and `resources/` hold small pages that forward the old site's addresses to the new pages, so links people already shared keep working.

## Editing

1. Change the page's file in `src/pages/` (or the sector text in `src/industries.mjs`). The header, menu, footer and the closing "Ready when you are" box are written once in `src/build.mjs`.
2. Build: `node src/build.mjs` (Node 18 or newer).
3. Open `index.html` in a browser to check it.
4. Commit and push. GitHub Pages publishes the new version within a minute or two.

Styles are in `assets/site.css` and behaviour (menu, contact form, the stat bars) in `assets/site.js`. Photos are in `assets/img/`.

## Look

Bold and simple: warm cream ground, one typeface (Instrument Sans, bold headings), navy `#0A1A3F` and the logo's red `#960A1E`, and big photographs. The photos in `assets/img/photos` come from the old leadingwithlove.com (all but its home banner). One pill button: red on cream, cream on navy.

## Going live on leadingwithlove.com

The domain is registered at GoDaddy. Until these steps are done, the old Lovable site stays live and this one is only at its github.io address.

1. In this repository on GitHub: Settings → Pages → Custom domain → `leadingwithlove.com`. That writes a `CNAME` file here. Don't add `CNAME` earlier: GitHub would then send the github.io preview to the old site.
2. In GoDaddy DNS for leadingwithlove.com:
   - Replace the apex `@` A records with GitHub's four: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Point `www` (CNAME) to `<account>.github.io`.
   - Leave the `app` record (the Render app), the MX records (info@ mail) and the Resend mail records exactly as they are.
3. Once GitHub shows the certificate is ready, turn on Enforce HTTPS.
4. Remove the domain from Lovable and cancel that plan.

## Still to do

- Books: the Buy buttons go to Ballast Books. Switch them to the Square store when it's live.
- Contact form: it opens the visitor's email app. It can post to the app's server, which already sends mail through Resend.
- Have Navy Bob or Gail check the short module descriptions on the Programs page and the book summaries.
