/* Ventana emergente tipo navegador (proyectos) y tarjeta editorial (por conquistar).
   - Pestañas si la ciudad tiene varios proyectos.
   - Vídeo (autoplay, muted, loop, playsinline) → imagen poster → estado visual si no hay nada aún.
   - «Visitar sitio ↗» solo si el proyecto tiene url. Cierra con ESC, clic fuera o la ✕. */
import { CONTACT } from '../data/projects.js';
import { t, loc } from '../i18n.js';

/* Las rutas de projects.js empiezan por «/» (como en Vite: '/projects/x.mp4').
   En este sitio estático viven en la carpeta projects/ (la raíz del sitio). Si migras a Vite, mueve la carpeta a public/. */
const PUBLIC_BASE = '';
export const asset = (p) => (!p ? '' : /^(https?:)?\/\//.test(p) ? p : p.startsWith('/') ? `${PUBLIC_BASE}${p}` : p);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wa = (text) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
const msg = () => t('wa.message');
const host = (u) => { try { return new URL(u).host.replace(/^www\./, ''); } catch { return u; } };

let root, dialog, opener, current = null, closeTimer = 0;

function ensure() {
  if (root) return;
  root = document.createElement('div');
  root.className = 'modal';
  root.hidden = true;
  root.innerHTML = `<div class="modal__backdrop" data-close></div>
    <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1"></div>`;
  document.body.appendChild(root);
  dialog = root.querySelector('.modal__dialog');

  root.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
}

function onKey(e) {
  if (!root || root.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); close(); return; }
  if (e.key === 'Tab') {                                   // el foco se queda dentro de la ventana
    const f = [...dialog.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')].filter((el) => !el.hidden && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
}

function show() {
  clearTimeout(closeTimer);
  const sbw = window.innerWidth - document.documentElement.clientWidth;
  document.documentElement.style.setProperty('--sbw', sbw + 'px');
  document.documentElement.classList.add('modal-open');
  root.hidden = false;
  void root.offsetWidth;
  root.classList.add('is-open');
}

function close() {
  if (!root || root.hidden) return;
  root.classList.remove('is-open');
  stopMedia();
  closeTimer = setTimeout(() => {
    root.hidden = true;
    dialog.innerHTML = '';
    document.documentElement.classList.remove('modal-open');
    current = null;
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }, 240);
}

function stopMedia() {
  dialog.querySelectorAll('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
}

/* ── Proyectos ─────────────────────────────────────────────────────────────── */
function mediaHTML(p) {
  if (p.video) {
    const poster = p.poster ? ` poster="${esc(asset(p.poster))}"` : '';
    return `<video class="media" src="${esc(asset(p.video))}"${poster} autoplay muted loop playsinline preload="metadata" aria-label="${esc(t('modal.video', { name: p.name }))}"></video>`;
  }
  if (p.poster) return `<img class="media" src="${esc(asset(p.poster))}" alt="${esc(t('modal.poster', { name: p.name }))}">`;
  return `<div class="media media--empty" aria-hidden="true"><span class="media__name">${esc(p.name)}</span><span class="media__cat">${esc(loc(p, 'category'))}</span></div>`;
}

export function openProjects(city, from, start = 0) {
  ensure();
  opener = from || document.activeElement;
  const list = city.projects;
  current = { city, list, i: Math.min(start, list.length - 1) };

  const tabs = list.length > 1
    ? `<div class="browser__tabs" role="tablist" aria-label="${esc(t('modal.tabs', { city: loc(city, 'name') }))}">${list.map((p, i) =>
        `<button type="button" class="tab" role="tab" id="tab-${esc(p.id)}" aria-controls="browser-view" data-i="${i}">${esc(p.name)}</button>`).join('')}</div>`
    : '';

  dialog.className = 'modal__dialog modal__dialog--browser';
  dialog.innerHTML = `<div class="browser">
    ${tabs}
    <div class="browser__bar">
      <span class="browser__dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="browser__url" data-url></span>
      <button type="button" class="browser__x" data-close aria-label="${esc(t('modal.close'))}">✕</button>
    </div>
    <div class="browser__view" id="browser-view" role="${list.length > 1 ? 'tabpanel' : 'region'}" aria-live="polite"></div>
    <div class="browser__foot">
      <div class="browser__info">
        <p class="eyebrow">${esc(loc(city, 'name'))}, ${esc(loc(city, 'country'))}</p>
        <h3 id="modal-title" data-title></h3>
        <p class="browser__cat" data-cat></p>
        <p class="browser__desc" data-desc></p>
      </div>
      <div class="browser__actions">
        <a class="visit" data-visit target="_blank" rel="noopener noreferrer" hidden>${esc(t('modal.visit'))}</a>
        <a class="btn btn--solid" data-cta target="_blank" rel="noopener">${esc(t('modal.cta'))}</a>
      </div>
    </div>
  </div>`;

  dialog.querySelectorAll('.tab').forEach((t) => {
    t.addEventListener('click', () => setProject(+t.dataset.i));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = list.length, next = (current.i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
      setProject(next, true);
    });
  });

  setProject(current.i);
  show();
  (dialog.querySelector('.tab[aria-selected="true"]') || dialog.querySelector('.browser__x')).focus({ preventScroll: true });
}

function setProject(i, focusTab) {
  const { list } = current, p = list[i];
  current.i = i;
  stopMedia();
  const view = dialog.querySelector('.browser__view');
  view.classList.remove('is-in'); void view.offsetWidth;
  view.innerHTML = mediaHTML(p);
  view.classList.add('is-in');
  const v = view.querySelector('video');
  if (v) { v.muted = true; v.play().catch(() => {}); }

  dialog.querySelectorAll('.tab').forEach((t, k) => {
    const on = k === i;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    if (on) { view.setAttribute('aria-labelledby', t.id); if (focusTab) t.focus(); }
  });

  dialog.querySelector('[data-url]').textContent = p.url ? host(p.url) : `${p.name} · ${loc(p, 'category')}`;
  dialog.querySelector('[data-title]').textContent = p.name;
  dialog.querySelector('[data-cat]').textContent = loc(p, 'category');
  const desc = dialog.querySelector('[data-desc]'), d = loc(p, 'description');
  desc.textContent = d || ''; desc.hidden = !d;
  const visit = dialog.querySelector('[data-visit]');
  visit.hidden = !p.url;                       // sin url: se oculta y el botón principal ocupa su sitio
  if (p.url) visit.href = p.url;
  dialog.querySelector('[data-cta]').href = wa(t('modal.cta.msg', { msg: msg(), name: p.name }));
}

/* ── Próximos destinos ─────────────────────────────────────────────────────── */
export function openProspect(city, from) {
  ensure();
  opener = from || document.activeElement;
  current = { city };
  dialog.className = 'modal__dialog modal__dialog--card';
  dialog.innerHTML = `<div class="prospect">
    <button type="button" class="browser__x prospect__x" data-close aria-label="${esc(t('modal.closeShort'))}">✕</button>
    <span class="prospect__ring" aria-hidden="true"></span>
    <p class="eyebrow">${esc(t('prospect.eyebrow', { country: loc(city, 'country') }))}</p>
    <h3 id="modal-title" class="prospect__city">${esc(loc(city, 'name'))}</h3>
    <p class="prospect__text">${esc(t('prospect.text'))}</p>
    <a class="btn btn--solid" target="_blank" rel="noopener" href="${esc(wa(t('prospect.msg', { msg: msg(), city: loc(city, 'name') })))}">${esc(t('prospect.cta'))}</a>
  </div>`;
  show();
  dialog.querySelector('.btn').focus({ preventScroll: true });
}
