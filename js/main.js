/* =========================================================
   Festival Alcántara — interacciones del landing
   ========================================================= */

/* ---- 1. Line-up (edita libremente) ----
   size: 'xl' (headliner), 'l', 'm', 's'
   days: en qué días toca cada artista */
const LINEUP = [
  { name: 'KIDD VOODOO', size: 'xl', days: [1] },
  { name: 'PAILITA',     size: 'xl', days: [2] },
  { name: 'JERE KLEIN',  size: 'l',  days: [1] },
  { name: 'KATTEYES',    size: 'l',  days: [2] },
  { name: 'STANDLY',     size: 'l',  days: [3] },
];

const poster = document.getElementById('poster');

function renderPoster(day) {
  const list = day === 'all' ? LINEUP : LINEUP.filter(a => a.days.includes(Number(day)));
  poster.innerHTML = list
    .map((a, i) => {
      const sep = (a.size !== 'xl' && i > 0 && list[i - 1].size !== 'xl')
        ? '<span class="poster__sep">✺</span>' : '';
      return `${sep}<span class="poster__artist poster__artist--${a.size}">${a.name}</span>`;
    })
    .join('');
}
renderPoster('all');

/* ---- 2. (Festival de un día: sin pestañas por día) ---- */

/* ---- 3. Countdown ---- */
const TARGET = new Date('2027-09-04T12:00:00').getTime();
const cd = {
  d: document.getElementById('cd-days'),
  h: document.getElementById('cd-hours'),
  m: document.getElementById('cd-min'),
  s: document.getElementById('cd-sec'),
};
const pad = n => String(n).padStart(2, '0');
function tick() {
  const diff = TARGET - Date.now();
  if (diff <= 0) { cd.d.textContent = cd.h.textContent = cd.m.textContent = cd.s.textContent = '00'; return; }
  const s = Math.floor(diff / 1000);
  cd.d.textContent = pad(Math.floor(s / 86400));
  cd.h.textContent = pad(Math.floor((s % 86400) / 3600));
  cd.m.textContent = pad(Math.floor((s % 3600) / 60));
  cd.s.textContent = pad(s % 60);
}
tick();
setInterval(tick, 1000);

/* ---- 4. Nav ---- */
const nav = document.getElementById('nav');
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
const navOverlay = document.getElementById('navOverlay');

window.addEventListener('scroll', () => nav.classList.toggle('is-scrolled', window.scrollY > 40));

function setMenu(open) {
  navLinks.classList.toggle('is-open', open);
  navOverlay.classList.toggle('is-open', open);
  nav.classList.toggle('menu-open', open); // evita que el backdrop-filter rompa el panel fijo
  document.body.classList.toggle('menu-open', open); // oculta el botón fijo mientras el menú está abierto
  burger.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => setMenu(!navLinks.classList.contains('is-open')));
navOverlay.addEventListener('click', () => setMenu(false));
navLinks.addEventListener('click', e => { if (e.target.tagName === 'A') setMenu(false); });

/* ---- 5. FAQ ---- */
document.getElementById('accordion').addEventListener('click', e => {
  const q = e.target.closest('.acc__q');
  if (!q) return;
  const item = q.parentElement;
  const answer = item.querySelector('.acc__a');
  const open = item.classList.toggle('is-open');
  answer.style.maxHeight = open ? answer.scrollHeight + 'px' : null;
});

/* ---- 6. Galería + lightbox ----
   Las fotos viven en assets/img/gallery/ numeradas 01.jpg, 02.jpg, ...
   Para AGREGAR más: sube el archivo a esa carpeta y sube GALLERY_COUNT. */
const GALLERY_COUNT = 66;
const GALLERY = Array.from({ length: GALLERY_COUNT }, (_, i) =>
  `assets/img/gallery/${String(i + 1).padStart(2, '0')}.jpg`
);

const galleryGrid = document.getElementById('galleryGrid');
const galleryMore = document.getElementById('galleryMore');
const GALLERY_BATCH = 24; // cuántas se muestran por tanda (rendimiento)
let gShown = 0;

function gItem(src, i) {
  return `<button class="g-item" data-index="${i}" aria-label="Ver foto ${i + 1}">` +
    `<img src="${src}" alt="Foto del festival ${i + 1}" loading="lazy" decoding="async"></button>`;
}
function gShowMore() {
  if (!galleryGrid) return;
  const html = GALLERY.slice(gShown, gShown + GALLERY_BATCH)
    .map((src, k) => gItem(src, gShown + k)).join('');
  galleryGrid.insertAdjacentHTML('beforeend', html);
  gShown = Math.min(gShown + GALLERY_BATCH, GALLERY.length);
  if (galleryMore) {
    const left = GALLERY.length - gShown;
    galleryMore.hidden = left <= 0;
    galleryMore.textContent = `Ver más fotos (${left} restantes)`;
  }
}
if (galleryGrid) gShowMore();
if (galleryMore) galleryMore.addEventListener('click', gShowMore);

// Scroll infinito: al acercarse al final, carga la siguiente tanda sola
if (galleryGrid && 'IntersectionObserver' in window) {
  const sentinel = galleryMore ? galleryMore.parentElement : null;
  if (sentinel) {
    const gio = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting && gShown < GALLERY.length) gShowMore(); });
    }, { rootMargin: '500px 0px' });
    gio.observe(sentinel);
  }
}

const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCounter = document.getElementById('lbCounter');
let lbIndex = 0;

function lbShow(i) {
  lbIndex = (i + GALLERY.length) % GALLERY.length;
  lbImg.src = GALLERY[lbIndex];
  lbCounter.textContent = `${lbIndex + 1} / ${GALLERY.length}`;
}
function lbOpen(i) {
  lbShow(i);
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function lbClose() {
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

if (galleryGrid) {
  galleryGrid.addEventListener('click', e => {
    const item = e.target.closest('.g-item');
    if (item) lbOpen(Number(item.dataset.index));
  });
  document.getElementById('lbClose').addEventListener('click', lbClose);
  document.getElementById('lbPrev').addEventListener('click', () => lbShow(lbIndex - 1));
  document.getElementById('lbNext').addEventListener('click', () => lbShow(lbIndex + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) lbClose(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') lbClose();
    else if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
    else if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
  });
  // Swipe en móvil
  let touchX = null;
  lightbox.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) lbShow(dx < 0 ? lbIndex + 1 : lbIndex - 1);
    touchX = null;
  }, { passive: true });
}

/* ---- 7. Reveal on scroll ---- */
const toReveal = document.querySelectorAll('.section__head, .info-card, .exp-card, .ticket, .countdown');
toReveal.forEach(el => el.setAttribute('data-reveal', ''));
const io = new IntersectionObserver((entries) => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
}, { threshold: 0.12 });
toReveal.forEach(el => io.observe(el));

/* ---- 8. Botón fijo de compra (móvil): aparece al bajar del hero, se oculta en Entradas ---- */
const buySticky = document.querySelector('.buy-sticky');
const heroEl = document.getElementById('inicio');
const ticketsEl = document.getElementById('entradas');
const footerEl = document.getElementById('contacto');
function inView(el, margin = 0) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight * (1 - margin) && r.bottom > 0;
}
function toggleBuy() {
  if (!buySticky) return;
  const pastHero = window.scrollY > (heroEl ? heroEl.offsetHeight * 0.6 : 500);
  // Se oculta cuando Entradas o el footer (que ya tienen botón) están a la vista
  const hide = inView(ticketsEl) || inView(footerEl, 0.12);
  buySticky.classList.toggle('is-shown', pastHero && !hide);
}
window.addEventListener('scroll', toggleBuy, { passive: true });
window.addEventListener('resize', toggleBuy);
toggleBuy();

/* ---- 9. Capa VHS: video de fondo + intro + timecode de cámara ---- */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Video de fondo del hero: se carga DESPUÉS de que la página esté lista
// (mientras tanto se ve el póster) para que el sitio abra rápido.
// Se reproduce SIEMPRE, incluso con "reducir movimiento"/efectos desactivados,
// y si el navegador bloquea el autoplay, arranca al primer gesto del usuario.
const heroVideo = document.getElementById('heroVideo');
if (heroVideo) {
  let started = false;
  const gestures = ['pointerdown', 'touchstart', 'keydown', 'scroll', 'click'];
  const playOnGesture = () => {
    heroVideo.play().catch(() => {});
    gestures.forEach(ev => window.removeEventListener(ev, playOnGesture));
  };
  const tryPlay = () => {
    const pr = heroVideo.play();
    if (pr && pr.catch) pr.catch(() => {
      // autoplay bloqueado: reintentar en cuanto el usuario interactúe
      gestures.forEach(ev => window.addEventListener(ev, playOnGesture, { passive: true }));
    });
  };
  const startVideo = () => {
    if (started) return;
    started = true;
    if (heroVideo.dataset.src && !heroVideo.getAttribute('src')) {
      heroVideo.setAttribute('src', heroVideo.dataset.src);
    }
    heroVideo.load();
    heroVideo.addEventListener('canplay', tryPlay, { once: true });
    heroVideo.addEventListener('loadeddata', tryPlay, { once: true });
    tryPlay();
  };
  if (document.readyState === 'complete') startVideo();
  else window.addEventListener('load', startVideo, { once: true });
  // Respaldo: si por algún motivo 'load' no dispara, arranca igual
  setTimeout(startVideo, 3000);
}

// Fondos de foto en secciones: se cargan al acercarse (no frenan la carga inicial)
const bgSections = document.querySelectorAll('.section--bg[data-bg]');
if (bgSections.length) {
  const applyBg = (el) => {
    const abs = new URL(el.dataset.bg, document.baseURI).href; // URL absoluta (evita resolución relativa al CSS)
    el.style.setProperty('--sec-img', `url("${abs}")`);
    const img = new Image();
    img.onload = img.onerror = () => el.classList.add('bg-ready');
    img.src = abs;
  };
  if ('IntersectionObserver' in window) {
    const bgio = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => { if (en.isIntersecting) { applyBg(en.target); obs.unobserve(en.target); } });
    }, { rootMargin: '300px 0px' });
    bgSections.forEach(s => bgio.observe(s));
  } else {
    bgSections.forEach(applyBg);
  }
}

// Intro VHS "prender la cinta": se retira tras la animación
const vhsIntro = document.getElementById('vhsIntro');
if (vhsIntro) {
  if (reducedMotion) vhsIntro.classList.add('is-done');
  else setTimeout(() => vhsIntro.classList.add('is-done'), 1600);
}

// Timecode de cámara (corre desde que carga la página)
const vhsTC = document.getElementById('vhsTC');
if (vhsTC) {
  const start = Date.now();
  const renderTC = () => {
    const t = Math.floor((Date.now() - start) / 1000);
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    vhsTC.textContent = `${h}:${pad(m)}:${pad(t % 60)}`;
  };
  renderTC();
  setInterval(renderTC, 1000);
}
