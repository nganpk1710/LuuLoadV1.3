// USP — ref: sunnybonnell.com (Signature Keynote Talks).
// Beat 1 (on enter, time-based): TẦM NHÌN / SỨ MỆNH / GIÁ TRỊ CỐT LÕI rise in
//         their masks, 0.1s apart.
// Pinned + scrubbed (follows the scrollbar, fully reversible):
// Beat 2: cards rise from below one by one and stack (Figma USP_02).
// Beat 3: TẦM NHÌN + SỨ MỆNH leave upward, GIÁ TRỊ CỐT LÕI slides up to the top
//         and stays; the stack fans out into three columns (Figma USP_03).
const STACK_TOP = [100, 188, 290]; // USP_02
const FINAL = { top: 275, left: [31, 663, 1294] }; // USP_03
const KEEP_FROM = 621.73;
const KEEP_TO = 94;

export function initUSP(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const sec = document.querySelector('[data-usp]');
  if (!sec || reduced) return;
  const masks = [...sec.querySelectorAll('[data-usp-title]')];
  const lines = masks.map((m) => m.querySelector('.t'));
  const keep = sec.querySelector('[data-usp-keep]');
  const leave = masks.filter((m) => m !== keep);
  const cards = [...sec.querySelectorAll('[data-ucard]')];
  const u = ctx.u;

  // Beat 1 — line reveal, 0.1s stagger
  gsap.set(lines, { y: (i, el) => el.parentElement.offsetHeight * 1.7 });
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 75%',
    once: true,
    onEnter: () => gsap.to(lines, { y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 }),
  });

  // Beats 2 + 3 — one scrubbed timeline on a pinned section
  const below = () => window.innerHeight / u() + 120; // start below the viewport (design px)
  gsap.set(cards, { y: (i) => (below() - STACK_TOP[i] + 200) * u(), scale: 0.96, transformOrigin: '50% 100%' });

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  // Beat 2: 0 → 0.46
  cards.forEach((c, i) =>
    tl.to(c, { y: 0, scale: 1, duration: 0.2, ease: 'power2.out' }, 0.02 + i * 0.12)
  );
  // hold the stack for a moment
  tl.to({}, { duration: 0.06 }, 0.46);
  // Beat 3: 0.52 → 1
  tl.to(leave, { y: (i, el) => -(parseFloat(getComputedStyle(el).top) / u() + 420) * u(), duration: 0.36, ease: 'power2.in', stagger: 0.04 }, 0.52)
    .to(keep, { y: () => (KEEP_TO - KEEP_FROM) * u(), duration: 0.42, ease: 'power2.inOut' }, 0.56)
    .to(
      cards,
      {
        x: (i) => (FINAL.left[i] - 663) * u(),
        y: (i) => (FINAL.top - STACK_TOP[i]) * u(),
        duration: 0.42,
        ease: 'power2.inOut',
        stagger: 0.02,
      },
      0.56
    );

  const shorter = () => sec.offsetHeight <= window.innerHeight;
  ScrollTrigger.create({
    trigger: sec,
    start: () => (shorter() ? 'center center' : 'top top'),
    end: () => '+=' + window.innerHeight * 2.5,
    pin: true,
    scrub: 0.6,
    animation: tl,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  });
}
