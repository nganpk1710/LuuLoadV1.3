// Hero — CREAT rolling text (ref: "Rolling text animation", Video_Project_5).
// Every glyph sits in the yellow mask with its next state stacked tight
// underneath (pitch = cap height + a hairline). A roll moves all five glyphs
// up one full turn as a left→right stagger wave, so mid-roll each column shows
// the bottom of the old glyph above the top of the new one.
// Unchanged glyphs roll back into themselves; changed ones land on the new letter.
// Chain keeps R·E·A anchored: CREAT → DREAM → GREAT → BREAK → CREAT
const WORDS = ['CREAT', 'DREAM', 'GREAT', 'BREAK'];
const HOLD = 1.8; // seconds a word stays readable
const ROLL = 1.2; // seconds per glyph turn
const STAGGER = 0.08; // wave delay between glyphs
const PITCH = { m: 705, l: 903 }; // design px: cap 691 / 889 + 14 seam

export function initHero(ctx) {
  const { gsap, reduced } = ctx;
  const box = document.querySelector('[data-roller]');
  if (!box) return;
  const slots = [...box.querySelectorAll('[data-slot]')].map((el) => {
    const strip = document.createElement('span');
    strip.className = 'slot__strip';
    el.appendChild(strip);
    return { el, strip, pitch: PITCH[el.dataset.size] };
  });

  const glyph = (ch, row) => `<span class="slot__glyph" style="--row:${row}">${ch}</span>`;
  const setLetter = (s, ch) => {
    s.strip.innerHTML = glyph(ch, 0);
    s.current = ch;
    gsap.set(s.strip, { y: 0 });
  };
  WORDS[0].split('').forEach((ch, i) => setLetter(slots[i], ch));

  if (reduced) return;

  // Intro: first word rolls in from below with the same wave
  gsap.fromTo(
    slots.map((s) => s.strip),
    { y: (i) => slots[i].pitch * ctx.u() },
    {
      y: 0,
      duration: 1.2,
      ease: 'power3.inOut',
      stagger: STAGGER,
      delay: 0.2,
    }
  );

  const roll = (s, target, delay) => {
    s.strip.innerHTML = glyph(s.current, 0) + glyph(target, 1);
    gsap.set(s.strip, { y: 0 });
    return gsap.to(s.strip, {
      y: () => -s.pitch * ctx.u(),
      duration: ROLL,
      ease: 'power3.inOut',
      delay,
      onComplete: () => setLetter(s, target),
    });
  };

  let index = 0;
  let visible = true;
  const next = () => {
    if (!visible || document.hidden) {
      gsap.delayedCall(0.5, next);
      return;
    }
    index = (index + 1) % WORDS.length;
    const to = WORDS[index];
    slots.forEach((s, i) => roll(s, to[i], i * STAGGER));
    gsap.delayedCall(ROLL + STAGGER * (slots.length - 1) + HOLD, next);
  };
  gsap.delayedCall(1.4 + HOLD, next);

  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.05 }).observe(box);

  // Hero tagline reveal on load
  const tag = document.querySelector('.hero [data-reveal] > .t');
  if (tag) {
    tag.closest('[data-reveal]').dataset.done = '1';
    gsap.from(tag, { y: () => tag.parentElement.offsetHeight * 1.5, duration: 1.1, ease: 'expo.out', delay: 0.55 });
  }
}
