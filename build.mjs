// Builds the website: src/ (design) + content/ (words, edited in Pages CMS) -> dist/
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const data = {};
for (const f of fs.readdirSync('content')) {
  if (f.endsWith('.json')) data[f.slice(0, -5)] = JSON.parse(fs.readFileSync(`content/${f}`, 'utf8'));
}
const { church, home, staff, outreach, beliefs, gallery, giving } = data;

const escRaw = v => String(v ?? '').trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const esc = v => escRaw(v).replace(/\r?\n/g, '<br>');
const list = v => (Array.isArray(v) ? v : []).filter(Boolean);
const img = p => {
  if (!p) return '--img:none';
  if (!fs.existsSync(path.join('.', p))) { console.warn(`Photo not found, skipped: ${p}`); return '--img:none'; }
  return `--img:url('${encodeURI(p).replace(/'/g, '%27').replace(/[()]/g, c => (c === '(' ? '%28' : '%29'))}')`;
};

// Phone link: digits only, with the US country code
const digits = String(church.phone ?? '').replace(/\D/g, '');
const phoneLink = digits.length === 10 ? `+1${digits}` : `+${digits}`;
const cityLine = `${church.city}, ${church.state} ${church.zip}`;

const HONORIFICS = /^(rev|reverend|pastor|dr|mr|mrs|ms|miss)\.?$/i;
const nameParts = n => { const p = String(n ?? '').trim().split(/\s+/).filter(w => !HONORIFICS.test(w)); return p.length ? p : ['']; };
const initials = n => { const p = nameParts(n); return ((p[0][0] ?? '') + (p.length > 1 ? p.at(-1)[0] : '')).toUpperCase(); };

const person = p => {
  const photo = img(p.photo);
  const none = photo === '--img:none';
  return `      <article class="person reveal"><div class="ph${none ? ' ph--none' : ''}" style="${photo};background-position:${escRaw(p.photoPosition || 'center 20%')}"><i>${esc(initials(p.name))}</i></div><h3>${esc(p.name)}</h3>`
    + (p.role ? `<p class="role">${esc(p.role)}</p>` : '')
    + (p.bio ? `<p>${esc(p.bio)}</p>` : '')
    + (p.email ? `<a href="mailto:${escRaw(p.email)}">Email ${esc(nameParts(p.name)[0])}</a>` : '')
    + '</article>';
};

const photos = list(gallery.photos).map(img).filter(s => s !== '--img:none');
const gallerySection = !photos.length ? '' : `<!-- GALLERY -->
<section class="band band--alt" id="gallery">
  <div class="wrap">
    <div class="center"><p class="kicker reveal">Life at Lake Shore</p><h2 class="reveal">${esc(gallery.heading)}</h2></div>
    <div class="gallery">
${photos.map(s => `      <div class="g reveal" style="${s}"></div>`).join('\n')}
    </div>
  </div>
</section>`;

const values = {
  ...data, phoneLink, cityLine, gallerySection,
  mapLink: 'https://www.google.com/maps?q=' + encodeURIComponent(`${church.street}, ${cityLine}`).replace(/%20/g, '+') + '&output=embed',
  heroImg: img(home.heroPhoto), worshipImg: img(home.worshipPhoto), buildingImg: img(home.buildingPhoto),
  people: list(staff.people).map(person).join('\n'),
  ministries: list(outreach.ministries).map(m => `      <article class="o reveal"><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p></article>`).join('\n'),
  beliefItems: list(beliefs.beliefs).map(b => `      <li><strong>${esc(b.title)}</strong>${esc(b.text)}</li>`).join('\n'),
  givingAreas: list(giving.areas).map(a => `          <li>${esc(a)}</li>`).join('\n'),
  schema: JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Church', name: 'Lake Shore Family Fellowship',
    telephone: church.phone, email: church.email,
    address: { '@type': 'PostalAddress', streetAddress: church.street, addressLocality: church.city, addressRegion: church.state, postalCode: church.zip },
    description: `A Protestant Christian church with Methodist roots and evangelical beliefs. ${church.serviceTime}.`,
  }).replace(/</g, '\\u003c'),
};
const lookup = key => {
  const v = key.split('.').reduce((o, k) => o?.[k], values);
  if (v === undefined) { console.warn(`Empty field: ${key}`); return ''; }
  return v;
};

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist/images', { recursive: true });
for (const f of fs.readdirSync('src')) {
  if (!f.endsWith('.html')) { fs.copyFileSync(`src/${f}`, `dist/${f}`); continue; }
  const html = fs.readFileSync(`src/${f}`, 'utf8')
    .replace(/\{\{\{([\w.]+)\}\}\}|\{\{([\w.]+)\}\}/g, (_, raw, safe) => (raw ? lookup(raw) : esc(lookup(safe))));
  fs.writeFileSync(`dist/${f}`, html);
}

// Copy photos, shrinking big phone pictures so the site stays fast
await Promise.all(fs.readdirSync('images', { recursive: true }).map(async f => {
  const from = path.join('images', f), to = path.join('dist/images', f);
  if (!fs.statSync(from).isFile()) return;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  try {
    if (/\.(jpe?g|png|webp)$/i.test(f) && fs.statSync(from).size > 500_000) {
      await sharp(from).rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }).toFile(to);
      return;
    }
  } catch (e) { console.warn(`Could not shrink ${f}: ${e.message}`); }
  fs.copyFileSync(from, to);
}));
console.log('Built dist/');
