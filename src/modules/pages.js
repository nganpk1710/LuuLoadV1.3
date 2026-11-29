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
      const all = [...marks.querySelectorAll('.amark')];
      const center = marks.querySelector('[data-amark-center]');
      const sides = [...marks.querySelectorAll('[data-amark-side]')];
      const svgs = all.map((m) => m.querySelector('svg'));
      // enter: each mark rises inside its own mask (reveal move up), centre first
      gsap.set(svgs, { yPercent: 110 });
      ScrollTrigger.create({
        trigger: all[0],
        start: 'top 85%',
        once: true,
        onEnter: () => gsap.to([svgs[1], svgs[0], svgs[2]], { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12 }),
      });
      // scroll: outlines drift outward, centre drifts slower (parallax)
      sides.forEach((s) =>
        gsap.fromTo(s, { x: 0 }, {
          x: () => +s.dataset.amarkSide * 120 * u(),
          ease: 'none',
          scrollTrigger: { trigger: all[0], start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
        })
      );
      gsap.fromTo(center, { y: () => 60 * u() }, {
        y: () => -60 * u(),
        ease: 'none',
        scrollTrigger: { trigger: center, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
      });
    }
  }

  // ---------- About: keyword after DESIGN — ECOSYSTEM → CREATIVITY → PLAYFUL → TALENTED ----------
  const kw = document.querySelector('[data-kw]');
  if (kw && !reduced) {
    // Letter-by-letter roll like the reference (no blur): old letters leave
    // upward left → right, new letters rise in right behind them.
    const words = [...kw.children];
    words.forEach((w) => {
      w.innerHTML = [...w.textContent].map((c) => `<span class="kw__l">${c}</span>`).join('');
    });
    const letters = words.map((w) => [...w.children]);
    let i = 0;
    const fit = (w) => (kw.style.width = `${w.offsetWidth}px`);
    fit(words[0]);
    words.slice(1).forEach((w, k) => gsap.set(letters[k + 1], { yPercent: 110 }));
    const HOLD = 0.55; // ~1.1s from one word to the next
    const step = () => {
      const cur = i;
      i = (i + 1) % words.length;
      const out = letters[cur];
      const inn = letters[i];
      // never clip a letter: widen first, narrow only after the new word lands
      const wNew = words[i].offsetWidth;
      const wide = Math.max(wNew, words[cur].offsetWidth);
      kw.style.width = `${wide}px`;
      gsap.timeline({ onComplete: () => { kw.style.width = `${wNew}px`; gsap.delayedCall(HOLD, step); } })
        .to(out, { yPercent: -110, duration: 0.32, ease: 'power3.in', stagger: 0.025 })
        .fromTo(inn, { yPercent: 110 }, { yPercent: 0, duration: 0.42, ease: 'expo.out', stagger: 0.025 }, 0.12);
    };
    gsap.delayedCall(0.5, step); // start right away on arrival
    window.addEventListener('resize', () => fit(words[i]));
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
  // Contact hero (Figma 2860:2050): yellow, static black outline mark, dark header on top
  const ghost = document.querySelector('[data-chero-mark]');
  if (ghost) {
    ghost.innerHTML = markSVG('line');
    const hdr = document.querySelector('[data-hdr]');
    ScrollTrigger.create({
      trigger: ghost.parentElement,
      start: 'top bottom',
      end: () => `bottom ${hdr.offsetHeight}px`,
      toggleClass: { targets: hdr, className: 'is-light' },
      invalidateOnRefresh: true,
    });
  }

  initForm(ctx);
}

// ---------- Contact form: creatives (2 steps) / clients (1 step), validation, success state ----------
function initForm(ctx) {
  const form = document.querySelector('[data-form]');
  if (!form) return;
  const { gsap, ScrollTrigger, reduced } = ctx;
  const section = form.closest('.cform');
  const panels = Object.fromEntries([...form.querySelectorAll('[data-panel]')].map((p) => [p.dataset.panel, p]));
  const chipsBar = form.querySelector('[data-chips]');
  const chips = [...form.querySelectorAll('[data-chip]')];
  const actions = form.querySelector('[data-actions]');
  const back = form.querySelector('[data-back]');
  const submit = form.querySelector('[data-submit]');
  const err = form.querySelector('[data-err]');
  const done = form.querySelector('[data-done]');
  const purposeGroup = form.querySelector('[role=radiogroup]');
  let flow = 'creatives';
  let step = 1;
  const key = () => (flow === 'clients' ? 'clients' : `creatives-${step}`);

  // The card is absolutely positioned, so the section grows with it.
  const fit = () => {
    const px = parseFloat(getComputedStyle(document.documentElement).fontSize) / 100;
    const need = form.offsetTop + form.offsetHeight + 120 * px;
    section.style.minHeight = `${Math.max(need, 1088 * px)}px`;
    ScrollTrigger?.refresh();
  };

  const render = (dir = 1, focus = true) => {
    const k = key();
    Object.entries(panels).forEach(([n, p]) => (p.hidden = n !== k));
    chipsBar.hidden = flow === 'clients';
    purposeGroup.hidden = flow === 'creatives' && step === 2;
    chips.forEach((c) => c.classList.toggle('is-on', +c.dataset.chip === step));
    back.hidden = !(flow === 'creatives' && step === 2);
    actions.classList.toggle('is-split', !back.hidden);
    err.hidden = true;
    const cur = panels[k];
    if (!reduced) gsap.fromTo(cur, { autoAlpha: 0, x: 24 * dir }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power3.out' });
    if (focus) cur.querySelector('input:not([type=radio]):not([type=file]), textarea')?.focus({ preventScroll: true });
    fit();
  };

  form.querySelectorAll('input[name=purpose]').forEach((r) =>
    r.addEventListener('change', () => { flow = r.value; step = 1; render(1, false); })
  );

  // Upload: drag & drop + preview, type/size check.
  const drop = form.querySelector('[data-drop]');
  const file = form.querySelector('[data-file]');
  const dropT = form.querySelector('[data-drop-t]');
  const preview = form.querySelector('[data-preview]');
  const MAX = 10 * 1024 * 1024;
  const dropText = dropT.textContent;
  const setFile = (f) => {
    drop.setAttribute('aria-invalid', 'false');
    if (!f) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(f.type) || f.size > MAX) {
      drop.classList.remove('has-file'); preview.hidden = true; file.value = '';
      dropT.textContent = f.size > MAX ? 'File quá 10MB, bạn chọn file nhẹ hơn nhé.' : 'Chỉ nhận PNG, JPG hoặc WEBP.';
      drop.setAttribute('aria-invalid', 'true');
      return;
    }
    const url = URL.createObjectURL(f);
    preview.src = url; preview.hidden = false; preview.onload = () => URL.revokeObjectURL(url);
    drop.classList.add('has-file');
    dropT.textContent = f.name;
    if (!reduced) gsap.fromTo(preview, { scale: 1.08, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'power3.out' });
  };
  file.addEventListener('change', () => setFile(file.files[0]));
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, () => drop.classList.remove('is-over')));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (!f) return;
    try { const dt = new DataTransfer(); dt.items.add(f); file.files = dt.files; } catch (_) {}
    setFile(f);
  });
  void dropText;

  const validate = (scope) => {
    const fields = [...scope.querySelectorAll('input[required], textarea[required], select[required]')];
    let first = null;
    fields.forEach((f) => {
      const v = f.value.trim();
      const ok = v !== '' && (f.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
      f.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !first) first = f;
    });
    if (first) {
      err.textContent = first.type === 'email' && first.value ? 'Email chưa đúng định dạng.' : 'Bạn điền giúp tụi mình các ô còn trống nhé.';
      err.hidden = false;
      first.focus();
      if (!reduced) gsap.fromTo(first, { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
      fit();
      return false;
    }
    err.hidden = true;
    return true;
  };

  form.addEventListener('input', (e) => e.target.getAttribute('aria-invalid') === 'true' && e.target.setAttribute('aria-invalid', 'false'));
  form.addEventListener('change', (e) => e.target.tagName === 'SELECT' && e.target.setAttribute('aria-invalid', 'false'));
  back.addEventListener('click', () => { step = 1; render(-1); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(panels[key()])) return;
    if (flow === 'creatives' && step === 1) { step = 2; return render(1); }
    // No backend in the demo: keep the data client-side and show the thank-you state.
    Object.values(panels).forEach((p) => (p.hidden = true));
    chipsBar.hidden = true; purposeGroup.hidden = true; actions.hidden = true;
    done.hidden = false;
    if (!reduced) gsap.from(done.children, { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.1, ease: 'power3.out' });
    fit();
  });
  render(1, false);
}
