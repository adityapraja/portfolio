import { animate } from "motion/react";

let activeScrollAnimation: ReturnType<typeof animate> | null = null;

export function smoothScrollTo(id: string) {
  if (typeof window === "undefined") return;
  const target = document.getElementById(id);
  if (!target) return;

  const prefersReduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const offset = id === "hero" ? 0 : 64;
  const targetY = Math.max(
    0,
    target.getBoundingClientRect().top + window.scrollY - offset
  );

  if (prefersReduced) {
    window.scrollTo(0, targetY);
    return;
  }

  activeScrollAnimation?.stop();

  const stopOnUserInput = () => {
    activeScrollAnimation?.stop();
    cleanup();
  };

  const cleanup = () => {
    window.removeEventListener("wheel", stopOnUserInput);
    window.removeEventListener("touchstart", stopOnUserInput);
  };

  window.addEventListener("wheel", stopOnUserInput, { passive: true, once: true });
  window.addEventListener("touchstart", stopOnUserInput, {
    passive: true,
    once: true,
  });

  activeScrollAnimation = animate(window.scrollY, targetY, {
    duration: 0.55,
    ease: [0.22, 1, 0.36, 1],
    onUpdate: (latest) => window.scrollTo(0, latest),
    onComplete: cleanup,
    onStop: cleanup,
  });
}
