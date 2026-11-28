// Last CTA — ref wonjyou.studio "LET'S HAVE A CHAT".
// 1. On enter, the phrase reveals as one centred stack (Last CTA_01), lines rising
//    in their masks 0.1s apart.
// 2. As soon as the centred stack is in view, it holds for 0.8s and then the four
//    words travel out to the staggered layout (Last CTA_02) on their own — no
//    further scrolling needed. The section also pins briefly so it reads as fixed.
//    Scrolling back above the section gathers them again.
// 3. Contacts slide in once the words have spread.
export function initCTA(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const sec = document.querySelector('[data-cta]');
  if (!sec) return;
  const words = [...sec.querySelectorAll('[data-cta-word]')];
  const contacts = [...sec.querySelectorAll('[data-cta-contacts] li')];
  const u = ctx.u;

  gsap.set(words, { xPercent: -50, x: 0, y: 0 });
  const spreadTo = () =>
    gsap.to(words, {
      x: (i, w) => +w.dataset.tx * u(),
      y: (i, w) => +w.dataset.ty * u(),
      duration: 1.1,
      ease: 'expo.inOut',
      stagger: 0.06,
      overwrite: 'auto',
    });
  if (reduced) {
    spreadTo().progress(1);
    return;
  }

  const inner = words.map((w) => w.querySelector('.t'));
  gsap.set(inner, { y: (i, el) => el.parentElement.offsetHeight * 1.7 });
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 70%',
    once: true,
    onEnter: () => gsap.to(inner, { y: 0, duration: 1.05, ease: 'expo.out', stagger: 0.1 }),
  });

  gsap.set(contacts, { autoAlpha: 0, y: 24 * u() });
  let timer = null;
  let spread = false;
  const open = () => {
    timer?.kill();
    timer = gsap.delayedCall(0.8, () => {
      spread = true;
      spreadTo();
      gsap.to(contacts, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.6, overwrite: 'auto' });
    });
  };
  const close = () => {
    timer?.kill();
    if (!spread) return;
    spread = false;
    gsap.to(words, { x: 0, y: 0, duration: 0.8, ease: 'expo.inOut', stagger: 0.04, overwrite: 'auto' });
    gsap.to(contacts, { autoAlpha: 0, y: 24 * u(), duration: 0.3, overwrite: 'auto' });
  };

  // auto-spread: fires when the stack is on screen, independent of the pin
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 30%',
    onEnter: open,
    onLeaveBack: close,
  });
  ScrollTrigger.create({
    trigger: sec,
    start: () => (sec.offsetHeight <= window.innerHeight ? 'top top' : 'center center'),
    end: () => '+=' + window.innerHeight * 0.6,
    pin: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  });
}
