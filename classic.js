// Classic page: renders the same content as the 3D world from world/data.js,
// so both views always say the same thing.
import { profile, mainStops, paths } from './world/data.js';
import { track } from './analytics.js';

const $ = (s) => document.querySelector(s);
const ICONS = { ai: 'fa-brain', security: 'fa-shield-halved', software: 'fa-server' };
// theme-aware colours (classic.css defines night and day values)
const CSSVAR = { ai: 'var(--ai)', security: 'var(--sec)', software: 'var(--sw)' };
const stop = (id) => mainStops.find((s) => s.id === id);

// ---- about, experience, education come from the main-road stops ----
const about = document.createElement('div');
about.innerHTML = stop('about').body;
about.querySelector('.facts')?.remove(); // the stats row covers these
$('#about-body').innerHTML = about.innerHTML;
$('#timeline').innerHTML = stop('experience').body;
$('#edu-body').innerHTML = stop('education').body;

// ---- paths ----
$('#path-grid').innerHTML = Object.entries(paths).map(([k, p]) => `
  <article class="path" style="--c:${CSSVAR[k]}" data-path="${k}" tabindex="0">
    <div class="path-head"><i class="fas ${ICONS[k]}"></i><h3>${p.label}</h3></div>
    <p>${p.intro}</p>
    <ul>${p.stops.map((s) => `<li>${s.title}</li>`).join('')}</ul>
    <div class="path-actions">
      <a class="btn small" href="${p.story}">Read the story</a>
      <a class="btn ghost small" href="${p.resume}" download><i class="fas fa-file-arrow-down"></i> Resume</a>
    </div>
  </article>`).join('');

// ---- projects (every stop on every path) ----
const items = Object.entries(paths).flatMap(([k, p]) => p.stops.map((s) => ({ ...s, path: k, color: CSSVAR[k], label: p.label })));
$('#project-grid').innerHTML = items.map((s, i) => `
  <article class="project" style="--c:${s.color}" data-path="${s.path}">
    <span class="badge"><i class="fas ${ICONS[s.path]}"></i> ${s.label}</span>
    <h3>${s.title}</h3>
    <p>${s.summary}</p>
    <div class="tags">${(s.tags || []).map((t) => `<span>${t}</span>`).join('')}</div>
    <button class="more" data-i="${i}">Details <i class="fas fa-arrow-right"></i></button>
  </article>`).join('');

const filters = $('#filters');
filters.innerHTML = `<button class="filter active" data-f="all" role="tab" aria-selected="true">All</button>` +
  Object.entries(paths).map(([k, p]) => `<button class="filter" data-f="${k}" role="tab" aria-selected="false" style="--c:${CSSVAR[k]}"><i class="fas ${ICONS[k]}"></i> ${p.label}</button>`).join('');

function applyFilter(f) {
  filters.querySelectorAll('.filter').forEach((b) => {
    const on = b.dataset.f === f;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('.project').forEach((c) => { c.hidden = f !== 'all' && c.dataset.path !== f; });
}
filters.addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { applyFilter(b.dataset.f); track(`classic/filter-${b.dataset.f}`); } });

// clicking a path card filters projects and scrolls to them
$('#path-grid').addEventListener('click', (e) => {
  if (e.target.closest('a')) return;
  const card = e.target.closest('.path');
  if (!card) return;
  applyFilter(card.dataset.path);
  track(`classic/path-${card.dataset.path}`);
  $('#projects').scrollIntoView({ behavior: 'smooth' });
});
$('#path-grid').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.classList.contains('path')) e.target.click(); });

// ---- detail dialog ----
const dlg = $('#detail');
$('#project-grid').addEventListener('click', (e) => {
  const b = e.target.closest('.more');
  if (!b) return;
  const s = items[Number(b.dataset.i)];
  dlg.style.setProperty('--c', s.color);
  $('#detail-kicker').innerHTML = `<i class="fas ${ICONS[s.path]}"></i> ${s.label} path`;
  $('#detail-title').textContent = s.title;
  $('#detail-tags').innerHTML = (s.tags || []).map((t) => `<span>${t}</span>`).join('');
  $('#detail-body').innerHTML = s.body;
  const p = paths[s.path];
  $('#detail-actions').innerHTML =
    (s.link ? `<a class="btn ghost small" href="${s.link.href}" target="_blank" rel="noopener"><i class="fas fa-arrow-up-right-from-square"></i> ${s.link.label}</a>` : '') +
    `<a class="btn ghost small" href="${p.story}"><i class="fas fa-book-open"></i> Full ${p.label} story</a>`;
  dlg.showModal();
  track(`classic/open-${s.id}`);
});
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());

// ---- contact form opens the visitor's mail app ----
$('#contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const body = `${f.message.value}\n\n— ${f.name.value}${f.email.value ? ' (' + f.email.value + ')' : ''}`;
  window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(f.subject.value || 'Hello from your portfolio')}&body=${encodeURIComponent(body)}`;
});

// ---- header: shadow on scroll, active link, mobile menu ----
const top = $('#top');
const links = [...document.querySelectorAll('.nav a[href^="#"]')];
const sections = links.map((a) => document.querySelector(a.getAttribute('href')));
addEventListener('scroll', () => {
  top.classList.toggle('scrolled', scrollY > 10);
  let cur = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
  links.forEach((a, i) => a.classList.toggle('active', i === cur && scrollY > innerHeight * 0.5));
}, { passive: true });
const menu = $('#menu');
menu.addEventListener('click', () => {
  const open = top.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
$('#nav').addEventListener('click', (e) => { if (e.target.closest('a')) { top.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });

// ---- reveal on scroll ----
const io = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.section, .path, .project, .stat').forEach((el) => { el.classList.add('reveal'); io.observe(el); });

// ---- day / night (shared with the 3D world) ----
const themeBtn = $('#theme');
function showTheme() {
  const day = document.documentElement.dataset.theme === 'day';
  themeBtn.querySelector('i').className = `fas ${day ? 'fa-moon' : 'fa-sun'}`;
  themeBtn.title = day ? 'Switch to night' : 'Switch to day';
}
showTheme();
themeBtn.addEventListener('click', () => {
  const day = document.documentElement.dataset.theme !== 'day';
  document.documentElement.dataset.theme = day ? 'day' : 'night';
  try { localStorage.setItem('theme', day ? 'day' : 'night'); } catch {}
  showTheme();
  track(`theme/${day ? 'day' : 'night'}`);
});
