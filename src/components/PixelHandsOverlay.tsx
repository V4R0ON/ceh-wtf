"use client";

import React, { useEffect } from "react";
import { motion, useSpring } from "framer-motion";
import {
  HAND_GRID_COLS,
  HAND_GRID_ROWS,
  LEFT_HAND_PIXELS,
  RIGHT_HAND_PIXELS,
} from "@/data/pixelHands";

const StaticHandSvg = React.memo(function StaticHandSvg({
  pixels,
}: {
  pixels: [number, number, number][];
}) {
  return (
    <svg
      viewBox={`0 0 ${HAND_GRID_COLS} ${HAND_GRID_ROWS}`}
      className="w-full h-auto"
      shapeRendering="crispEdges"
    >
      {pixels.map(([x, y, shade], idx) => (
        <rect
          key={idx}
          x={x}
          y={y}
          width={1.04}
          height={1.04}
          fill={`rgba(235, 235, 240, ${Math.min(1, shade * 1.15)})`}
        />
      ))}
    </svg>
  );
});

export function PixelHandsOverlay() {
  const targetY = useSpring(280, { stiffness: 220, damping: 28, mass: 0.8 });
  const leftReachX = useSpring(0, { stiffness: 260, damping: 26 });
  const rightReachX = useSpring(0, { stiffness: 260, damping: 26 });

  useEffect(() => {
    let rafId = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const target = e.target as HTMLElement | null;
        if (!target) return;

        const cardOrInteractive = target.closest(
          "[data-hand-target], .silver-card, a, button"
        ) as HTMLElement | null;

        if (cardOrInteractive) {
          const rect = cardOrInteractive.getBoundingClientRect();
          const centerY = rect.top + rect.height / 2;
          const clampedY = Math.max(110, Math.min(window.innerHeight - 160, centerY));
          targetY.set(clampedY - 95);
          leftReachX.set(22);
          rightReachX.set(-22);
        } else {
          const clampedY = Math.max(110, Math.min(window.innerHeight - 160, e.clientY));
          targetY.set(clampedY - 95);
          leftReachX.set(0);
          rightReachX.set(0);
        }
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [targetY, leftReachX, rightReachX]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 hidden xl:block overflow-hidden mix-blend-difference"
      aria-hidden="true"
    >
      <motion.div
        style={{ y: targetY, x: leftReachX }}
        className="fixed -left-3 top-0 w-[180px] opacity-85 will-change-transform"
      >
        <StaticHandSvg pixels={LEFT_HAND_PIXELS} />
      </motion.div>

      <motion.div
        style={{ y: targetY, x: rightReachX }}
        className="fixed -right-3 top-0 w-[180px] opacity-85 will-change-transform"
      >
        <StaticHandSvg pixels={RIGHT_HAND_PIXELS} />
      </motion.div>
    </div>
  );
}
