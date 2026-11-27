// Projects — pinned list; the active name drives the card.
// Swap = clip-path Reveal: forward wipes up from the bottom, backward wipes down
// from the top (direction-aware), image inside settles from scale 1.15 → 1.
export function initProjects(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const sec = document.querySelector('[data-projects]');
  if (!sec) return;
  const imgs = [...sec.querySelectorAll('[data-prj-img]')];
  const rows = [...sec.querySelectorAll('[data-prj-row]')];
  const N = imgs.length;
  let active = 0;
  let z = 1;

  const setRows = (i) => rows.forEach((r, k) => {
    r.classList.toggle('is-active', k === i);
    r.querySelector('button').setAttribute('aria-current', k === i ? 'true' : 'false');
  });

  const show = (i) => {
    if (i === active) return;
    const dir = i > active ? 1 : -1;
    const fig = imgs[i];
    const img = fig.querySelector('img');
    gsap.killTweensOf([fig, img]);
    fig.style.zIndex = ++z;
    if (reduced) {
      gsap.fromTo(fig, { opacity: 0, clipPath: 'inset(0% 0 0% 0)' }, { opacity: 1, duration: 0.2 });
    } else {
      gsap.fromTo(
        fig,
        { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut' }
      );
      gsap.fromTo(img, { scale: 1.15, yPercent: dir * 6 }, { scale: 1, yPercent: 0, duration: 1.1, ease: 'power3.out' });
    }
    active = i;
    setRows(i);
  };
  setRows(0);

  const shorter = () => sec.offsetHeight <= window.innerHeight;
  const st = ScrollTrigger.create({
    trigger: sec,
    start: () => (shorter() ? 'center center' : 'top top'),
    end: () => '+=' + window.innerHeight * (N - 0.4),
    pin: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => show(Math.min(N - 1, Math.floor(self.progress * N * 0.999))),
  });

  // Click a name → scroll to its slot in the pinned range
  rows.forEach((r, i) =>
    r.querySelector('button').addEventListener('click', () => {
      const y = st.start + ((i + 0.5) / N) * (st.end - st.start);
      if (ctx.lenis) ctx.lenis.scrollTo(y, { duration: 1 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    })
  );
}
