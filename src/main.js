import '@fontsource/smooch-sans/700.css';
import '@fontsource/smooch-sans/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/be-vietnam-pro/800.css';
import './style.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { initUI } from './modules/ui.js';
import { initHero } from './modules/hero.js';
import { initBreak } from './modules/break.js';
import { initProjects } from './modules/projects.js';
import { initUSP } from './modules/usp.js';
import { initCommunityBreak } from './modules/communityBreak.js';
import { initCommunity } from './modules/community.js';
import { initReveals } from './modules/reveals.js';
import { initFooter } from './modules/footer.js';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ctx = { gsap, ScrollTrigger, reduced, lenis: null };

/** design px → screen px */
ctx.u = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 100;

function setupScroll() {
  if (reduced) return;
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  ctx.lenis = lenis;
}

function setupAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      // pinned sections live inside pin-spacers: scroll to the spacer when present
      const target = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
      if (ctx.lenis) ctx.lenis.scrollTo(target, { duration: 1.4 });
      else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
  });
}

async function boot() {
  setupScroll();
  initUI(ctx);
  await document.fonts.ready;
  // Order matters: pinned sections must be created top → bottom.
  initHero(ctx);
  initBreak(ctx);
  initProjects(ctx);
  initUSP(ctx);
  initCommunityBreak(ctx);
  initCommunity(ctx);
  initReveals(ctx);
  initFooter(ctx);
  setupAnchors();
  ScrollTrigger.refresh();

  let w = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === w) return; // ignore mobile URL-bar resizes
    w = window.innerWidth;
    ScrollTrigger.refresh();
  });
}

boot();
