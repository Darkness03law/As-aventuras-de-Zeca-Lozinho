// Fade overlay (DOM) — parity com Fader do Godot

import gsap from "gsap";
import { FADE_DURATION } from "../core/Constants";

const el = document.getElementById("fader")!;

export function fadeOut(): Promise<void> {
  return new Promise((resolve) => {
    el.style.pointerEvents = "auto";
    gsap.to(el, { opacity: 1, duration: FADE_DURATION, onComplete: resolve });
  });
}

export function fadeIn(): Promise<void> {
  return new Promise((resolve) => {
    gsap.to(el, {
      opacity: 0,
      duration: FADE_DURATION,
      onComplete: () => {
        el.style.pointerEvents = "none";
        resolve();
      },
    });
  });
}
