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

Bold and simple: warm cream ground, one typeface (Instrument Sans, bold headings), navy `#0A1A3F` and the logo's red `#960A1E`. Photos beside text fill their half of the screen; the edge facing the middle breaks into halftone dots that grow in when the photo comes into view (`assets/site.js`, the `.bleed` part). One pill button: red on cream, cream on navy. On navy the red is a brighter version, `#E81937`, because `#960A1E` is too dark to read there.

## Photos

Bob's photos, the team headshots, the book covers and the client logos are the company's own. Everything in `assets/img/photos` is a real photograph from [Unsplash](https://unsplash.com/license), free for commercial use with no credit required:

- `keynote.jpg`: https://images.unsplash.com/photo-1544531586-fde5298cdd40
- `accelerator.jpg`: https://images.unsplash.com/photo-1653566031587-74f7d86a2e71
- `academy.jpg`: https://images.unsplash.com/photo-1524178232363-1fb2b075b655
- `programs.jpg`: https://images.unsplash.com/photo-1776039325185-8fd3d46af4e6
- `healthcare.jpg`: https://images.unsplash.com/photo-1516841273335-e39b37888115
- `healthcare-team.jpg`: https://images.unsplash.com/photo-1758691463203-cce9d415b2b5
- `public-safety.jpg`: https://images.unsplash.com/photo-1786561710456-f7245faaf578
- `business.jpg`: https://images.unsplash.com/photo-1714974528737-3e6c7e4d11af
- `technology.jpg`: https://images.unsplash.com/photo-1572021335469-31706a17aaef
- `government.jpg`: https://images.unsplash.com/photo-1580415742185-c068be2aaecd
- `higher-education.jpg`: https://images.unsplash.com/photo-1623631484725-fef26b75b402
- `trust.jpg`: https://images.unsplash.com/photo-1600880292089-90a7e086ee0c
- `one-on-one.jpg`: https://images.unsplash.com/photo-1551836022-4c4c79ecde51
- `who-we-serve.jpg`: https://images.unsplash.com/photo-1758691737543-09a1b2b715fa
- `handshake.jpg`: https://images.unsplash.com/photo-1759310610325-2c7cb621e5e3
- `conversation.jpg`: https://images.unsplash.com/photo-1573496546038-82f9c39f6365
- `track-business.jpg`: https://images.unsplash.com/photo-1758518731706-be5d5230e5a5
- `track-healthcare.jpg`: https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0
- `track-academics.jpg`: https://images.unsplash.com/photo-1760111085279-6c4b6d831acc
- `track-public-safety.jpg`: https://images.unsplash.com/photo-1657160929797-4918e27b0678

## Going live on leadingwithlove.com

The domain is registered at GoDaddy. Until these steps are done, the old Lovable site stays live and this one is only at its github.io address.

1. In this repository on GitHub: Settings → Pages → Custom domain → `leadingwithlove.com`. That writes a `CNAME` file here. Don't add `CNAME` earlier: GitHub would then send the github.io preview to the old site.
2. In GoDaddy DNS for leadingwithlove.com:
   - Replace the apex `@` A records with GitHub's four: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Point `www` (CNAME) to `<account>.github.io`.
   - Leave the `app` record (the Render app), the MX records (info@ mail) and the Resend mail records exactly as they are.
3. Once GitHub shows the certificate is ready, turn on Enforce HTTPS.
4. Remove the domain from Lovable. Don't cancel the Lovable plan until the contact form's sender has moved off it (see Still to do).

## Still to do

- Books: the Buy buttons go to Ballast Books. Switch them to the Square store when it's live.
- Contact form: it sends each request to `send-contact-email`, the function on the old Lovable site's Supabase project (Lovable Cloud) that the old form uses, so requests reach the same inbox as before. That function lives in the Lovable project: turning Lovable off stops the form. Before that, move it to the app's server, which already sends mail through Resend, and change `SENDER` in `assets/site.js`. If a send fails, the visitor is offered the request as a pre-filled email to info@leadingwithlove.com.
- Conference sign-up: the old site's `/aacn-2026` page posts to Capsule, the company's CRM, but on 19 Dec 2026 Capsule refused its form key (401, the same answer a made-up key gets). The new page is ready on the `conference-signup` branch and needs a working key (Capsule: Account Settings, Website Contact Form, Settings, Advanced Options).
- Booking link: the old site's "Schedule a Strategy Call" button opens an Outlook booking page that says the link is not valid (seen 19 Dec 2026). The new site sends people to the contact form until there is a working link.
- Have Navy Bob or Gail check the short module descriptions on the Programs page and the book summaries.
