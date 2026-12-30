# Lake Shore Family Fellowship - Website
Static site. Pages: index.html, give.html. Deployed on Vercel (vercel.json enables clean URLs).
Old v1 design kept as index.v1.html / styles.v1.css.

## Add photos (drop JPGs in images/, same names)
hero.jpg, give-hero.jpg, tile-{welcome,worship,live,give,connect,serve,team,contact}.jpg,
banner-sunday.jpg, banner-building.jpg, gallery-1..6.jpg. Staff photos already in place.

## Outreach section (index.html, id="outreach")
Four real ministries are listed: Food & Meals, Seasonal Outreach, Missions Partners, Serve With Us Days. Add a card (copy an <article class="o">) when a new ministry starts.

## To confirm with the church
- Methodist / United Methodist wording; Pastor Jack to approve the beliefs text.
- Giving details and the lsumcjax.org email are current.
- Contact form uses mailto (opens the visitor's email app). Replace with Formspree/Web3Forms for a real form.

## Gallery
The 'Life at Lake Shore' gallery is hidden until photos are added: put gallery-1..6.jpg in images/, then remove the `hidden` attribute from the gallery section in index.html.
