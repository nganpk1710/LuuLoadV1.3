// Community page — one continuous scene (Figma 2868:870 → 2882:949 → 2868:269)
// 1) Pinned, scrubbed (ref Dirty Hands): the 4-card row breaks into a 3D
//    cluster, converges into one deck, then the title reveals out downward.
// 2) Pin releases: the deck travels down the page with the scroll and docks
//    in the list part (slot 739,1412), so on screen it stays almost still
//    while the list rises underneath.
// 3) Scrolling on, the deck runs up and out faster than the page.
// 4) Hovering a group name opens it: description + KHÁM PHÁ + its card,
//    each revealed upward inside a mask; the other names turn grey.

const STACK = { x: 744, y: 208, h: 492 };
const DOCK_Y = 1314 + 98; // Community_02: section 2 starts at 1314, deck at 98
const CLUSTER = [
  { x: 380, y: 150, z: -260, ry: 22, rx: -8, rz: -4 },
  { x: 640, y: 300, z: 180, ry: 12, rx: 6, rz: 3 },
  { x: 990, y: 90, z: -520, ry: -14, rx: -6, rz: 2 },
  { x: 1180, y: 280, z: -120, ry: -24, rx: 8, rz: -3 },
];

export function initCommunityPage(ctx) {
  const sec = document.querySelector('[data-cscatter]');
  if (!sec) return;
  initScene(ctx, sec);
  initList(ctx, sec);
}

function initScene({ gsap, reduced, u }, sec) {
  const stage = sec.querySelector('[data-stage]');
  const cards = [...stage.querySelectorAll('[data-scatter]')];
  const nos = cards.map((c) => c.querySelector('.card__no'));
  const title = sec.querySelector('[data-ctitle] .t');
  const base = cards.map((c) => ({ x: +c.style.getPropertyValue('--x'), y: +c.style.getPropertyValue('--y') }));

  if (reduced) {
    cards.forEach((c) => { c.style.setProperty('--x', STACK.x); c.style.setProperty('--y', STACK.y); c.style.setProperty('--ch', STACK.h); });
    nos.forEach((n) => { n.style.setProperty('--fs', 48); n.style.setProperty('--lh', 48); });
    return;
  }

  // Load: title reveals up, row staggers in.
  gsap.from(title, { yPercent: 110, duration: 1.1, ease: 'expo.out', delay: 0.1 });
  gsap.from(cards, { yPercent: 30, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.2 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: sec,
      start: 'top top',
      end: () => `+=${window.innerHeight * 2.6}`,
      pin: true,
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  });
  cards.forEach((c, i) => {
    const k = CLUSTER[i];
    // beat 1: row → 3D cluster
    tl.to(c, {
      x: () => (k.x - base[i].x) * u(), y: () => (k.y - base[i].y) * u(), z: () => k.z * u(),
      rotationY: k.ry, rotationX: k.rx, rotation: k.rz, ease: 'power2.inOut', duration: 0.5,
    }, i * 0.04);
    // beat 2: cluster → one deck, 01 lands last on top
    tl.fromTo(c, { '--ch': 420 }, {
      x: () => (STACK.x - base[i].x) * u(), y: () => (STACK.y - base[i].y) * u(),
      z: 0, rotationY: 0, rotationX: 0, rotation: 0, '--ch': STACK.h, ease: 'power3.inOut', duration: 0.45,
    }, 0.55 + (3 - i) * 0.03);
    tl.fromTo(nos[i], { '--fs': 20, '--lh': 33 }, { '--fs': 48, '--lh': 48, ease: 'power2.inOut', duration: 0.4 }, 0.6);
  });
  // beat 3: title reveals out downward
  tl.fromTo(title, { yPercent: 0, autoAlpha: 1 }, { yPercent: 130, ease: 'power3.in', duration: 0.22, immediateRender: false }, 1.06)
    .to(title, { autoAlpha: 0, duration: 0.04 }, 1.24);
  tl.to({}, { duration: 0.06 });

  const pinST = tl.scrollTrigger;
  // 2) deck travels down with the scroll and docks in the list part
  const travel = () => (DOCK_Y - STACK.y) * u();
  const docking = () => (DOCK_Y - 98) * u(); // scroll until the slot sits at 98 on screen
  gsap.fromTo(stage, { y: 0 }, {
    y: travel, ease: 'none', immediateRender: false,
    scrollTrigger: { start: () => pinST.end, end: () => pinST.end + docking(), scrub: true, invalidateOnRefresh: true },
  });
  // 3) after docking, the deck runs up and out faster than the page
  gsap.fromTo(stage, { yPercent: 0 }, {
    yPercent: -45, ease: 'power1.in', immediateRender: false,
    scrollTrigger: { start: () => pinST.end + docking(), end: () => pinST.end + docking() + 700 * u(), scrub: 0.6, invalidateOnRefresh: true },
  });
}

function initList({ gsap, ScrollTrigger, reduced, u }, sec) {
  const list = sec.querySelector('[data-clist]');
  const rows = [...list.querySelectorAll('[data-row]')];
  let open = null;
  let leaveT = null;
  let refreshT = null;
  const refresh = () => { clearTimeout(refreshT); refreshT = setTimeout(() => ScrollTrigger.refresh(), 120); };

  const parts = (row) => [...row.querySelectorAll('.clist__m > *')];
  rows.forEach((row) => !reduced && gsap.set(parts(row), { yPercent: 105 }));

  const close = (row) => {
    const panel = row.querySelector('[data-panel]');
    row.classList.remove('is-on');
    row.querySelector('[data-head]').setAttribute('aria-expanded', 'false');
    if (reduced) { panel.style.height = '0px'; return; }
    gsap.to(parts(row), { yPercent: 105, duration: 0.35, ease: 'power2.in', overwrite: true });
    gsap.to(panel, { height: 0, duration: 0.6, ease: 'expo.inOut', delay: 0.1, overwrite: true, onComplete: refresh });
  };
  const show = (row) => {
    clearTimeout(leaveT);
    if (open === row) return;
    if (open) close(open);
    open = row;
    list.classList.add('is-open');
    const panel = row.querySelector('[data-panel]');
    row.classList.add('is-on');
    row.querySelector('[data-head]').setAttribute('aria-expanded', 'true');
    if (reduced) { panel.style.height = 'auto'; return; }
    gsap.to(panel, { height: 'auto', duration: 0.7, ease: 'expo.inOut', overwrite: true, onComplete: refresh });
    gsap.to(parts(row), { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.25, overwrite: true });
  };
  const closeAll = () => {
    if (!open) return;
    close(open);
    open = null;
    list.classList.remove('is-open');
  };

  const canHover = window.matchMedia('(hover: hover)').matches;
  rows.forEach((row) => {
    const head = row.querySelector('[data-head]');
    if (canHover) head.addEventListener('pointerenter', () => show(row));
    head.addEventListener('focus', () => show(row));
    head.addEventListener('click', () => (open === row && !canHover ? closeAll() : show(row)));
  });
  if (canHover) {
    list.addEventListener('pointerenter', () => clearTimeout(leaveT));
    list.addEventListener('pointerleave', () => { leaveT = setTimeout(closeAll, 350); });
  }
  list.addEventListener('focusout', (e) => !list.contains(e.relatedTarget) && closeAll());
  list.addEventListener('keydown', (e) => e.key === 'Escape' && closeAll());

  if (reduced) return;
  // List rises in as it arrives under the deck.
  const heads = rows.map((r) => r.querySelector('[data-head]'));
  gsap.set(heads, { autoAlpha: 0, y: 60 * u() });
  ScrollTrigger.create({
    trigger: list,
    start: 'top 90%',
    once: true,
    onEnter: () => gsap.to(heads, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }),
  });
}
