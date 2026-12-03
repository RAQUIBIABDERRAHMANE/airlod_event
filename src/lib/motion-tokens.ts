// Animate-UI & BoardUI motion tokens and transitions
import type { Transition } from "motion/react";

export const SPRING_GENTLE: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 24,
};

export const SPRING_SMOOTH: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 28,
};

export const SPRING_BOUNCE: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 22,
};

export const TRANSITION_CUBIC = [0.22, 1, 0.36, 1] as const;

export const FADE_IN_UP = {
  initial: { opacity: 0, y: 14, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.45, ease: TRANSITION_CUBIC } as Transition,
};

export const SCALE_IN_MODAL = {
  initial: { opacity: 0, scale: 0.94, filter: "blur(6px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, scale: 0.96, filter: "blur(4px)" },
  transition: { duration: 0.28, ease: TRANSITION_CUBIC } as Transition,
};

export const BUTTON_PRESS_MOTION = {
  whileHover: { scale: 1.015 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring", stiffness: 500, damping: 25 } as Transition,
};

export const CARD_HOVER_MOTION = {
  whileHover: { y: -4 },
};
