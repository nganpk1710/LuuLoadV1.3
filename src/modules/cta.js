// Last CTA — ref wonjyou.studio "LET'S HAVE A CHAT".
// The staggered words scroll through the section at slightly different rates
// and drift sideways (scroll-driven parallax, scrubbed; edge words only drift inward), so the line reads as a
// loose, moving phrase. Each word first rises in its mask when it enters (0.12s
// stagger). Contacts slide in when the end of the phrase arrives.
export function initCTA(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const sec = document.querySelector('[data-cta]');
  if (!sec || reduced) return;
  const words = [...sec.querySelectorAll('[data-cta-word]')];
  const contacts = [...sec.querySelectorAll('[data-cta-contacts] li')];
  const u = ctx.u;

  // reveal
  const inner = words.map((w) => w.querySelector('.t'));
  gsap.set(inner, { y: (i, el) => el.parentElement.offsetHeight * 1.7 });
  words.forEach((w, i) =>
    ScrollTrigger.create({
      trigger: w,
      start: 'top 88%',
      once: true,
      onEnter: () => gsap.to(inner[i], { y: 0, duration: 1.1, ease: 'expo.out', delay: i % 2 ? 0.12 : 0 }),
    })
  );

  // parallax drift (scrubbed across the whole pass of the section)
  words.forEach((w) => {
    const x0 = +w.dataset.x0 || 0;
    const x1 = +w.dataset.x1 || 0;
    const dy = +w.dataset.dy || 0;
    gsap.set(w, { xPercent: -50, x: 0 });
    gsap.fromTo(
      w,
      { y: () => dy * u(), x: () => x0 * u() },
      {
        y: () => -dy * u(),
        x: () => x1 * u(),
        ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true },
      }
    );
  });

  // contacts
  gsap.set(contacts, { autoAlpha: 0, y: 24 * u() });
  ScrollTrigger.create({
    trigger: sec.querySelector('[data-cta-contacts]'),
    start: 'top 92%',
    once: true,
    onEnter: () => gsap.to(contacts, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 }),
  });
}
