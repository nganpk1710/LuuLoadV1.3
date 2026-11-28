// Inner pages: About marks, Contact hero mark, contact form, current-page nav.
import { MARK_PATHS } from '../data/wordmark.js';

const markSVG = (mode) => {
  // fill: solid brand mark · line: outline (Line drawing) · ghost: thick 20% outline
  const attrs =
    mode === 'fill'
      ? 'fill="currentColor"'
      : `fill="none" stroke="currentColor" stroke-width="${mode === 'ghost' ? 0.44 : 0.3}" stroke-linejoin="round"`;
  return `<svg viewBox="0 0 127 104" ${attrs} aria-hidden="true">${MARK_PATHS.map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</svg>`;
};

export function initPages(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const u = ctx.u;

  // current page in the nav
  const page = document.body.dataset.page;
  document.querySelectorAll(`[data-nav="${page}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));

  // ---------- About: three marks ----------
  const marks = document.querySelector('[data-amarks]');
  if (marks) {
    marks.querySelectorAll('.amark--line').forEach((el) => (el.innerHTML = markSVG('line')));
    marks.querySelector('.amark--fill').innerHTML = markSVG('fill');
    if (!reduced) {
      const center = marks.querySelector('[data-amark-center]');
      const sides = [...marks.querySelectorAll('[data-amark-side]')];
      const strokes = sides.flatMap((s) => [...s.querySelectorAll('path')]);
      gsap.set(strokes, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(center, { scale: 0.7, autoAlpha: 0, transformOrigin: '50% 60%' });
      // enter: centre mark pops, outlines draw themselves
      ScrollTrigger.create({
        trigger: marks.querySelector('.amark'),
        start: 'top 80%',
        once: true,
        onEnter: () => {
          gsap.to(center, { scale: 1, autoAlpha: 1, duration: 1, ease: 'back.out(1.6)' });
          gsap.to(strokes, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.06, delay: 0.2 });
        },
      });
      // scroll: outlines drift outward, centre drifts slower (parallax)
      sides.forEach((s) =>
        gsap.fromTo(s, { x: 0 }, {
          x: () => +s.dataset.amarkSide * 120 * u(),
          ease: 'none',
          scrollTrigger: { trigger: marks.querySelector('.amark'), start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
        })
      );
      gsap.fromTo(center, { y: () => 60 * u() }, {
        y: () => -60 * u(),
        ease: 'none',
        scrollTrigger: { trigger: center, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
      });
    }
  }

  // stagger lists (Discover… / Curiosity…)
  if (!reduced)
    document.querySelectorAll('[data-stagger]').forEach((list) => {
      const items = [...list.children];
      gsap.set(items, { autoAlpha: 0, y: 20 * u() });
      ScrollTrigger.create({
        trigger: list.matches('.abs') ? list : items[0],
        start: 'top 88%',
        once: true,
        onEnter: () => gsap.to(items, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, delay: 0.2 }),
      });
    });

  // ---------- Contact hero: ghost mark ----------
  const ghost = document.querySelector('[data-chero-mark]');
  if (ghost) {
    ghost.innerHTML = markSVG('ghost');
    if (!reduced) {
      const p = ghost.querySelectorAll('path');
      gsap.set(p, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.to(p, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.12, delay: 0.3 });
      gsap.to(ghost, {
        y: () => 180 * u(),
        rotation: 4,
        ease: 'none',
        scrollTrigger: { trigger: ghost.parentElement, start: 'top top', end: 'bottom top', scrub: 0.6 },
      });
    }
  }

  initForm(ctx);
}

// ---------- Contact form: 2 steps, client-side validation, success state ----------
function initForm(ctx) {
  const form = document.querySelector('[data-form]');
  if (!form) return;
  const { gsap, reduced } = ctx;
  const steps = [...form.querySelectorAll('[data-step]')];
  const chips = [...form.querySelectorAll('[data-chip]')];
  const back = form.querySelector('[data-back]');
  const submit = form.querySelector('[data-submit]');
  const err = form.querySelector('[data-err]');
  const done = form.querySelector('[data-done]');
  let step = 1;

  const show = (n) => {
    step = n;
    steps.forEach((s) => (s.hidden = +s.dataset.step !== n));
    chips.forEach((c) => c.classList.toggle('is-on', +c.dataset.chip === n));
    back.hidden = n !== 2;
    err.hidden = true;
    const cur = steps.find((s) => +s.dataset.step === n);
    if (!reduced) gsap.fromTo(cur, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power3.out' });
    cur.querySelector('input:not([type=radio]), textarea')?.focus({ preventScroll: true });
  };

  const validate = (scope) => {
    const fields = [...scope.querySelectorAll('input[required], textarea[required]')];
    let first = null;
    fields.forEach((f) => {
      const ok = f.value.trim() !== '' && (f.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value.trim()));
      f.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !first) first = f;
    });
    if (first) {
      err.textContent = first.type === 'email' && first.value ? 'Email chưa đúng định dạng.' : 'Bạn điền giúp tụi mình các ô còn trống nhé.';
      err.hidden = false;
      first.focus();
      if (!reduced) gsap.fromTo(first, { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
      return false;
    }
    err.hidden = true;
    return true;
  };

  form.addEventListener('input', (e) => e.target.getAttribute('aria-invalid') === 'true' && e.target.setAttribute('aria-invalid', 'false'));
  back.addEventListener('click', () => show(1));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const cur = steps.find((s) => +s.dataset.step === step);
    if (!validate(cur)) return;
    if (step === 1) return show(2);
    // No backend in the demo: keep the data client-side and show the thank-you state.
    steps.forEach((s) => (s.hidden = true));
    form.querySelector('.cform__steps').hidden = true;
    submit.hidden = true;
    back.hidden = true;
    done.hidden = false;
    if (!reduced) gsap.from(done.children, { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.1, ease: 'power3.out' });
  });
}
