// Comportamenti leggeri, attivi subito. Il movimento pesante (GSAP, Lenis) arriva dopo il caricamento.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Testata: sfondo dopo la prima schermata, si nasconde scendendo e ricompare risalendo */
const hdr = document.querySelector<HTMLElement>('[data-hdr]');
const dock = document.querySelector<HTMLElement>('[data-dock]');
const menu = document.getElementById('menu');
let lastY = 0;
let ticking = false;
let dockBlocked = false;

function onScroll() {
  const y = window.scrollY;
  const vh = window.innerHeight;
  if (hdr) {
    hdr.toggleAttribute('data-scrolled', y > 40);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (goingDown && y > vh * 0.6) hdr.setAttribute('data-hidden', '');
    else if (goingUp || y < vh * 0.6) hdr.removeAttribute('data-hidden');
  }
  if (dock) dock.toggleAttribute('data-show', y > vh * 0.7 && !dockBlocked);
  lastY = y;
  ticking = false;
}
window.addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true },
);
requestAnimationFrame(onScroll); // dopo il primo disegno, senza forzare il calcolo del layout

/* La barra in basso sparisce quando il modulo o il footer sono a schermo */
if (dock) {
  const blockers = document.querySelectorAll('[data-dock-hide], [data-footer]');
  const visible = new Set<Element>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
      dockBlocked = visible.size > 0;
      onScroll();
    },
    { rootMargin: '0px 0px -15% 0px' },
  );
  blockers.forEach((b) => io.observe(b));
}

/* Il menu si chiude quando si sceglie una voce */
menu?.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a')) (menu as HTMLElement & { hidePopover(): void }).hidePopover();
});

/* Video caricati solo vicino allo schermo, in pausa quando escono */
const videos = document.querySelectorAll<HTMLVideoElement>('video[data-lazy-video]');
function loadVideo(v: HTMLVideoElement) {
  if (v.dataset.loaded) return;
  v.querySelectorAll<HTMLSourceElement>('source[data-src]').forEach((s) => {
    s.src = s.dataset.src!;
  });
  v.dataset.loaded = '1';
  v.addEventListener('playing', () => v.setAttribute('data-playing', ''), { once: true });
  v.load();
}
const vio = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) {
        if (reduce.matches) continue; // con movimento ridotto restano le immagini ferme
        loadVideo(v);
        v.play().catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    }
  },
  { rootMargin: '25% 0px' },
);
videos.forEach((v) => vio.observe(v));

/* Video della hero: parte dopo il caricamento, per non rallentare il primo disegno */
const hero = document.querySelector<HTMLVideoElement>('[data-hero-video]');
function startHero() {
  if (!hero || reduce.matches) return;
  const mobile = window.matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
  const base = mobile ? hero.dataset.mobile : hero.dataset.desktop;
  hero.innerHTML = `<source src="${base}.webm" type="video/webm"><source src="${base}.mp4" type="video/mp4">`;
  hero.load();
  hero.addEventListener('playing', () => hero.closest('[data-hero]')?.setAttribute('data-playing', ''), { once: true });
  hero.play().catch(() => {});
}

/* Comparse al primo scorrimento */
const rio = new IntersectionObserver(
  (entries) => {
    for (const e of entries)
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        rio.unobserve(e.target);
      }
  },
  { rootMargin: '0px 0px -10% 0px' },
);
document.querySelectorAll('[data-reveal]').forEach((el) => rio.observe(el));

/* Dopo il caricamento: video hero. Il movimento avanzato si carica alla prima interazione
   (scorrimento, mouse, tocco, tastiera): chi guarda e basta non paga nulla. */
function afterLoad() {
  startHero();
  if (reduce.matches) return;
  const events = ['scroll', 'wheel', 'pointermove', 'pointerdown', 'touchstart', 'keydown'];
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    events.forEach((e) => window.removeEventListener(e, go));
    import('./motion').then((m) => m.init());
  };
  events.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }));
  // Se la pagina è già stata scorsa (ricarica a metà pagina) parte subito
  if (window.scrollY > 0) go();
}
if (document.readyState === 'complete') afterLoad();
else window.addEventListener('load', afterLoad, { once: true });
