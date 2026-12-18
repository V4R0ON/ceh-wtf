"use client";

import React from "react";
import { motion } from "framer-motion";

interface PixelTitleProps {
  pixelText: string;
  label?: string;
  light?: boolean;
  className?: string;
}

export function PixelTitle({
  pixelText,
  label,
  light = false,
  className = "",
}: PixelTitleProps) {
  return (
    <div className={`inline-flex flex-col gap-2 ${className}`}>
      <div className="flex items-center gap-2.5">
        {/* Animated 3x3 Pixel Matrix Icon */}
        <div className="grid grid-cols-3 gap-0.5 p-1 rounded-md bg-black/[0.05] dark:bg-white/[0.08]">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((cell) => (
            <motion.span
              key={cell}
              animate={{
                opacity: [0.25, 1, 0.25],
                scale: [0.85, 1, 0.85],
              }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                delay: (cell % 4) * 0.2,
                ease: "easeInOut",
              }}
              className={`h-1.5 w-1.5 rounded-[1px] ${
                light ? "bg-white" : "bg-[#1d1d1f] dark:bg-white"
              }`}
            />
          ))}
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={`font-pixel text-2xl sm:text-4xl font-bold uppercase tracking-tight ${
            light ? "text-white" : "text-[#1d1d1f] dark:text-white"
          }`}
        >
          {pixelText}
        </motion.h2>
      </div>

      {label && (
        <p
          className={`text-[14px] font-medium ${
            light ? "text-white/60" : "text-[#6e6e73] dark:text-[#a1a1aa]"
          }`}
        >
          {label}
        </p>
      )}
    </div>
  );
}
