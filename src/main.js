import './style.css';
import 'swiper/css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitType from 'split-type';
import Swiper from 'swiper';
import { Navigation, Autoplay, Keyboard, A11y } from 'swiper/modules';
import { renderTestimonials } from './testimonials.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const EASE = { in: 'expo.out', move: 'power3.inOut' };

document.documentElement.classList.add('is-loading');
renderTestimonials($('[data-testi-cards]'));

/* ------------------------------------------------ smooth scroll */
const lenis = new Lenis({ lerp: reduce ? 1 : 0.1, smoothWheel: !reduce });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return e.preventDefault();
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    lenis.scrollTo(target, { duration: 1.4 });
  }),
);

/* ------------------------------------------------ nav: hide on scroll down */
const nav = $('[data-nav]');
lenis.on('scroll', ({ scroll, direction }) => {
  nav.classList.toggle('is-scrolled', scroll > 40);
  nav.classList.toggle('is-hidden', direction === 1 && scroll > 240);
});

/* ------------------------------------------------ text splitting helpers */
function maskEach(els, cls = 'mask-inline') {
  els.forEach((el) => {
    const w = document.createElement('span');
    w.className = cls;
    el.parentNode.insertBefore(w, el);
    w.appendChild(el);
  });
}
// Keeps one continuous vertical gradient across split lines.
function syncLineGradient(h2, lines) {
  const top = h2.getBoundingClientRect().top;
  const h = h2.getBoundingClientRect().height;
  lines.forEach((l) => {
    l.style.backgroundSize = `100% ${h}px`;
    l.style.backgroundPosition = `0 ${top - l.getBoundingClientRect().top}px`;
  });
}
const splitChars = (el) => {
  const s = new SplitType(el, { types: 'chars', tagName: 'span' });
  maskEach(s.chars);
  return s.chars;
};

/* ------------------------------------------------ cursor */
function initCursor() {
  if (!finePointer) return;
  document.body.classList.add('has-cursor');
  const c = $('.cursor');
  const label = $('.cursor__label');
  const xTo = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3' });
  window.addEventListener('pointermove', (e) => {
    gsap.set(c, { opacity: 1 });
    xTo(e.clientX);
    yTo(e.clientY);
  });
  document.addEventListener('pointerleave', () => gsap.to(c, { opacity: 0 }));
  $$('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => { label.textContent = el.dataset.cursor; c.classList.add('is-big'); });
    el.addEventListener('pointerleave', () => c.classList.remove('is-big'));
  });
}

/* ------------------------------------------------ tilt + magnetic */
function initTilt() {
  if (!finePointer || reduce) return;
  $$('[data-tilt]').forEach((el) => {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 12);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
  $$('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3);
      y((e.clientY - r.top - r.height / 2) * 0.3);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

/* ------------------------------------------------ counters */
function counter(el, { duration = 1.2, delay = 0 } = {}) {
  const end = parseFloat(el.dataset.counter);
  const dec = parseInt(el.dataset.decimals || '0', 10);
  const o = { v: 0 };
  el.textContent = (0).toFixed(dec);
  return gsap.to(o, { v: end, duration, delay, ease: 'power2.out', onUpdate: () => (el.textContent = o.v.toFixed(dec)) });
}

/* ------------------------------------------------ sliders */
let advSwiper, testiSwiper;
function initSliders() {
  advSwiper = new Swiper('[data-adv-slider]', {
    modules: [Navigation, A11y],
    slidesPerView: 'auto',
    spaceBetween: 2 * rem(),
    loop: true,
    speed: 900,
    navigation: { prevEl: '[data-adv-prev]', nextEl: '[data-adv-next]' },
  });
  testiSwiper = new Swiper('[data-testi-slider]', {
    modules: [Navigation, Autoplay, Keyboard, A11y],
    slidesPerView: 'auto',
    centeredSlides: true,
    spaceBetween: 2 * rem(),
    breakpoints: { 901: { slidesPerView: 3 } }, // desktop shows exactly three cards, like Figma
    loop: true,
    speed: 700,
    grabCursor: !finePointer,
    keyboard: { enabled: true },
    autoplay: reduce ? false : { delay: 5000, pauseOnMouseEnter: true, disableOnInteraction: false },
    navigation: { prevEl: '[data-testi-prev]', nextEl: '[data-testi-next]' },
  });
  window.addEventListener('resize', () => {
    [advSwiper, testiSwiper].forEach((s) => { s.params.spaceBetween = 2 * rem(); s.update(); });
  });
}

/* ------------------------------------------------ preloader */
function preload() {
  const count = $('[data-count]');
  const bar = $('.preloader__bar i');
  const o = { v: 0 };
  const imgs = [$('.hero__speaker'), $('.hero__waves')];
  const ready = Promise.all([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    ...imgs.map((i) => (i.complete ? Promise.resolve() : new Promise((r) => { i.onload = i.onerror = r; }))),
  ]);
  return new Promise((resolve) => {
    const tl = gsap.timeline();
    tl.to(o, { v: 82, duration: reduce ? 0.2 : 1.4, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(o.v); gsap.set(bar, { scaleX: o.v / 100 }); } });
    ready.then(() => {
      tl.to(o, { v: 100, duration: reduce ? 0.1 : 0.5, ease: 'power2.out', onUpdate: () => { count.textContent = Math.round(o.v); gsap.set(bar, { scaleX: o.v / 100 }); } })
        .to('.preloader', reduce ? { opacity: 0, duration: 0.4 } : { yPercent: -100, duration: 1.0, ease: EASE.move })
        .add(resolve, reduce ? '-=0.2' : '-=0.55')
        .set('.preloader', { display: 'none' });
    });
  });
}

/* ------------------------------------------------ HERO */
let heroChars = [];
let heroLive = false;
function heroIntro() {
  const tl = gsap.timeline({ defaults: { ease: EASE.in } });
  tl.from(heroChars, { yPercent: 110, duration: 1.2, stagger: 0.04 }, 0)
    // waves.png already contains the speaker, so both layers must stay aligned: fade them in together
    .from(['[data-hero-speaker]', '.hero__waves'], { filter: 'blur(10px)', opacity: 0, duration: 1.5 }, 0)
    .from('.hero__glow', { opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
    .from('.nav__inner', { y: -30, opacity: 0, duration: 1 }, 0.3)
    .fromTo('.hero__hotspot img', { clipPath: 'inset(0% 100% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power2.out' }, 0.6)
    .from('.hotspot__pulse', { opacity: 0, duration: 0.4 }, 0.6)
    .from('[data-hero-card]', { y: 40, opacity: 0, duration: 1 }, 1.2)
    .from('[data-hero-reviews] > *', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 1.0)
    // once the letters have risen they start reacting to the cursor (the masks have headroom in CSS)
    .add(() => { heroLive = true; }, 1.7);
  return tl;
}

function heroScroll() {
  const hero = $('[data-hero]');
  // parallax while scrolling through the hero
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } })
    .to(['[data-hero-speaker]', '.hero__waves'], { y: () => hero.offsetHeight * 0.14, ease: 'none' }, 0)
    .to('[data-hero-title]', { opacity: 0.15, letterSpacing: '1.2rem', ease: 'none' }, 0);

  // mouse parallax
  if (finePointer) {
    const sx = gsap.quickTo('.hero__speaker', 'x', { duration: 1, ease: 'power3' });
    const sy = gsap.quickTo('.hero__speaker', 'y', { duration: 1, ease: 'power3' });
    // the waves layer moves by the same pixels (as a percent, since its y is used by the scroll parallax)
    const waves = $('.hero__waves');
    const wx = gsap.quickTo(waves, 'xPercent', { duration: 1, ease: 'power3' });
    const wy = gsap.quickTo(waves, 'yPercent', { duration: 1, ease: 'power3' });
    const tx = gsap.quickTo('[data-hero-title]', 'x', { duration: 1.2, ease: 'power3' });
    hero.addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5;
      const ny = e.clientY / innerHeight - 0.5;
      sx(nx * 24); sy(ny * 16); tx(nx * -12);
      wx((nx * 24 * 100) / waves.offsetWidth); wy((ny * 16 * 100) / waves.offsetHeight);
    });
  }
  $('[data-hotspot]').addEventListener('click', () => lenis.scrollTo('#showcase', { duration: 1.6 }));
  heroCursor();
}

// Hero cursor: a soft light follows the pointer, and the "Amplified" letters near it lift and brighten.
function heroCursor() {
  if (!finePointer) return;
  const hero = $('[data-hero]');
  const spot = $('[data-hero-spot]');
  const sx = gsap.quickTo(spot, 'x', { duration: 0.9, ease: 'power3' });
  const sy = gsap.quickTo(spot, 'y', { duration: 0.9, ease: 'power3' });
  const letters = heroChars.map((c) => {
    const l = { el: c, b: { v: 1 }, y: gsap.quickTo(c, 'y', { duration: 0.7, ease: 'power3' }) };
    l.bTo = gsap.quickTo(l.b, 'v', { duration: 0.7, ease: 'power3', onUpdate: () => (c.style.filter = `brightness(${l.b.v.toFixed(3)})`) });
    return l;
  });
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    sx(e.clientX - r.left);
    sy(e.clientY - r.top);
    gsap.to(spot, { opacity: 1, duration: 0.6, overwrite: 'auto' });
    if (!heroLive) return;
    const reach = 22 * rem();
    letters.forEach((l) => {
      const b = l.el.parentNode.getBoundingClientRect(); // the wrapper is not moved by this effect
      const d = Math.hypot(b.left + b.width / 2 - e.clientX, b.top + b.height / 2 - e.clientY);
      const k = Math.max(0, 1 - d / reach);
      const t = k * k * (3 - 2 * k);
      l.y(-t * 2.4 * rem());
      l.bTo(1 + t * 0.35);
    });
  });
  hero.addEventListener('pointerleave', () => {
    gsap.to(spot, { opacity: 0, duration: 0.8, overwrite: 'auto' });
    letters.forEach((l) => { l.y(0); l.bTo(1); });
  });
}

/* ------------------------------------------------ T1: hero -> advantages */
function t1(mm) {
  mm.add('(min-width: 901px)', () => {
    const hero = $('[data-hero]');
    ScrollTrigger.create({
      trigger: hero, start: 'bottom bottom', end: () => '+=' + innerHeight, pin: true, pinSpacing: false,
    });
    gsap.to('[data-hero-shade]', {
      opacity: 0.6, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'bottom bottom', end: () => '+=' + innerHeight, scrub: true },
    });
  });
  gsap.fromTo('[data-adv]',
    { clipPath: 'inset(6% 3% 0% 3% round 4rem)' },
    { clipPath: 'inset(0% 0% 0% 0% round 0rem)', ease: 'none', scrollTrigger: { trigger: '[data-adv]', start: 'top bottom', end: 'top 15%', scrub: 1 } });
}

/* ------------------------------------------------ ADVANTAGES */
function splitLines(h2) {
  const s = new SplitType(h2, { types: 'lines', tagName: 'span' });
  s.lines.forEach((l) => (l.style.display = 'block'));
  maskEach(s.lines, 'mask');
  syncLineGradient(h2, s.lines);
  return s.lines;
}

function advSection() {
  const sec = $('[data-adv]');
  const lines = splitLines($('[data-lines]', sec));
  gsap.from(lines, { yPercent: 100, filter: 'blur(8px)', duration: 1, stagger: 0.1, ease: EASE.in, scrollTrigger: { trigger: sec, start: 'top 80%' } });
  $$('[data-fade]', sec).forEach((el) =>
    gsap.from(el, { y: 30, opacity: 0, duration: 0.8, ease: EASE.in, scrollTrigger: { trigger: el, start: 'top 85%' } }),
  );

  const cards = $$('[data-card-reveal]', sec);
  const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-adv-slider]', start: 'top 75%' } });
  tl.fromTo(cards, { clipPath: 'inset(100% 0% 0% 0% round 2rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 2rem)', duration: 1, stagger: 0.12, ease: 'power3.out' })
    .from(cards.map((c) => $('.adv-card__glow', c)), { scaleY: 0.5, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'power2.out' }, 0.2)
    .from(cards.map((c) => $('.adv-card__panel', c)), { y: 40, opacity: 0, duration: 0.9, stagger: 0.12, ease: EASE.in }, 0.35)
    .fromTo('.adv-card__hotspot.draw', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power2.out' }, 0.7)
    .fromTo('.adv-card__hs2.draw-rev', { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power2.out' }, 0.8);
  tl.from(cards.map((c) => $('.adv-card__btn', c)), { scale: 0, rotation: -90, duration: 0.8, stagger: 0.12, ease: 'back.out(1.7)' }, 0.5)
    .from('.adv__nav .round-btn', { scale: 0.6, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(1.7)' }, 0.6);
  $$('[data-counter]', sec).forEach((el, i) => tl.add(counter(el), 0.4 + i * 0.12));

  // T2: the advantages content drifts up and dims as the testimonials scroll over it
  gsap.to([$('.adv__head', sec), $('[data-adv-slider]', sec), $('.adv__foot', sec)], {
    yPercent: -12, opacity: 0.35, ease: 'none',
    scrollTrigger: { trigger: '[data-testi]', start: 'top 85%', end: 'top 15%', scrub: true },
  });

  // speakers rotate gently with scroll
  $$('[data-adv-rotate]', sec).forEach((img, i) =>
    gsap.fromTo(img, { '--r': i % 2 ? '4deg' : '-4deg', '--ty': '4%' }, {
      '--r': i % 2 ? '-4deg' : '4deg', '--ty': '-8%', ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true },
    }),
  );
}

/* ------------------------------------------------ T2 + TESTIMONIALS */
function testiSection(mm) {
  const sec = $('[data-testi]');
  const tiles = $$('.tiles i', sec);
  gsap.from(tiles, { opacity: 0, duration: 0.6, ease: 'power2.out', stagger: { each: 0.05, from: 'random' }, scrollTrigger: { trigger: sec, start: 'top 70%' } });

  const words = new SplitType($('[data-words]', sec), { types: 'words', tagName: 'span' }).words;
  maskEach(words);
  gsap.from(words, { yPercent: 110, filter: 'blur(8px)', duration: 1, stagger: 0.09, ease: EASE.in, delay: 0.2, scrollTrigger: { trigger: sec, start: 'top 70%' } });

  mm.add('(max-width: 900px)', () => {
    gsap.from($$('.swiper-slide', sec), { x: 60, opacity: 0, duration: 0.8, stagger: 0.12, ease: EASE.in, scrollTrigger: { trigger: '[data-testi-slider]', start: 'top 80%' } });
  });
  // desktop: only the centre card at first; scrolling slides the left and right cards out from behind it
  mm.add('(min-width: 901px)', () => {
    const hold = (on) => {
      testiSwiper.allowTouchMove = !on;
      if (!testiSwiper.autoplay) return;
      if (on) testiSwiper.autoplay.stop(); else testiSwiper.autoplay.start();
    };
    hold(true);
    gsap.from('[data-testi] .swiper-slide-active', { y: 50, opacity: 0, duration: 1, ease: EASE.in, clearProps: 'transform,opacity', scrollTrigger: { trigger: '[data-testi-slider]', start: 'top 85%' } });
    gsap.timeline({
      scrollTrigger: {
        trigger: sec, start: 'center center', end: '+=70%', pin: true, scrub: 1,
        onLeave: () => hold(false), onEnterBack: () => hold(true),
      },
    })
      .fromTo(sec, { '--spread': 0 }, { '--spread': 1, ease: 'power2.inOut', duration: 1 })
      .to({}, { duration: 0.15 });
    return () => { sec.style.removeProperty('--spread'); hold(false); };
  });
  gsap.from('.testi__nav', { y: 20, opacity: 0, duration: 0.6, scrollTrigger: { trigger: '.testi__nav', start: 'top 95%' } });

  // tile spotlight under the cursor
  if (finePointer) {
    sec.addEventListener('pointermove', (e) => {
      tiles.forEach((t) => {
        const r = t.getBoundingClientRect();
        t.style.setProperty('--mx', `${e.clientX - r.left}px`);
        t.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }
}

/* ------------------------------------------------ T3 + GREEN SHOWCASE + T4 */
function showSection(mm) {
  const sec = $('[data-show]');
  const stage = $('[data-show-stage]', sec);
  const freq = $('[data-show-freq]', sec);
  const batt = $('[data-show-battery]', sec);
  const wave = $('.wave path', sec);
  const len = wave.getTotalLength();
  gsap.set(wave, { strokeDasharray: len, strokeDashoffset: len });

  // the green panel stays full size, as in Figma (no grow/shrink on scroll)

  const counters = $$('[data-counter]', freq);
  const battNum = $('[data-counter]', batt);
  const countTo = (el) => {
    const o = { v: 0 };
    return { o, end: parseFloat(el.dataset.counter), el };
  };
  const cs = [...counters, battNum].map(countTo);

  mm.add('(min-width: 901px)', () => {
    // entry: the green panel washes in from the bottom (soft mask, no scaling), then the content settles,
    // so the section already matches Figma by the time it reaches the top of the screen
    const panel = $('[data-show-panel]', sec);
    const count = (c) => ({ v: c.end, onUpdate: () => (c.el.textContent = Math.round(c.o.v)) });
    const enter = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: stage, start: 'top 85%', end: 'top top', scrub: 1 },
    });
    enter.fromTo(panel, { '--reveal': '-30%' }, { '--reveal': '100%', duration: 0.6 }, 0)
      .from('[data-show-title]', { opacity: 0, y: 80, duration: 0.45 }, 0.15)
      .from('[data-show-speakers]', { opacity: 0, y: 140, duration: 0.5 }, 0.2)
      .fromTo('[data-show-hotspot]', { clipPath: 'inset(0% 100% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.2 }, 0.55)
      .from(freq, { x: 80, opacity: 0, duration: 0.25, ease: 'power2.out' }, 0.6)
      .to(cs[0].o, { ...count(cs[0]), duration: 0.3 }, 0.62)
      .to(cs[1].o, { ...count(cs[1]), duration: 0.3 }, 0.62)
      .to(wave, { strokeDashoffset: 0, duration: 0.3, ease: 'power2.inOut' }, 0.68)
      .from(batt, { x: -80, opacity: 0, duration: 0.25, ease: 'power2.out' }, 0.7)
      .fromTo('[data-battery]', { scaleX: 0 }, { scaleX: 1, duration: 0.25 }, 0.75)
      .to(cs[2].o, { ...count(cs[2]), duration: 0.25 }, 0.75);

    // pinned: only a gentle parallax on the speakers and title
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: stage,
        start: () => (stage.offsetHeight > innerHeight ? 'bottom bottom' : 'top top'),
        end: '+=100%', pin: true, scrub: 1,
      },
    })
      .fromTo('[data-show-speakers]', { rotation: -4, xPercent: -2 }, { rotation: 6, xPercent: 3, scale: 1.03, duration: 1 }, 0)
      .fromTo('[data-show-title]', { yPercent: 0 }, { yPercent: -15, duration: 1 }, 0);
    return () => cs.forEach((c) => (c.el.textContent = c.end));
  });
  mm.add('(max-width: 900px)', () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top 60%' } });
    tl.from('[data-show-speakers]', { y: 60, opacity: 0, rotation: -6, duration: 1.2, ease: EASE.in })
      .from(freq, { y: 40, opacity: 0, duration: 0.8, ease: EASE.in }, 0.3)
      .to(wave, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0.5)
      .from(batt, { y: 40, opacity: 0, duration: 0.8, ease: EASE.in }, 0.5)
      .fromTo('[data-battery]', { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0.8);
  });
}

/* ------------------------------------------------ PARTNERS (pinned feature list) */
const FEATURES = [
  { title: 'Sound Performance', value: '60Hz – 20kHz', desc: 'Powerful lows and sharp details for an engaging sound experience.' },
  { title: 'Battery Life', value: 'Up to 42 hrs', desc: 'All-day playback with fast USB-C charging: 10 minutes gives you 3 hours.' },
  { title: 'Built To Last', value: 'IP67 rated', desc: 'Dust-tight and waterproof, wrapped in a tough fabric shell made for the outdoors.' },
  { title: 'Connectivity', value: 'Bluetooth 5.3', desc: 'Stable range up to 40 m, multipoint pairing and stereo linking for two speakers.' },
];

function partnersSection(mm) {
  const sec = $('[data-partners]');
  const stage = $('.partners__stage', sec);
  const items = $$('[data-step]', sec);
  const card = $('[data-feature-card]', sec);
  const body = $('[data-feature-body]', sec);
  const fTitle = $('[data-f-title]', sec);
  const fValue = $('[data-f-value]', sec);
  const fDesc = $('[data-f-desc]', sec);
  let current = 0;
  let st = null;

  // the product behind the list changes with the feature: the old one zooms past and blurs out, the new one settles in
  const layers = [$('[data-tower]', sec), ...$$('[data-obj]', sec)];
  function swapObject(from, to) {
    gsap.to(layers[from], { autoAlpha: 0, scale: 1.12, filter: 'blur(14px)', duration: 0.7, ease: 'power2.in', overwrite: 'auto' });
    gsap.fromTo(layers[to],
      { autoAlpha: 0, scale: 0.86, filter: 'blur(14px)' },
      { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 1.1, delay: 0.15, ease: 'power3.out', overwrite: 'auto' });
  }

  function setFeature(i) {
    if (i === current) return;
    swapObject(current, i);
    current = i;
    items.forEach((b, j) => b.classList.toggle('is-active', j === i));
    gsap.timeline({ overwrite: true })
      .to(body.children, { opacity: 0, y: -12, filter: 'blur(6px)', duration: 0.2, ease: 'power2.in', stagger: 0.03 })
      .add(() => {
        fTitle.textContent = FEATURES[i].title;
        fValue.textContent = FEATURES[i].value;
        fDesc.textContent = FEATURES[i].desc;
        card.classList.remove('is-pulse'); void card.offsetWidth; card.classList.add('is-pulse');
      })
      .fromTo(body.children, { opacity: 0, y: 12, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.45, ease: 'power3.out', stagger: 0.05 });
  }

  items.forEach((b) =>
    b.addEventListener('click', () => {
      const i = +b.dataset.step;
      if (st) lenis.scrollTo(st.start + (st.end - st.start) * ((i + 0.5) / FEATURES.length), { duration: 1.2 });
      else setFeature(i);
    }),
  );

  const lines = splitLines($('[data-lines]', sec));
  gsap.from(lines, { yPercent: 100, filter: 'blur(8px)', duration: 1, stagger: 0.1, ease: EASE.in, scrollTrigger: { trigger: sec, start: 'top 70%' } });
  gsap.from('.features', { y: 30, opacity: 0, duration: 0.8, ease: EASE.in, scrollTrigger: { trigger: sec, start: 'top 55%' } });

  // T4: the light strip switches on from the bottom up
  gsap.fromTo('[data-strip]', { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 90%', end: 'top 10%', scrub: 1 } });
  gsap.from('[data-tower]', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });

  mm.add('(min-width: 901px)', () => {
    gsap.set(card, { opacity: 1 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 45%' } });
    tl.fromTo('.partners__hotspot', { clipPath: 'inset(0% 100% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power2.out' })
      .from(card, { x: 60, opacity: 0, duration: 0.8, ease: EASE.in }, 0.3);

    st = ScrollTrigger.create({
      trigger: stage, pin: true, start: () => (stage.offsetHeight > innerHeight ? 'bottom bottom' : 'top top'), end: '+=300%',
      onUpdate: (self) => setFeature(Math.min(FEATURES.length - 1, Math.floor(self.progress * FEATURES.length))),
    });
    gsap.to('[data-tower]', { rotation: 1.5, y: '-3rem', ease: 'none', scrollTrigger: { trigger: stage, start: () => st.start, end: () => st.end, scrub: true } });
    gsap.fromTo('[data-features-progress]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: stage, start: () => st.start, end: () => st.end, scrub: true } });
    // the title would sit cut off at the top while the stage is pinned, so it lifts away as the pin begins
    gsap.to($('[data-lines]', sec), {
      autoAlpha: 0, y: '-6rem', filter: 'blur(6px)', ease: 'none',
      scrollTrigger: { trigger: stage, start: () => st.start - innerHeight * 0.1, end: () => st.start + innerHeight * 0.12, scrub: true },
    });
    return () => { st = null; };
  });
  mm.add('(max-width: 900px)', () => {
    gsap.from(card, { y: 40, opacity: 0, duration: 0.8, ease: EASE.in, scrollTrigger: { trigger: card, start: 'top 90%' } });
  });
}

/* ------------------------------------------------ T5 + FOOTER */
function footerSection() {
  const footer = $('[data-footer]');
  // the footer scrolls in normally (no curtain overlap); the partners section fades into it

  const chars = splitChars($('[data-footer-word]'));
  gsap.fromTo(chars, { yPercent: 100 }, { yPercent: 0, stagger: 0.04, ease: 'none', scrollTrigger: { trigger: footer, start: 'top 60%', end: 'bottom bottom', scrub: 1 } });
  gsap.fromTo('[data-footer-glow]', { scale: 0.6, opacity: 0.3 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: footer, start: 'top 60%', end: 'bottom bottom', scrub: 1 } });
  // the glow's bright edge follows the cursor horizontally (the gradient's dark centre moves the other way)
  if (finePointer) {
    const glow = $('[data-footer-glow]');
    const g = { x: 50 };
    const gx = gsap.quickTo(g, 'x', { duration: 1.2, ease: 'power3', onUpdate: () => glow.style.setProperty('--gx', `${g.x}%`) });
    footer.addEventListener('pointermove', (e) => {
      const r = glow.getBoundingClientRect();
      gx(100 - gsap.utils.clamp(36, 64, ((e.clientX - r.left) / r.width) * 100));
    });
    footer.addEventListener('pointerleave', () => gx(50));
  }
  gsap.from('[data-credit] > * > *', { y: 24, opacity: 0, duration: 0.8, stagger: 0.06, ease: EASE.in, scrollTrigger: { trigger: '[data-credit]', start: 'top 95%' } });
  gsap.from('[data-col], .footer__legal, .socials', { y: 30, opacity: 0, duration: 0.8, stagger: 0.08, ease: EASE.in, scrollTrigger: { trigger: footer, start: 'top 85%' } });
}

function initNewsletter() {
  const form = $('[data-news]');
  const input = $('input', form);
  const msg = $('[data-news-msg]', form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (form.classList.contains('is-done')) return;
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    if (!ok) {
      form.classList.add('is-error');
      msg.textContent = 'Please enter a valid email address.';
      gsap.fromTo(form, { x: 0 }, { x: 6, duration: 0.067, ease: 'power1.inOut', repeat: 5, yoyo: true, clearProps: 'x' });
      input.focus();
      return;
    }
    form.classList.remove('is-error');
    form.classList.add('is-done');
    input.disabled = true;
    msg.textContent = 'Thank you! You are on the list.';
  });
  input.addEventListener('input', () => { form.classList.remove('is-error'); msg.textContent = ''; });
}

/* ------------------------------------------------ reduced motion: simple fades only */
function reducedMotion() {
  $$('section, footer [data-col], .footer__legal, .socials').forEach((el) =>
    gsap.from(el, { opacity: 0, duration: 0.4, scrollTrigger: { trigger: el, start: 'top 90%' } }),
  );
}

/* ------------------------------------------------ boot */
initSliders();
initCursor();
initTilt();
initNewsletter();

if (!reduce) {
  heroChars = splitChars($('[data-hero-title]'));
}
const intro = reduce ? null : heroIntro().pause();

preload().then(() => {
  document.documentElement.classList.remove('is-loading');
  lenis.start();
  if (reduce) { reducedMotion(); return; }
  intro.play();
  const mm = gsap.matchMedia();
  heroScroll();
  t1(mm);
  advSection();
  testiSection(mm);
  showSection(mm);
  partnersSection(mm);
  footerSection();
  ScrollTrigger.refresh();
});

window.addEventListener('load', () => ScrollTrigger.refresh());
