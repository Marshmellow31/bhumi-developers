"use client";

import { motion, type Variants } from "framer-motion";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  as?: "h1" | "h2";
  subtitle?: string;
  align?: "left" | "center" | "right";
  light?: boolean;
  animate?: boolean;
}

const ease = [0.16, 1, 0.3, 1] as const;

const itemVariants: Variants = {
  hidden: { y: "110%" },
  visible: {
    y: "0%",
    transition: { duration: 0.85, ease }
  }
};

const lineVariants: Variants = {
  hidden: { scaleX: 0 },
  visible: {
    scaleX: 1,
    transition: { duration: 0.7, delay: 0.2, ease: "easeOut" }
  }
};

const subtitleVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.25, ease: "easeOut" }
  }
};

export default function SectionHeading({
  eyebrow,
  title,
  as = "h2",
  subtitle,
  align = "center",
  light = false,
  animate = false,
}: SectionHeadingProps) {
  const Heading = as === "h1" ? motion.h1 : motion.h2;
  const alignClass = {
    left:   "text-left  items-start",
    center: "text-center items-center",
    right:  "text-right  items-end",
  }[align];

  return (
    <motion.div
      initial="hidden"
      {...(animate
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: { once: true, amount: 0.2 } })}
      className={`flex flex-col gap-3 ${alignClass}`}
    >
      {eyebrow && (
        <div className="overflow-hidden">
          <motion.span
            variants={itemVariants}
            className={`block text-xs tracking-[0.3em] uppercase font-semibold font-body ${
              light ? "text-white/50" : "text-muted"
            }`}
          >
            {eyebrow}
          </motion.span>
        </div>
      )}

      <div className="overflow-hidden">
        <Heading
          variants={itemVariants}
          className={`text-3xl md:text-4xl lg:text-5xl font-bold leading-tight font-heading ${
            light ? "text-white" : "text-primary"
          }`}
          style={{ fontFamily: "var(--font-playfair)" }}
        >
          {title}
        </Heading>
      </div>

      {eyebrow && (
        <motion.div
          variants={lineVariants}
          style={{ originX: align === "right" ? 1 : align === "center" ? 0.5 : 0 }}
          className={`w-10 h-px ${light ? "bg-champagne/50" : "bg-champagne"} ${
            align === "center" ? "self-center" : align === "right" ? "self-end" : "self-start"
          }`}
        />
      )}

      {subtitle && (
        <motion.p
          variants={subtitleVariants}
          className={`text-base md:text-lg max-w-2xl leading-relaxed font-body mt-2 ${
            light ? "text-white/50" : "text-muted"
          }`}
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}
