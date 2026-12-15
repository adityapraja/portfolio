"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

interface SectionHeaderProps {
  id: string;
  sectionName: string;
  className?: string;
  cursorVisible?: boolean;
  cursorId?: string;
  waitForCursor?: boolean;
}

const CHAR_TYPING_MS = 56;
const CURSOR_PRE_TYPE_DELAY_MS = 160;

export function SectionHeader({
  id,
  sectionName,
  className = "mb-10 text-center",
  cursorVisible = true,
  cursorId,
  waitForCursor = false,
}: SectionHeaderProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const nameRef = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(nameRef, { once: true, amount: 0.05 });
  const [typedCharacters, setTypedCharacters] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;

    if (waitForCursor) {
      if (!cursorVisible) {
        const resetRaf = window.requestAnimationFrame(() => setTypedCharacters(0));
        return () => window.cancelAnimationFrame(resetRaf);
      }
    } else if (!isInView) {
      return;
    }

    let count = 0;
    let intervalId = 0;
    const delayId = window.setTimeout(
      () => {
        intervalId = window.setInterval(() => {
          count += 1;
          setTypedCharacters(count);
          if (count >= sectionName.length) {
            window.clearInterval(intervalId);
          }
        }, CHAR_TYPING_MS);
      },
      waitForCursor ? CURSOR_PRE_TYPE_DELAY_MS : 0
    );

    return () => {
      window.clearTimeout(delayId);
      window.clearInterval(intervalId);
    };
  }, [cursorVisible, isInView, reduceMotion, sectionName, waitForCursor]);

  const visibleCount = reduceMotion
    ? sectionName.length
    : waitForCursor && !cursorVisible
      ? 0
      : typedCharacters;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: reduceMotion ? 0 : 0.32 }}
      className={className}
    >
      <h2
        id={id}
        className="inline-flex flex-wrap items-baseline justify-center gap-x-2 font-display text-xl font-bold tracking-tight text-white sm:gap-x-2.5 sm:text-4xl"
      >
        <span className="text-[#A1A1AA]">adityapraja</span>
        <span className="text-primary">$</span>
        <span className="sr-only">{sectionName}</span>
        <span
          ref={nameRef}
          aria-hidden="true"
          className="relative inline-grid text-left whitespace-pre align-baseline text-white"
        >
          <span className="invisible col-start-1 row-start-1">
            {sectionName}
          </span>
          <span className="col-start-1 row-start-1">
            {sectionName.slice(0, visibleCount)}
            <span
              id={cursorId}
              className={`ml-0.5 inline-block h-[0.78em] w-[0.48em] translate-y-[0.06em] bg-primary ${
                cursorVisible || reduceMotion
                  ? "animate-cursor-blink opacity-100"
                  : "opacity-0"
              }`}
            />
          </span>
        </span>
      </h2>
    </motion.div>
  );
}
