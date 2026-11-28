// Community — header reveal, brand mark pop, cards stagger in, flip card
// (rotateY 180°) with a micro-text marquee pattern on the back (spec §8).
import { markSVG } from '../data/wordmark.js';

export function initCommunity(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const sec = document.querySelector('#community');
  if (!sec) return;
  const cards = [...sec.querySelectorAll('[data-card]')];

  // Back faces: 5 rows of repeated name, alternating directions
  cards.forEach((card) => {
    const back = card.querySelector('.card__back');
    const word = back.dataset.pattern;
    const rowHTML = (i) => {
      const unit = Array.from({ length: 4 }, () => `<span>${word}</span>`).join('');
      return `<span class="card__row" data-dir="${i % 2 ? 1 : -1}"><span class="card__track">${unit}${unit}</span></span>`;
    };
    back.innerHTML = `<span class="card__rows">${[0, 1, 2, 3, 4].map(rowHTML).join('')}</span><span class="card__icon">${markSVG()}</span>`;
    card._tracks = [...back.querySelectorAll('.card__track')].map((t) => {
      const dir = +t.parentElement.dataset.dir;
      const tw = reduced
        ? null
        : gsap.fromTo(t, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 24, ease: 'none', repeat: -1, paused: true });
      return tw;
    });
  });

  const setFlip = (card, on) => {
    card.classList.toggle('is-flipped', on);
    card.setAttribute('aria-pressed', on ? 'true' : 'false');
    card._tracks.forEach((tw) => tw && (on ? tw.play() : gsap.delayedCall(0.8, () => !card.classList.contains('is-flipped') && tw.pause())));
  };
  const canHover = window.matchMedia('(hover: hover)').matches;
  cards.forEach((card) => {
    if (canHover) {
      card.addEventListener('pointerenter', () => setFlip(card, true));
      card.addEventListener('pointerleave', () => setFlip(card, false));
      card.addEventListener('focus', () => setFlip(card, true));
      card.addEventListener('blur', () => setFlip(card, false));
    }
    card.addEventListener('click', () => setFlip(card, !card.classList.contains('is-flipped')));
  });

  if (reduced || sec.hasAttribute('data-cscatter')) return; // community page drives its own motion

  // Cards enter
  gsap.set(cards, { y: 120 * ctx.u(), autoAlpha: 0 });
  ScrollTrigger.create({
    trigger: cards[0],
    start: 'top 92%',
    once: true,
    onEnter: () => gsap.to(cards, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out', stagger: 0.1 }),
  });

  // Brand mark pops in with a small spin
  const mark = sec.querySelector('[data-mark]');
  if (!mark) return;
  gsap.set(mark, { scale: 0.4, rotation: -30, autoAlpha: 0 });
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 70%',
    once: true,
    onEnter: () => gsap.to(mark, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.9, ease: 'back.out(2)', delay: 0.25 }),
  });
}
