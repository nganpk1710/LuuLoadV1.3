// Community page
// 1) Scatter → stack (ref: Dirty Hands): the 4-card row breaks apart into a
//    3D cluster at different depths, then converges into one centred deck.
//    Pinned + scrubbed so the camera-like move follows the scrollbar.
// 2) Deck + list: picking a group lifts its card out of the deck and lays it
//    back on top (shuffle), the active name turns ExtraBold.

// Figma: row top 224, card 442×420 → stack at 744,208, 442×492.
const STACK = { x: 744, y: 208, w: 442, h: 492 };
// Mid-flight cluster: target left/top (design px), depth, tilt.
const CLUSTER = [
  { x: 380, y: 150, z: -260, ry: 22, rx: -8, rz: -4 },
  { x: 640, y: 300, z: 180, ry: 12, rx: 6, rz: 3 },
  { x: 990, y: 90, z: -520, ry: -14, rx: -6, rz: 2 },
  { x: 1180, y: 280, z: -120, ry: -24, rx: 8, rz: -3 },
];

export function initCommunityPage(ctx) {
  initScatter(ctx);
  initDeck(ctx);
}

function initScatter({ gsap, ScrollTrigger, reduced, u }) {
  const sec = document.querySelector('[data-cscatter]');
  if (!sec) return;
  const cards = [...sec.querySelectorAll('[data-scatter]')];
  const nos = cards.map((c) => c.querySelector('.card__no'));
  const base = cards.map((c) => ({ x: +c.style.getPropertyValue('--x'), y: +c.style.getPropertyValue('--y') }));

  if (reduced) {
    // Final layout only.
    cards.forEach((c) => {
      c.style.setProperty('--x', STACK.x);
      c.style.setProperty('--y', STACK.y);
      c.style.setProperty('--ch', STACK.h);
    });
    nos.forEach((n) => { n.style.setProperty('--fs', 48); n.style.setProperty('--lh', 48); });
    return;
  }

  // Row enters first (stagger up), then scroll takes over.
  gsap.from(cards, { yPercent: 30, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.15 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: sec,
      start: 'top top',
      end: () => `+=${window.innerHeight * 2.2}`,
      pin: true,
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  });

  cards.forEach((c, i) => {
    const k = CLUSTER[i];
    // beat 1: break the row apart into depth (0 → 0.5)
    tl.to(c, {
      x: () => (k.x - base[i].x) * u(),
      y: () => (k.y - base[i].y) * u(),
      z: () => k.z * u(),
      rotationY: k.ry, rotationX: k.rx, rotation: k.rz,
      ease: 'power2.inOut', duration: 0.5,
    }, i * 0.04);
    // beat 2: converge into one deck (0.55 → 1), slight stagger so 01 lands last on top
    tl.fromTo(c, { '--ch': 420 }, {
      x: () => (STACK.x - base[i].x) * u(),
      y: () => (STACK.y - base[i].y) * u(),
      z: 0, rotationY: 0, rotationX: 0, rotation: 0,
      '--ch': STACK.h,
      ease: 'power3.inOut', duration: 0.45,
    }, 0.55 + (3 - i) * 0.03);
    tl.fromTo(nos[i], { '--fs': 20, '--lh': 33 }, { '--fs': 48, '--lh': 48, ease: 'power2.inOut', duration: 0.4 }, 0.6);
  });
  // tiny hold at the end so the deck reads before unpinning
  tl.to({}, { duration: 0.12 });
}

function initDeck({ gsap, ScrollTrigger, reduced, u }) {
  const sec = document.querySelector('[data-cdeck]');
  if (!sec) return;
  const cards = [...sec.querySelectorAll('[data-deck-card]')];
  const items = [...sec.querySelectorAll('[data-deck-item]')];
  // order[0] = top of deck
  let order = cards.map((_, i) => i);
  let busy = null;
  const OFF = [0, 1, 2, 3].map((d) => ({ y: -d * 10, r: d === 0 ? 0 : (d % 2 ? -1 : 1) * d * 1.5 }));

  const layout = (animate = true) => {
    order.forEach((ci, depth) => {
      const c = cards[ci];
      c.style.zIndex = 10 - depth;
      const v = { y: OFF[depth].y * u(), rotation: OFF[depth].r, scale: 1 - depth * 0.03 };
      animate && !reduced ? gsap.to(c, { ...v, duration: 0.6, ease: 'expo.out', overwrite: 'auto' }) : gsap.set(c, v);
    });
  };

  const activate = (i) => {
    items.forEach((it, j) => {
      it.classList.toggle('is-on', j === i);
      it.setAttribute('aria-pressed', j === i ? 'true' : 'false');
    });
    if (order[0] === i) return;
    const c = cards[i];
    busy?.kill();
    order = [i, ...order.filter((x) => x !== i)];
    if (reduced) return layout(false);
    // Lift out to the right, swap z-order mid-air, settle on top.
    busy = gsap.timeline()
      .to(c, { x: 300 * u(), y: -40 * u(), rotation: 8, duration: 0.32, ease: 'power2.out' })
      .add(() => { c.style.zIndex = 20; })
      .to(c, { x: 0, duration: 0.55, ease: 'expo.out' })
      .add(() => layout(true), '<');
  };

  layout(false);
  const canHover = window.matchMedia('(hover: hover)').matches;
  items.forEach((it, i) => {
    it.addEventListener('click', () => activate(i));
    it.addEventListener('focus', () => activate(i));
    if (canHover) it.addEventListener('pointerenter', () => activate(i));
  });

  if (reduced) return;
  // Enter: deck fans in, list staggers up.
  gsap.set(cards, { autoAlpha: 0, yPercent: 20 });
  gsap.set(items, { autoAlpha: 0, y: 60 * u() });
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 75%',
    once: true,
    onEnter: () => {
      gsap.to(cards, { autoAlpha: 1, yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: { each: 0.08, from: 'end' } });
      gsap.to(items, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.25 });
    },
  });
}
