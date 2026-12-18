"use client";

import React from "react";

interface VideoBackdropProps {
  /** "adaptive" switches cleanly between Light (white/silver) and Dark (obsidian). "pro-dark" stays deep obsidian glass. */
  variant?: "adaptive" | "pro-dark";
}

export function VideoBackdrop({ variant = "adaptive" }: VideoBackdropProps) {
  if (variant === "pro-dark") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover opacity-40 grayscale contrast-115"
        >
          <source src="/showcase.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/85 via-[#09090b]/55 to-[#09090b]/90" />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        className="h-full w-full object-cover opacity-[0.22] dark:opacity-[0.35] grayscale contrast-110 invert dark:invert-0 transition-opacity duration-300"
      >
        <source src="/showcase.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/55 to-white/85 dark:from-[#09090b]/80 dark:via-[#09090b]/60 dark:to-[#09090b]/85" />
    </div>
  );
}
