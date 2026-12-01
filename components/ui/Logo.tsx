import React from "react";
import Image from "next/image";

interface LogoProps {
  className?: string;
  light?: boolean; // If true, renders dark text for light backgrounds. If false, renders white text for dark backgrounds.
}

export default function Logo({ className = "h-12 w-auto", light = false }: LogoProps) {
  const src = light ? "/logo.webp" : "/logo-white.webp";

  return (
    <Image
      src={src}
      alt="Bhumi Developers — Turnkey Contractors"
      width={2400}
      height={1490}
      priority
      unoptimized
      className={`object-contain select-none ${className}`}
    />
  );
}
