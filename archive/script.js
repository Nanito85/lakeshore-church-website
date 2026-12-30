const nav = document.getElementById('nav');
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');

const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
onScroll();
addEventListener('scroll', onScroll, { passive: true });

burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){menu.classList.remove('open');burger.setAttribute('aria-expanded',false);burger.focus()}});
menu.addEventListener('click', e => {
  if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); }
});

const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

document.getElementById('yr').textContent = new Date().getFullYear();

document.getElementById('form')?.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `${f.get('msg')}\n\n— ${f.get('name')} (${f.get('email')})`;
  location.href = 'mailto:info@lakeshorefamilyfellowship.org?subject=' +
    encodeURIComponent('Website message from ' + f.get('name')) + '&body=' + encodeURIComponent(body);
});

document.getElementById('connectform')?.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const lines = [
    'CONNECT CARD', '',
    'Name: ' + f.get('name'), 'Email: ' + f.get('email'),
    'Phone: ' + (f.get('phone') || '(not given)'), 'Preferred contact: ' + f.get('pref'),
    'Status: ' + f.get('status'),
    'Interests: ' + (f.getAll('int').join(', ') || '(none selected)'),
    '', 'Prayer request / message:', f.get('msg') || '(none)'
  ];
  location.href = 'mailto:info@lakeshorefamilyfellowship.org?subject=' +
    encodeURIComponent('Connect Card: ' + f.get('name')) + '&body=' + encodeURIComponent(lines.join('\n'));
  document.getElementById('ccnote').textContent = 'Thank you! If your email app did not open, please email info@lakeshorefamilyfellowship.org or call (904) 388-1780.';
});
