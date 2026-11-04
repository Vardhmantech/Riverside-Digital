"use client";

import React from "react";
import { motion, MotionConfig } from "motion/react";

/**
 * LampContainer — Riverside aurora glow.
 * Two soft light veils drift slowly over the ocean photo and breathe
 * behind the headline. No hard lines, no beams — just light on water.
 * Entrance is a single calm fade; ambience is pure CSS drift.
 */
export function LampContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div className={`lamp-root ${className}`}>
        <motion.div
          className="lamp-stage"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        >
          <div className="lamp-wash" />
          <div className="lamp-veil left" />
          <div className="lamp-veil right" />
          <div className="lamp-haze" />
          <div className="lamp-orb" />
          <div className="lamp-breath" />
        </motion.div>
        <div className="lamp-content">{children}</div>
      </div>
    </MotionConfig>
  );
}
