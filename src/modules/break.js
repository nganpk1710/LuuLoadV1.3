// Break section — 1) text reveals fully, 2) section pins, 3) stickers fly in
// from the right edge one by one (#vuive → #tienlen → #khongchoi → #sienglamsienghoc)
// and slap down with a small squash. Progress thresholds trigger time-based
// tweens (not scrub) so the landing keeps its punch; scrolling back peels them off.
const THRESHOLDS = [0.06, 0.28, 0.5, 0.72];

export function initBreak(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const sec = document.querySelector('[data-break]');
  if (!sec) return;
  const lines = [...sec.querySelectorAll('[data-brk-line] > .t')];
  const stickers = [...sec.querySelectorAll('[data-sticker]')];

  if (reduced) return;

  // 1. Lines reveal (mask slide-up, stagger)
  gsap.set(lines, { y: (i, el) => el.parentElement.offsetHeight * 1.6 });
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 78%',
    once: true,
    onEnter: () =>
      gsap.to(lines, { y: 0, duration: 1.05, ease: 'expo.out', stagger: 0.09 }),
  });

  // 2. Stickers parked off-screen right
  const offX = (el) => {
    const r = el.getBoundingClientRect();
    return window.innerWidth - r.left + 80;
  };
  stickers.forEach((s) => gsap.set(s, { x: () => offX(s), rotation: 24, autoAlpha: 0 }));

  const shown = stickers.map(() => false);
  const slapIn = (s) => {
    gsap.killTweensOf(s);
    gsap
      .timeline()
      .set(s, { autoAlpha: 1, transformOrigin: '50% 50%' })
      .fromTo(
        s,
        { x: offX(s), rotation: 24, scale: 1.12 },
        { x: 0, rotation: 0, scale: 1, duration: 0.62, ease: 'power3.out' }
      )
      .to(s, { scaleY: 0.86, scaleX: 1.06, duration: 0.07, ease: 'power2.out' })
      .to(s, { scaleX: 1, scaleY: 1, duration: 0.55, ease: 'elastic.out(1.1, 0.42)' });
  };
  const peelOff = (s) => {
    gsap.killTweensOf(s);
    gsap.to(s, { x: offX(s), rotation: 24, scale: 1, duration: 0.42, ease: 'power3.in', onComplete: () => gsap.set(s, { autoAlpha: 0 }) });
  };

  // 3. Pin when the whole section is in view
  const shorter = () => sec.offsetHeight <= window.innerHeight;
  ScrollTrigger.create({
    trigger: sec,
    start: () => (shorter() ? 'bottom bottom' : 'top top'),
    end: () => '+=' + window.innerHeight * 1.4,
    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      THRESHOLDS.forEach((t, i) => {
        const want = self.progress >= t;
        if (want !== shown[i]) {
          shown[i] = want;
          want ? slapIn(stickers[i]) : peelOff(stickers[i]);
        }
      });
    },
  });
}
