// Footer — playful wordmark (ref: fineacts.co).
// "LƯU LOAD" starts exactly as in Figma. When the footer is in view the glyphs
// drop out of formation into a Matter.js world: gravity, collisions, the cursor
// shoves them, and any glyph can be grabbed and thrown.
import Matter from 'matter-js';
import { WORDMARK } from '../data/wordmark.js';

const { Engine, Bodies, Body, Composite, Vertices, Constraint } = Matter;
const NS = 'http://www.w3.org/2000/svg';

export function initFooter(ctx) {
  const { ScrollTrigger, reduced } = ctx;
  const footer = document.querySelector('[data-footer]');
  const worldEl = footer?.querySelector('[data-world]');
  if (!worldEl) return;

  // --- measure each glyph (design px) via an off-screen SVG ---
  const probe = document.createElementNS(NS, 'svg');
  probe.setAttribute('width', '0');
  probe.setAttribute('height', '0');
  probe.style.position = 'absolute';
  document.body.appendChild(probe);
  const glyphs = WORDMARK.map((g) => {
    const group = document.createElementNS(NS, 'g');
    const pts = [];
    g.paths.forEach((d) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      group.appendChild(p);
    });
    probe.appendChild(group);
    group.querySelectorAll('path').forEach((p) => {
      const L = p.getTotalLength();
      const step = Math.max(4, L / 160);
      for (let s = 0; s <= L; s += step) {
        const q = p.getPointAtLength(s);
        pts.push({ x: q.x, y: q.y });
      }
    });
    const bb = group.getBBox();
    const hull = Vertices.hull(pts);
    const c = Vertices.centre(hull);
    return { ...g, bb, hull, c };
  });
  probe.remove();

  // --- DOM glyphs ---
  glyphs.forEach((g) => {
    const el = document.createElement('div');
    el.className = 'glyph';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `${g.bb.x} ${g.bb.y} ${g.bb.width} ${g.bb.height}`);
    svg.setAttribute('fill', '#FFF11C');
    g.paths.forEach((d) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    el.appendChild(svg);
    worldEl.appendChild(el);
    g.el = el;
    g.svg = svg;
  });

  let u = ctx.u();
  const layoutStatic = () => {
    u = ctx.u();
    glyphs.forEach((g) => {
      g.svg.setAttribute('width', g.bb.width * u);
      g.svg.setAttribute('height', g.bb.height * u);
      g.el.style.transformOrigin = `${(g.c.x - g.bb.x) * u}px ${(g.c.y - g.bb.y) * u}px`;
      g.el.style.transform = `translate(${g.bb.x * u}px, ${g.bb.y * u}px)`;
    });
  };
  layoutStatic();

  if (reduced) {
    glyphs.forEach((g) => (g.el.style.pointerEvents = 'none'));
    window.addEventListener('resize', layoutStatic);
    return;
  }

  // --- physics ---
  let engine = null;
  let raf = 0;
  let running = false;
  let released = false;
  let visible = false;
  let pusher = null;
  let drag = null;
  const pointer = { x: -9999, y: -9999, px: -9999, py: -9999, inside: false };

  const build = () => {
    if (engine) {
      Composite.clear(engine.world, false);
      Engine.clear(engine);
    }
    u = ctx.u();
    layoutStatic();
    engine = Engine.create({ gravity: { x: 0, y: 1.1 }, enableSleeping: false });
    const W = footer.offsetWidth;
    const H = footer.offsetHeight;
    const T = 400;
    const walls = [
      Bodies.rectangle(W / 2, H + T / 2, W * 3, T, { isStatic: true }), // floor
      Bodies.rectangle(-T / 2, H / 2 - H, T, H * 4, { isStatic: true }), // left
      Bodies.rectangle(W + T / 2, H / 2 - H, T, H * 4, { isStatic: true }), // right
      Bodies.rectangle(W / 2, -260 * u - T / 2, W * 3, T, { isStatic: true }), // ceiling
    ];
    // keep the link columns readable: glyphs pile on/around this block
    const bx = 0, by = 392 * u, bw = 560 * u, bh = H - by;
    walls.push(Bodies.rectangle(bx + bw / 2, by + bh / 2, bw, bh, { isStatic: true, chamfer: { radius: 12 * u } }));

    glyphs.forEach((g) => {
      const verts = g.hull.map((p) => ({ x: p.x * u, y: p.y * u }));
      const body = Bodies.fromVertices(g.c.x * u, g.c.y * u, [verts], {
        restitution: 0.25,
        friction: 0.35,
        frictionAir: 0.012,
        density: 0.0016,
      });
      Body.setPosition(body, { x: g.c.x * u, y: g.c.y * u });
      Body.setStatic(body, !released);
      g.body = body;
    });

    pusher = Bodies.circle(-9999, -9999, 64 * u, { isStatic: true });
    Composite.add(engine.world, [...walls, ...glyphs.map((g) => g.body), pusher]);
  };

  const render = () => {
    glyphs.forEach((g) => {
      const { x, y } = g.body.position;
      const ox = (g.c.x - g.bb.x) * u;
      const oy = (g.c.y - g.bb.y) * u;
      g.el.style.transform = `translate(${x - ox}px, ${y - oy}px) rotate(${g.body.angle}rad)`;
    });
  };

  let lastT = 0;
  const tick = (t) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(32, t - (lastT || t)) || 16.67;
    lastT = t;
    // cursor shoves glyphs
    if (pointer.inside && !drag) {
      Body.setPosition(pusher, { x: pointer.x, y: pointer.y }, true);
    } else {
      Body.setPosition(pusher, { x: -9999, y: -9999 });
    }
    if (drag) drag.c.pointA = { x: pointer.x, y: pointer.y };
    Engine.update(engine, dt);
    render();
  };
  const start = () => {
    if (running) return;
    running = true;
    lastT = 0;
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const release = () => {
    if (released) return;
    released = true;
    glyphs.forEach((g, i) => {
      Body.setStatic(g.body, false);
      Body.setVelocity(g.body, { x: (Math.random() - 0.5) * 6 * u, y: -(2 + Math.random() * 4) * u });
      Body.setAngularVelocity(g.body, (Math.random() - 0.5) * 0.06 + (i % 2 ? 0.015 : -0.015));
    });
    footer.querySelector('[data-hint]')?.classList.add('is-on');
    start();
  };

  build();

  // Let the wordmark be read in formation first, then it tumbles.
  let pending = null;
  ScrollTrigger.create({
    trigger: footer,
    start: () => (footer.offsetHeight <= window.innerHeight ? 'bottom 102%' : 'top 20%'),
    onEnter: () => (pending = window.setTimeout(release, 700)),
    onLeaveBack: () => window.clearTimeout(pending),
  });
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (!released) return;
      visible ? start() : stop();
    },
    { threshold: 0 }
  ).observe(footer);

  // --- pointer ---
  const local = (e) => {
    const r = footer.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  footer.addEventListener('pointermove', (e) => {
    const p = local(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = e.pointerType === 'mouse';
  });
  footer.addEventListener('pointerleave', () => (pointer.inside = false));

  glyphs.forEach((g) => {
    g.el.addEventListener('pointerdown', (e) => {
      if (!released) release();
      e.preventDefault();
      g.el.setPointerCapture(e.pointerId);
      g.el.classList.add('is-drag');
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
      const b = g.body;
      const off = Matter.Vector.rotate({ x: p.x - b.position.x, y: p.y - b.position.y }, -b.angle);
      const c = Constraint.create({ pointA: { x: p.x, y: p.y }, bodyB: b, pointB: off, stiffness: 0.12, damping: 0.08, length: 0 });
      Composite.add(engine.world, c);
      drag = { c, g };
    });
    const end = () => {
      if (!drag || drag.g !== g) return;
      Composite.remove(engine.world, drag.c);
      g.el.classList.remove('is-drag');
      drag = null;
    };
    g.el.addEventListener('pointermove', (e) => {
      if (drag?.g === g) {
        const p = local(e);
        pointer.x = p.x;
        pointer.y = p.y;
      }
    });
    g.el.addEventListener('pointerup', end);
    g.el.addEventListener('pointercancel', end);
  });

  // Rebuild on width change (keeps glyph positions proportional)
  let w = window.innerWidth;
  let to = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === w) return;
    const ratio = window.innerWidth / w;
    w = window.innerWidth;
    clearTimeout(to);
    to = setTimeout(() => {
      const snap = glyphs.map((g) => ({ x: g.body.position.x * ratio, y: g.body.position.y * ratio, a: g.body.angle }));
      build();
      if (released)
        glyphs.forEach((g, i) => {
          Body.setPosition(g.body, { x: snap[i].x, y: snap[i].y });
          Body.setAngle(g.body, snap[i].a);
        });
      render();
    }, 150);
  });
}
