// Generic Scroll reveal: masked lines slide up, [data-fade] fades up.
export function initReveals(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  if (reduced) return;

  const masks = [...document.querySelectorAll('[data-reveal]')].filter((m) => !m.dataset.done);
  const inner = (m) => m.querySelector('.t');
  masks.forEach((m) => gsap.set(inner(m), { y: m.offsetHeight * 1.6 }));
  ScrollTrigger.batch(masks, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch.map(inner), { y: 0, duration: 1.05, ease: 'expo.out', stagger: 0.08 }),
  });

  const fades = [...document.querySelectorAll('[data-fade]')];
  gsap.set(fades, { autoAlpha: 0, y: 30 * ctx.u() });
  ScrollTrigger.batch(fades, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.25 }),
  });
}
