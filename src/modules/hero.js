// Hero — CREAT slot-machine roll (Text morph via Translate Y in a mask).
// Chain keeps R·E·A anchored; only the first and last glyph change:
// CREAT → DREAM → GREAT → BREAK → CREAT
const WORDS = ['CREAT', 'DREAM', 'GREAT', 'BREAK'];
const POOL = 'ABCDEFGHIJKLMNOPRSTUVWXYZ';
const HOLD = 1.8; // seconds a word stays readable
const SPIN = 0.95; // seconds per spin
const STAGGER = 0.08;

export function initHero(ctx) {
  const { gsap, reduced } = ctx;
  const box = document.querySelector('[data-roller]');
  if (!box) return;
  const slots = [...box.querySelectorAll('[data-slot]')].map((el) => {
    const strip = document.createElement('span');
    strip.className = 'slot__strip';
    el.appendChild(strip);
    return { el, strip, pitch: el.dataset.size === 'l' ? 940 : 760 };
  });

  const glyph = (ch, row) => `<span class="slot__glyph" style="--row:${row}">${ch}</span>`;
  const setLetter = (s, ch) => {
    s.strip.innerHTML = glyph(ch, 0);
    s.current = ch;
    gsap.set(s.strip, { y: 0 });
  };
  WORDS[0].split('').forEach((ch, i) => setLetter(slots[i], ch));

  if (reduced) return;

  // Intro: letters rise into the yellow box
  gsap.from(slots.map((s) => s.strip), {
    y: (i) => slots[i].pitch * ctx.u(),
    duration: 1.2,
    ease: 'expo.out',
    stagger: 0.07,
    delay: 0.15,
  });

  const randomLetters = (avoid, n) => {
    const out = [];
    while (out.length < n) {
      const c = POOL[Math.floor(Math.random() * POOL.length)];
      if (!avoid.includes(c) && !out.includes(c)) out.push(c);
    }
    return out;
  };

  const spin = (s, target, delay) => {
    const n = 2 + Math.round(Math.random()); // 2–3 random letters before landing
    const seq = [s.current, ...randomLetters([s.current, target], n), target];
    s.strip.innerHTML = seq.map((c, i) => glyph(c, i)).join('');
    gsap.set(s.strip, { y: 0 });
    return gsap.to(s.strip, {
      y: () => -(seq.length - 1) * s.pitch * ctx.u(),
      duration: SPIN + n * 0.08,
      ease: 'power3.inOut',
      delay,
      onComplete: () => setLetter(s, target),
    });
  };

  let index = 0;
  let timer = null;
  let visible = true;

  const next = () => {
    if (!visible || document.hidden) {
      timer = gsap.delayedCall(0.5, next);
      return;
    }
    const from = WORDS[index];
    index = (index + 1) % WORDS.length;
    const to = WORDS[index];
    let k = 0;
    let longest = 0;
    for (let i = 0; i < 5; i++) {
      if (from[i] !== to[i]) {
        const tw = spin(slots[i], to[i], k * STAGGER);
        longest = Math.max(longest, tw.duration() + tw.delay());
        k++;
      }
    }
    timer = gsap.delayedCall(longest + HOLD, next);
  };
  timer = gsap.delayedCall(1.5 + HOLD * 0.6, next);

  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.05 }).observe(box);

  // Hero tagline reveal on load
  const tag = document.querySelector('.hero [data-reveal] > .t');
  if (tag) {
    tag.closest('[data-reveal]').dataset.done = '1';
    gsap.from(tag, { y: () => tag.parentElement.offsetHeight * 1.5, duration: 1.1, ease: 'expo.out', delay: 0.55 });
  }
}
