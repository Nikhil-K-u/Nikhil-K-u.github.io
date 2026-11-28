// HTML overlay: header, intro, path chooser, nearby card, detail panel,
// contact panel, tooltip and toasts. The 3D scene calls into this module.

import { track } from '../analytics.js';

const $ = (sel) => document.querySelector(sel);

const PATH_ICONS = { ai: 'fa-brain', security: 'fa-shield-halved', software: 'fa-server', main: 'fa-route' };
const ROBOT_LINES = [
  'Hi! I’m Nikhil’s bot. Scroll and I’ll walk you through his work.',
  'Fun fact: Nikhil cut a 10-hour job down to 15 minutes.',
  'Click the glowing things along the road. They open up.',
  'Three paths ahead: AI, Security and Software. Pick any.',
  'Beep boop. I run on JavaScript and good vibes.',
];

export function initUI({ profile, paths, onChoose, onRoute, onBack, onStart, onOpen = () => {} }) {
  const panel = $('#panel');
  const contact = $('#contact');
  const near = $('#near');
  const tooltip = $('#tooltip');
  const bubble = $('#bubble');
  const toastEl = $('#toast');
  let nearEntry = null;
  let currentPath = null;
  let robotLine = 0;
  let bubbleTimer = 0;

  // ---- header ----
  const chips = $('#chips');
  chips.innerHTML = `<button class="chip" data-go="start"><i class="fas fa-house"></i><span>Start</span></button>` +
    Object.entries(paths).map(([k, p]) =>
      `<button class="chip" data-go="${k}" style="--c:${p.css}"><i class="fas ${PATH_ICONS[k]}"></i><span>${p.label}</span></button>`).join('');
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    if (b.dataset.go === 'start') onStart(); else onChoose(b.dataset.go);
  });
  document.querySelectorAll('[data-open="contact"]').forEach((b) => b.addEventListener('click', () => openContact(currentPath)));
  document.querySelectorAll('a[data-resume]').forEach((a) => { a.href = profile.resume; });

  // ---- chooser at the fork ----
  const chooser = $('#chooser');
  chooser.querySelector('.choices').innerHTML = Object.entries(paths).map(([k, p]) => `
    <button class="choice" data-path="${k}" style="--c:${p.css}">
      <i class="fas ${PATH_ICONS[k]}"></i>
      <strong>${p.label}</strong>
      <span>${p.intro}</span>
    </button>`).join('');
  chooser.addEventListener('click', (e) => {
    const b = e.target.closest('[data-path]');
    if (b) onChoose(b.dataset.path);
  });
  $('#back').addEventListener('click', onBack);

  // ---- routes at the end of a path ----
  const ends = $('#ends');
  let endsFor = null;
  ends.addEventListener('click', (e) => {
    const b = e.target.closest('[data-route]');
    if (b) onRoute(b.dataset.route);
  });
  function renderEnds(branch) {
    if (branch === endsFor) return;
    endsFor = branch;
    if (!branch) return;
    ends.querySelector('a[data-resume]').href = paths[branch].resume;
    ends.querySelector('.choices').innerHTML =
      `<button class="choice" data-route="home" style="--c:#9fb6ff"><i class="fas fa-house"></i><strong>Home</strong><span>Back to the start</span></button>` +
      Object.entries(paths).filter(([k]) => k !== branch).map(([k, p]) => `
        <button class="choice" data-route="${k}" style="--c:${p.css}"><i class="fas ${PATH_ICONS[k]}"></i><strong>${p.label}</strong><span>${p.intro}</span></button>`).join('');
  }

  // ---- detail panel ----
  function openStop(entry) {
    if (entry.contact) return openContact(entry.path);
    const pathKey = entry.path;
    const color = pathKey === 'main' ? '#9fb6ff' : paths[pathKey].css;
    panel.style.setProperty('--c', color);
    $('#panel-kicker').innerHTML = `<i class="fas ${PATH_ICONS[pathKey]}"></i> ${pathKey === 'main' ? 'Main road' : paths[pathKey].label + ' path'}`;
    $('#panel-title').textContent = entry.title;
    $('#panel-tags').innerHTML = (entry.tags || []).map((t) => `<span>${t}</span>`).join('');
    $('#panel-body').innerHTML = entry.body || `<p>${entry.summary}</p>`;
    const link = $('#panel-link');
    if (entry.link) {
      link.hidden = false;
      link.href = entry.link.href;
      link.querySelector('span').textContent = entry.link.label;
    } else link.hidden = true;
    const story = $('#panel-story');
    story.hidden = pathKey === 'main';
    if (pathKey !== 'main') {
      story.href = paths[pathKey].story;
      story.querySelector('span').textContent = `Full ${paths[pathKey].label} story`;
    }
    if (!panel.open) { panel.showModal(); onOpen(entry); }
    track(`open/${entry.id}`);
    panel.scrollTop = 0;
  }

  function openContact(pathKey) {
    const p = paths[pathKey];
    const r = $('#contact-resume');
    r.href = p ? p.resume : profile.resume;
    r.querySelector('span').textContent = p ? `Download ${p.label} resume` : 'Download resume';
    const st = $('#contact-story');
    st.hidden = !p;
    if (p) { st.href = p.story; st.querySelector('span').textContent = `Read the ${p.label} story`; }
    contact.style.setProperty('--c', p ? p.css : '#9fb6ff');
    track(`contact/open${p ? '-' + pathKey : ''}`);
    if (panel.open) panel.close();
    if (!contact.open) contact.showModal();
  }

  for (const dlg of [panel, contact]) {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // click backdrop
    dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  }

  // contact form opens the visitor's mail app with the message filled in
  $('#contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const body = `${f.message.value}\n\n— ${f.name.value}${f.email.value ? ' (' + f.email.value + ')' : ''}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(f.subject.value || 'Hello from your portfolio')}&body=${encodeURIComponent(body)}`;
  });
  $('#copy-email').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(profile.email); toast('Email copied'); }
    catch { toast(profile.email); }
  });

  // ---- nearby card ----
  near.querySelector('button').addEventListener('click', () => nearEntry && openStop(nearEntry));
  function showNear(entry) {
    if (entry === nearEntry) return;
    nearEntry = entry;
    if (!entry) { near.classList.remove('show'); return; }
    const pathKey = entry.path;
    near.style.setProperty('--c', pathKey === 'main' ? '#9fb6ff' : paths[pathKey].css);
    near.querySelector('.kicker').innerHTML = `<i class="fas ${PATH_ICONS[pathKey]}"></i> ${pathKey === 'main' ? 'Main road' : paths[pathKey].label}`;
    near.querySelector('h3').textContent = entry.title;
    near.querySelector('p').textContent = entry.summary;
    near.querySelector('button span').textContent = entry.contact ? 'Contact' : 'Open';
    near.classList.add('show');
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && nearEntry && !panel.open && !contact.open && document.activeElement === document.body) openStop(nearEntry);
  });

  // ---- small helpers ----
  function setTooltip(text, x, y) {
    if (!text) { tooltip.classList.remove('show'); return; }
    tooltip.textContent = text;
    tooltip.style.transform = `translate(${x + 16}px, ${y + 16}px)`;
    tooltip.classList.add('show');
  }

  function robotSay(x, y) {
    bubble.textContent = ROBOT_LINES[robotLine++ % ROBOT_LINES.length];
    bubble.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 3800);
    placeBubble(x, y);
  }
  function placeBubble(x, y) { bubble.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; }

  let toastTimer = 0;
  function toast(html, ms = 2600) {
    toastEl.innerHTML = html;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  function setState({ s, mainLen, pathLen, branch, onBranch, progress }) {
    $('#intro').style.opacity = String(Math.max(0, 1 - s * 1.8));
    $('#intro').style.pointerEvents = s > 0.3 ? 'none' : '';
    $('#hint').style.opacity = s > 0.15 ? '0' : '1';
    const atFork = (!branch && s > mainLen - 0.45) || (branch && Math.abs(s - mainLen) < 0.35);
    chooser.classList.toggle('show', !!atFork);
    renderEnds(branch);
    const atEnd = !!onBranch && s > mainLen + pathLen - 0.5;
    ends.classList.toggle('show', atEnd);
    $('#back').classList.toggle('show', !!onBranch && s > mainLen + 0.6);
    const active = onBranch ? branch : (s < 0.3 ? 'start' : null);
    chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c.dataset.go === active));
    $('#progress span').style.transform = `scaleY(${progress})`;
    if (branch) $('#progress').style.setProperty('--c', paths[branch].css);
    const p = onBranch ? branch : null;
    if (p !== currentPath) {
      currentPath = p;
      const r = $('#hud-resume');
      r.href = p ? paths[p].resume : profile.resume;
      r.title = p ? `Download ${paths[p].label} resume` : 'Download resume';
      r.querySelector('span').textContent = p ? `${paths[p].label} resume` : 'Resume';
    }
  }

  return { openStop, openContact, showNear, setTooltip, robotSay, placeBubble, toast, setState, isOpen: () => panel.open || contact.open };
}
