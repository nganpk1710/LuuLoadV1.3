// Break "Community" — DES-style slices (ref: des.obys.agency).
// The word is cut into stacked white panels. Scroll-driven (scrub):
// 0 → .4  panels spread apart and close up to the Figma layout,
// .4 → 1  CREATIVITY slices slide down behind the last panel, which rises and
//         unclips so COMMUNITY reads as one whole word.
export function initCommunityBreak(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const sec = document.querySelector('[data-cbrk]');
  if (!sec || reduced) return;
  const slices = [...sec.querySelectorAll('[data-slice]')]; // 04, 03, 02
  const last = sec.querySelector('[data-slice-last]');
  const tops = [-52, 60, 156];
  const spread = [-300, -190, -90]; // extra offset at start (design px)
  const FINAL_TOP = 151; // last panel's top at the end

  const u = ctx.u;
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.fromTo(
    slices,
    { y: (i) => spread[i] * u() },
    { y: 0, duration: 0.4, stagger: 0.02 },
    0
  )
    .fromTo(last, { y: 70 * u() }, { y: 0, duration: 0.4 }, 0)
    .to(
      slices,
      { y: (i) => (FINAL_TOP - tops[i]) * u(), duration: 0.5, ease: 'power2.inOut', stagger: 0.05 },
      0.45
    )
    .to(last, { y: (FINAL_TOP - 281) * u(), duration: 0.55, ease: 'power2.inOut' }, 0.45)
    .to(last, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.4, ease: 'power2.out' }, 0.6)
    .to(slices, { autoAlpha: 0, duration: 0.05 }, 0.98);

  const shorter = () => sec.offsetHeight <= window.innerHeight;
  ScrollTrigger.create({
    trigger: sec,
    start: () => (shorter() ? 'center center' : 'top top'),
    end: () => '+=' + window.innerHeight * 1.3,
    pin: true,
    scrub: 0.6,
    animation: tl,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  });
}
