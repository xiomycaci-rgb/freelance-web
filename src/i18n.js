/* Idioma ES / EN.
   - Empieza en español; si la persona cambia, se guarda en localStorage y se recuerda.
   - El HTML ya viene en español: aquí solo se sustituyen textos al cambiar (data-i18n, data-i18n-html, data-i18n-attr, data-wa).
   - Otros módulos (mapa, ventanas) usan t(), loc(), geo() y onLang() para cambiar al vuelo. */
import { TR } from './data/translations.js';
import { CONTACT } from './data/projects.js';

const KEY = 'xm-lang';
let lang = 'es';
try { const s = localStorage.getItem(KEY); if (s === 'en' || s === 'es') lang = s; } catch (e) { /* sin almacenamiento: español */ }

const subs = new Set();
export const getLang = () => lang;
export const onLang = (fn) => { subs.add(fn); };
export function t(key, vars) {
  let s = TR[lang][key] ?? TR.es[key] ?? key;
  if (vars) for (const k in vars) s = s.split(`{${k}}`).join(vars[k]);
  return s;
}
/* Campo con versión en inglés: loc(city, 'name') → name_en si estamos en EN y existe */
export const loc = (o, f) => (lang === 'en' && o[f + '_en'] != null ? o[f + '_en'] : o[f]);
/* Nombres de países para las etiquetas del mapa */
export const geo = (s) => (TR[lang].geo && TR[lang].geo[s]) || s;
export const waLink = (text) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

function faqJson() {
  const mainEntity = [1, 2, 3, 4, 5].map((n) => ({
    '@type': 'Question', name: t('faq.q' + n), acceptedAnswer: { '@type': 'Answer', text: t('faq.a' + n) },
  }));
  return JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity }, null, 2);
}

function apply() {
  const d = document;
  d.documentElement.lang = lang;
  d.title = t('meta.title');
  const md = d.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', t('meta.desc'));
  d.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  d.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  d.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => { const [a, k] = pair.split(':'); if (a && k) el.setAttribute(a.trim(), t(k.trim())); });
  });
  d.querySelectorAll('[data-wa]').forEach((el) => { el.href = waLink(t('wa.message')); });
  d.querySelectorAll('.lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  const ld = d.getElementById('faq-ld'); if (ld) ld.textContent = faqJson();
  subs.forEach((fn) => fn(lang));
}

export function setLang(l) {
  if (l !== 'es' && l !== 'en') return;
  if (l === lang) return;
  lang = l;
  try { localStorage.setItem(KEY, l); } catch (e) { /* ignorar */ }
  apply();
}

document.querySelectorAll('.lang [data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
if (lang === 'en') apply();                                    // el HTML ya está en español: solo hace falta aplicar si hay EN guardado
else document.querySelectorAll('.lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === 'es')));
