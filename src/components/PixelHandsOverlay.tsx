"use client";

import React, { useEffect, useRef } from "react";
import { motion, useSpring } from "framer-motion";
import {
  HAND_GRID_COLS,
  HAND_GRID_ROWS,
  LEFT_HAND_PIXELS,
  RIGHT_HAND_PIXELS,
} from "@/data/pixelHands";

const PixelHandCanvas = React.memo(function PixelHandCanvas({
  pixels,
}: {
  pixels: [number, number, number][];
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = 3;
    canvas.width = HAND_GRID_COLS * scale;
    canvas.height = HAND_GRID_ROWS * scale;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < pixels.length; i++) {
      const [x, y, shade] = pixels[i];
      const alpha = Math.min(1, shade * 1.15);
      ctx.fillStyle = `rgba(235, 235, 240, ${alpha})`;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }, [pixels]);

  return (
    <canvas
      ref={canvasRef}
      style={{ imageRendering: "pixelated" }}
      className="w-full h-auto block"
    />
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
        <PixelHandCanvas pixels={LEFT_HAND_PIXELS} />
      </motion.div>

      <motion.div
        style={{ y: targetY, x: rightReachX }}
        className="fixed -right-3 top-0 w-[180px] opacity-85 will-change-transform"
      >
        <PixelHandCanvas pixels={RIGHT_HAND_PIXELS} />
      </motion.div>
    </div>
  );
}
