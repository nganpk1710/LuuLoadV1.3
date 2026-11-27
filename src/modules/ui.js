// Header behaviour, menu roll text (spec §1) and roll pill CTA (spec §2).
import { markSVG } from '../data/wordmark.js';

export function initUI(ctx) {
  // --- Roll text: split each menu label into masked characters ---
  document.querySelectorAll('[data-roll]').forEach((a) => {
    const text = a.textContent;
    a.setAttribute('aria-label', text);
    const chars = [...text];
    a.innerHTML = chars
      .map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i};--n:${chars.length}"><i>${c === ' ' ? '&nbsp;' : c}</i></span>`)
      .join('');
  });

  // --- Roll pill: build front/back faces ---
  document.querySelectorAll('[data-pill]').forEach((p) => {
    const text = p.textContent.trim();
    p.setAttribute('aria-label', text);
    p.innerHTML = `<span class="pill__face pill__front" aria-hidden="true"><span>${text}</span></span><span class="pill__face pill__back" aria-hidden="true"><span>${text}</span></span>`;
  });

  // --- Brand marks ---
  document.querySelectorAll('[data-mark], [data-mark-foot]').forEach((el) => (el.innerHTML = markSVG()));

  // --- Header: solid after hero, hide on scroll down, show on scroll up ---
  const hdr = document.querySelector('[data-hdr]');
  let last = 0;
  const onScroll = (y) => {
    const u = ctx.u();
    hdr.classList.toggle('is-solid', y > 120 * u);
    if (y > 600 * u && y > last + 4) hdr.classList.add('is-hidden');
    else if (y < last - 4 || y < 600 * u) hdr.classList.remove('is-hidden');
    last = y;
  };
  if (ctx.lenis) ctx.lenis.on('scroll', ({ scroll }) => onScroll(scroll));
  else window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
  hdr.addEventListener('focusin', () => hdr.classList.remove('is-hidden'));
}
