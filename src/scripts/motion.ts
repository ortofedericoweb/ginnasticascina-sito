// Movimento avanzato: caricato dopo la pagina, solo se il movimento non è ridotto.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export function init() {
  gsap.registerPlugin(ScrollTrigger);
  const expo = 'expo.out';

  /* Scorrimento morbido (solo puntatore fine: sui telefoni resta quello nativo) */
  if (window.matchMedia('(pointer: fine)').matches) {
    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -80 }, autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // Il menu a tutto schermo blocca lo scorrimento sotto
    document.getElementById('menu')?.addEventListener('toggle', (e) => {
      (e as ToggleEvent).newState === 'open' ? lenis.stop() : lenis.start();
    });
  }

  const mm = gsap.matchMedia();

  /* Hero: il video si avvicina e il testo si allontana mentre il pannello sale */
  const hero = document.querySelector('[data-hero]');
  if (hero) {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.rise', start: 'top bottom', end: 'top top', scrub: true },
    });
    tl.to('[data-hero-media]', { scale: 1.12, ease: 'none', duration: 1 }, 0)
      .to('.hero__content', { yPercent: -18, opacity: 0.2, ease: 'none', duration: 1 }, 0)
      // Bordo a gradini: le colonne crescono nella prima metà, la centrale più alta
      .fromTo(
        '[data-steps] i',
        { scaleY: 0 },
        { scaleY: (i: number) => [0.22, 0.6, 1, 0.6, 0.22][i] ?? 0.5, ease: 'power1.out', duration: 0.55 },
        0,
      );
  }

  /* P5: le parole si stirano entrando nello schermo */
  document.querySelectorAll<HTMLElement>('[data-stretch]').forEach((h) => {
    const words = h.querySelectorAll<HTMLElement>('.sw');
    words.forEach((w, i) => {
      gsap.fromTo(
        w,
        { fontStretch: '50%', fontWeight: 900 },
        {
          fontStretch: '150%',
          fontWeight: 700,
          ease: 'none',
          scrollTrigger: { trigger: w, start: 'top 95%', end: `top ${45 - i * 5}%`, scrub: 0.6 },
        },
      );
    });
  });

  /* P7: le card delle discipline scorrono a velocità diverse attorno al titolo fermo */
  mm.add('(min-width: 761px)', () => {
    document.querySelectorAll<HTMLElement>('.dcard[data-speed]').forEach((c) => {
      const s = parseFloat(c.dataset.speed || '0');
      gsap.fromTo(
        c,
        { y: () => window.innerHeight * s },
        {
          y: () => -window.innerHeight * s,
          ease: 'none',
          scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
        },
      );
    });
    // Il titolo delle discipline si rimpicciolisce e sfuma uscendo (su telefono il titolo non è fermo: resta com'è)
    gsap.fromTo(
      '.disc__title',
      { scale: 1.08 },
      {
        scale: 0.9,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: '.disc', start: 'top top', end: 'bottom bottom', scrub: true },
      },
    );
  });

  /* P6: la finestra sulla palestra si apre a tutto schermo */
  const gym = document.querySelector('[data-gym]');
  if (gym) {
    const frame = gym.querySelector('[data-gym-frame]');
    const text = gym.querySelector('[data-gym-text]');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: gym, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
    });
    tl.fromTo(
      frame,
      { clipPath: 'inset(22% 26% 22% 26% round 2rem)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0rem)', ease: 'power2.inOut', duration: 1 },
    )
      .fromTo(frame, { scale: 0.92 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo(text, { opacity: 0, y: 60 }, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.5 }, 0.55);
  }

  /* P4: le foto della nuvola galleggiano a profondità diverse */
  document.querySelectorAll<HTMLElement>('.cloud__ph').forEach((p, i) => {
    const depth = [0.35, 0.2, 0.45, 0.25, 0.55, 0.3, 0.15][i % 7];
    gsap.fromTo(
      p,
      { y: () => 220 * depth, rotate: `+=${i % 2 ? 4 : -4}` },
      {
        y: () => -220 * depth,
        rotate: `-=${i % 2 ? 4 : -4}`,
        ease: 'none',
        scrollTrigger: { trigger: '.cloud', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      },
    );
  });
  // Entrata delle foto: si posano una dopo l'altra
  gsap.from('.cloud__ph img', {
    scale: 1.25,
    opacity: 0,
    duration: 1.2,
    ease: expo,
    stagger: 0.06,
    scrollTrigger: { trigger: '.cloud', start: 'top 70%' },
  });

  /* Pile di card dei corsi (B5): la card coperta si rimpicciolisce */
  const stack = gsap.utils.toArray<HTMLElement>('[data-stack-card]');
  stack.forEach((card, i) => {
    const next = stack[i + 1];
    if (!next) return;
    // Partenza esplicita da brightness(1): da "none" GSAP partirebbe da brightness(0) e la card lampeggerebbe di nero
    gsap.fromTo(
      card.querySelector('[data-stack-inner]'),
      { scale: 1, filter: 'brightness(1)' },
      {
        scale: 0.92,
        filter: 'brightness(0.6)',
        ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true },
      },
    );
  });

  /* Media delle pagine corso: leggera parallasse */
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: -6 },
      { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });

  // Ricalcola dopo il caricamento dei font (le misure cambiano)
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
