"use client";

import React, { useEffect, useRef } from "react";

interface VideoBackdropProps {
  variant?: "adaptive" | "pro-dark";
}

export function VideoBackdrop({ variant = "adaptive" }: VideoBackdropProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  if (variant === "pro-dark") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <video
          ref={videoRef}
          loop
          muted
          playsInline
          preload="none"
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
        ref={videoRef}
        loop
        muted
        playsInline
        preload="none"
        className="h-full w-full object-cover opacity-[0.22] dark:opacity-[0.35] grayscale contrast-110 invert dark:invert-0 transition-opacity duration-300"
      >
        <source src="/showcase.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/55 to-white/85 dark:from-[#09090b]/80 dark:via-[#09090b]/60 dark:to-[#09090b]/85" />
    </div>
  );
}
