import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;

export function initLenis() {
  if (lenis || reduceMotion()) return;
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), wheelMultiplier: 0.95 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export const scrollTop = (immediate = true) =>
  lenis ? lenis.scrollTo(0, { immediate }) : window.scrollTo(0, 0);
export const lockScroll = () => { lenis?.stop(); document.documentElement.style.overflow = "hidden" };
export const unlockScroll = () => { lenis?.start(); document.documentElement.style.overflow = "" };
export const scrollToEl = (el: Element) => (lenis ? lenis.scrollTo(el as HTMLElement, { offset: -80 }) : el.scrollIntoView({ behavior: "smooth" }));

export { gsap, ScrollTrigger };
