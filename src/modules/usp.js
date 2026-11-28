// USP → COMMUNITY — one pinned, scrubbed scene (Figma 01 → 04).
// Beat 1 (on enter, time-based): TẦM NHÌN / SỨ MỆNH / GIÁ TRỊ CỐT LÕI rise, 0.1s apart.
// Beat 2: cards rise and stack (USP_02).             ref sunnybonnell.com
// Beat 3: titles leave, GIÁ TRỊ CỐT LÕI to top, cards fan into 3 columns (USP_03 / 01).
// Beat 4: background black → white (0.5s tween when crossing the mark, like wonjyou.studio);
//         the white title sinks into the white; COMMUNITY rises from below (02).
// Beat 5: cards scroll away upward, COMMUNITY settles at the centre (03).
// Beat 6: COMMUNITY echoes — copies slide out from behind it into stacked slices (04).
const STACK_TOP = [100, 188, 290];
const FINAL = { top: 275, left: [31, 663, 1294] };
const KEEP_FROM = 621.73;
const KEEP_TO = 94;
const CARDS_OUT = -567; // Figma 03: cards' top
const COMMUNITY_ENTER = 330; // Figma 02 adapted to a 16:9 viewport: COMMUNITY sits under the cards
const CARDS_LIFT = 50; // cards' top while COMMUNITY enters (Figma 02 frame is taller than 1080)
const BG_MARK = 0.535; // progress where the chapter colour flips
const INK = '#000000';
const PAPER = '#ffffff';

export function initUSP(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const sec = document.querySelector('[data-usp]');
  if (!sec || reduced) return;
  const masks = [...sec.querySelectorAll('[data-usp-title]')];
  const lines = masks.map((m) => m.querySelector('.t'));
  const keep = sec.querySelector('[data-usp-keep]');
  const leave = masks.filter((m) => m !== keep);
  const cards = [...sec.querySelectorAll('[data-ucard]')];
  const layer = sec.querySelector('[data-echo-layer]');
  const echoes = [...sec.querySelectorAll('[data-echo]')];
  const u = ctx.u;
  const vh = () => window.innerHeight / u(); // viewport height in design px

  // Beat 1 — line reveal, 0.1s stagger
  gsap.set(lines, { y: (i, el) => el.parentElement.offsetHeight * 1.7 });
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 75%',
    once: true,
    onEnter: () => gsap.to(lines, { y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 }),
  });

  gsap.set(cards, { y: (i) => (vh() - STACK_TOP[i] + 300) * u(), scale: 0.96, transformOrigin: '50% 100%' });
  gsap.set(layer, { y: () => (vh() / 2 + 260) * u() });

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  // Beat 2 · 0 → .24
  cards.forEach((c, i) => tl.to(c, { y: 0, scale: 1, duration: 0.11, ease: 'power2.out' }, 0.01 + i * 0.065));
  // Beat 3 · .27 → .47
  tl.to(leave, { y: (i, el) => -(parseFloat(getComputedStyle(el).top) / u() + 420) * u(), duration: 0.16, ease: 'power2.in', stagger: 0.02 }, 0.27)
    .to(keep, { y: () => (KEEP_TO - KEEP_FROM) * u(), duration: 0.19, ease: 'power2.inOut' }, 0.28)
    .to(cards, {
      x: (i) => (FINAL.left[i] - 663) * u(),
      y: (i) => (FINAL.top - STACK_TOP[i]) * u(),
      duration: 0.19, ease: 'power2.inOut', stagger: 0.01,
    }, 0.28);
  // Beat 4 · .54 → .64 — COMMUNITY rises to the Figma-02 spot
  // cards lift first, then the colour flips (BG_MARK), then COMMUNITY rises underneath
  tl.to(cards, { y: (i) => (CARDS_LIFT - STACK_TOP[i]) * u(), duration: 0.05, ease: 'power2.inOut' }, 0.48)
    .to(layer, { y: () => COMMUNITY_ENTER * u(), duration: 0.09, ease: 'power2.out' }, 0.555);
  // Beat 5 · .66 → .78 — cards (and the invisible title) leave, COMMUNITY to centre
  tl.to(cards, { y: (i) => (CARDS_OUT - 150 - STACK_TOP[i]) * u(), duration: 0.11, ease: 'power2.in', stagger: 0.01 }, 0.65)
    .to(keep, { y: () => (KEEP_TO - KEEP_FROM + CARDS_OUT - FINAL.top) * u(), duration: 0.11, ease: 'power2.in' }, 0.65)
    .to(layer, { y: 0, duration: 0.12, ease: 'power2.inOut' }, 0.68);
  // Beat 6 · .8 → 1 — echoes slide out from behind the main word
  tl.to(echoes, {
    y: (i, el) => parseFloat(el.style.getPropertyValue('--d')) * u(),
    duration: 0.16,
    ease: 'power2.out',
    stagger: { each: 0.004, from: 'end' },
  }, 0.8);

  // Chapter colour: black ↔ white, fixed 0.5s tween when the mark is crossed
  const spacer = () => sec.parentElement;
  let light = false;
  const setChapter = (on) => {
    if (on === light) return;
    light = on;
    gsap.to([sec, spacer()], { backgroundColor: on ? PAPER : INK, duration: 0.5, ease: 'power2.inOut', overwrite: 'auto' });
  };

  ScrollTrigger.create({
    trigger: sec,
    start: 'top top',
    end: () => '+=' + window.innerHeight * 5,
    pin: true,
    scrub: 0.6,
    animation: tl,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => setChapter(self.progress >= BG_MARK),
  });
}
