"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useAnimation } from "framer-motion";

const DURATION = 0.5;
const INTERVAL = 750;
const EASE = [1, 0, 0.27, 1];
const GAP = 32;

const FlipLink = ({ words }: { words: string[] }) => {
  if (words.length === 0) throw new Error("FlipLink requires at least one word.");

  const controls = useAnimation();
  const wordRef = useRef<HTMLSpanElement>(null);
  const [stepHeight, setStepHeight] = useState(0);
  const currentIndex = useRef(0);

  useEffect(() => {
    if (wordRef.current) {
      const rect = wordRef.current.getBoundingClientRect();
      setStepHeight(Math.ceil(rect.height) + GAP);
    }
  }, []);

  useEffect(() => {
    if (stepHeight === 0) return;

    const interval = setInterval(() => {
      if (currentIndex.current < words.length - 1) {
        currentIndex.current += 1;
      }

      controls.start({
        y: Math.round(-currentIndex.current * stepHeight),
        transition: { duration: DURATION, ease: EASE },
      });
    }, INTERVAL);

    return () => clearInterval(interval);
  }, [controls, stepHeight, words.length]);

  const maxChars = Math.max(...words.map((w) => w.length));

  return (
    <div className="relative w-fit py-2 overflow-hidden font-bold text-4xl md:text-6xl">
      <div
        style={{
          minWidth: `${maxChars + 1}ch`,
          height: stepHeight ? `${stepHeight - GAP}px` : "auto",
          paddingBottom: "3px",
        }}
        className="relative"
      >
        <motion.div
          animate={controls}
          initial={{ y: 0 }}
          className="flex flex-col gap-[32px]"
          style={{ willChange: "transform", backfaceVisibility: "hidden" }}
        >
          {words.map((word, i) => (
            <motion.span
              key={i}
              ref={i === 0 ? wordRef : null}
              className="flex items-center justify-center text-center"
              initial={{ opacity: 0, y: stepHeight }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: stepHeight }}
              transition={{ duration: DURATION, ease: EASE }}
            >
              {word}
            </motion.span>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default FlipLink;
