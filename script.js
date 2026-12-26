// Add certificates here. Leave out any field you don't have.
// {title:"", issuer:"", date:"", expires:"", id:"", verify:"https://...", file:"certificates/name.pdf", preview:"certificates/name.jpg"}
const certificates = [];
// Paste a form service URL (e.g. from Formspree) to make the contact form send.
const FORM_ENDPOINT = "";

const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const show = src => { $('#box img').src = src; $('#box').showModal(); };

if (certificates.length) $('#certs').replaceChildren(...certificates.map(c => {
  const card = el('article', {className: 'card project'});
  if (c.preview) {
    const b = el('button', {className: 'shot'});
    b.dataset.full = c.preview;
    b.append(el('img', {src: c.preview, alt: c.title + ' preview'}));
    card.append(b);
  }
  card.append(el('h3', {textContent: c.title}));
  [['', c.issuer], ['Issued: ', c.date], ['Expires: ', c.expires], ['Credential ID: ', c.id]]
    .forEach(([k, v]) => v && card.append(el('p', {textContent: k + v})));
  const row = el('div', {className: 'row'});
  [['View certificate', c.file], ['Verify', c.verify]].forEach(([t, u]) =>
    u && row.append(el('a', {className: 'btn', href: u, textContent: t, target: '_blank', rel: 'noopener'})));
  card.append(row);
  return card;
}));

document.addEventListener('click', e => { const b = e.target.closest('[data-full]'); if (b) show(b.dataset.full); });
const menu = $('#menu'), nav = $('#nav');
const toggle = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => toggle(!nav.classList.contains('open'));
nav.onclick = e => e.target.closest('a') && toggle(false);
document.addEventListener('keydown', e => e.key === 'Escape' && toggle(false));

$$('[data-f]').forEach(b => b.onclick = () => {
  $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('[data-cat]').forEach(p => p.hidden = b.dataset.f !== 'all' && !p.dataset.cat.split(' ').includes(b.dataset.f));
});

const spy = new IntersectionObserver(list => list.forEach(x => {
  if (x.isIntersecting) $$('nav a[href^="#"]').forEach(a => a.classList.toggle('active', a.hash === '#' + x.target.id));
}), {rootMargin: '-45% 0px -50% 0px'});
$$('main section').forEach(s => spy.observe(s));

// The CV buttons appear only once the PDF has been uploaded.
fetch('cv/Huzaifa-Waheed-Khan-CV.pdf', {method: 'HEAD'})
  .then(r => r.ok && $$('.cv').forEach(a => a.hidden = false)).catch(() => {});

$('#form').onsubmit = async e => {
  e.preventDefault();
  const out = $('#status');
  if (!FORM_ENDPOINT) return out.textContent = 'This form is not connected yet, so nothing was sent. Please message me on LinkedIn.';
  out.textContent = 'Sending…';
  try {
    const r = await fetch(FORM_ENDPOINT, {method: 'POST', body: new FormData(e.target), headers: {Accept: 'application/json'}});
    if (!r.ok) throw 0;
    e.target.reset();
    out.textContent = 'Message sent.';
  } catch { out.textContent = 'The message was not sent. Please try again or use LinkedIn.'; }
};
$('#year').textContent = new Date().getFullYear();
