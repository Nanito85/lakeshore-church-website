# Lake Shore Family Fellowship - Website
Static site. Words and photos are edited in Pages CMS; the design lives in code.

- `content/` - all editable text (JSON), changed through Pages CMS
- `images/` - photos, uploaded through Pages CMS
- `src/` - page design (HTML/CSS/JS)
- `.pages.yml` - the editing screens in Pages CMS
- `build.mjs` - combines `src/` and `content/` into `dist/`
- `archive/` - the site as it was before the CMS

Build locally: `npm install`, then `npm run build`.

## To confirm with the church
- Methodist wording; Pastor Jack to approve the beliefs text.
- Giving details and the lsumcjax.org email are current.
- Contact forms use mailto (they open the visitor's email app). Replace with a real form service.

## Publishing
Every commit to `main`, including saves in Pages CMS, publishes to the live site through Vercel.
