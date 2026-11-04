"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { LampContainer } from "./ui/lamp";
import { RealWaves } from "./RealWaves";
import { CursorRipple } from "./Chrome";

export type HeroLampCopy = {
  kicker: string;
  headline: string;
  sub: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

/**
 * HeroLamp — clean lamp hero over the h1.jpg ocean photo.
 * Photo is dimmed under a deep-abyss overlay so the white headline
 * stays crisp; the River lamp glow sits on top of the water.
 */
export function HeroLamp({ copy }: { copy: HeroLampCopy }) {
  return (
    <MotionConfig reducedMotion="user">
      <section className="hero-lamp" id="intro" aria-labelledby="hero-h">
        {/* Background photo + readability overlay */}
        <div className="hero-photo" aria-hidden="true">
          <Image
            src="/h1.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center 60%" }}
          />
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <CursorRipple />

        <LampContainer>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.7, ease: "easeInOut" }}
            className="eyebrow eyebrow-center"
          >
            <span className="dot" aria-hidden="true" />
            {copy.kicker}
          </motion.p>

          <motion.h1
            id="hero-h"
            initial={{ opacity: 0.5, y: 100 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.8, ease: "easeInOut" }}
            className="lamp-title"
          >
            {copy.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.45, duration: 0.7, ease: "easeInOut" }}
            className="lamp-sub"
          >
            {copy.sub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.55, duration: 0.7, ease: "easeInOut" }}
            className="hero-cta luxe lamp-cta"
          >
            <Link href={copy.primaryHref} className="btn primary">
              {copy.primaryLabel}
            </Link>
            <Link href={copy.secondaryHref} className="btn onDark">
              {copy.secondaryLabel}
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.7, duration: 0.8, ease: "easeInOut" }}
            className="micro-proof micro-proof-center"
          >
            <span className="stars" aria-label="Loved by clients">
              ★★★★★
            </span>
            <span>Trusted by Mara &amp; Co., Northfield, Terra Harvest · Reply within one business day</span>
          </motion.div>
        </LampContainer>

        <a href="#vision" className="scroll-cue" aria-label="Scroll to content">
          <span />
        </a>

        {/* Living shore painted directly over the photo — no block edges */}
        <div className="hero-shore" aria-hidden="true">
          <RealWaves
            height={150}
            colors={["rgba(11,60,122,0.85)", "rgba(56,182,255,0.55)", "#F8F9FA"]}
            alphas={[0.65, 0.6, 1]}
            speed={1}
            ampScale={1}
            interactive
            label="Animated ocean waves flowing into the next section"
          />
        </div>
      </section>
    </MotionConfig>
  );
}
