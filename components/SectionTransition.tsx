"use client";

import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

export function SectionTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.98", "end 0.02"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const opacity = useTransform(
    smoothProgress,
    [0, 0.22, 0.78, 1],
    [0.06, 1, 1, 0.14]
  );
  const y = useTransform(smoothProgress, [0, 0.24, 0.78, 1], [42, 0, 0, -24]);

  if (prefersReduced) {
    return <div>{children}</div>;
  }

  return (
    <div ref={ref} className="relative">
      <motion.div style={{ opacity, y }}>{children}</motion.div>
    </div>
  );
}
