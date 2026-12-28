import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export const DECOREA_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

/**
 * Hairline antique-gold scroll progress indicator fixed along the top edge.
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[2px] z-[90] pointer-events-none bg-gradient-to-r from-[#9C6823] via-[#C49652] to-[#E5CAA0]"
    />
  );
};

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}

/**
 * Solid, non-fading upward scroll-in wrapper for sections, headings, and editorial blocks.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 28,
  duration = 0.78,
}) => (
  <motion.div
    initial={{ y }}
    whileInView={{ y: 0 }}
    viewport={{ once: true, amount: 0.04 }}
    transition={{ duration, delay, ease: DECOREA_EASE }}
    className={`will-change-transform ${className}`}
  >
    {children}
  </motion.div>
);

interface ScrollCardItemProps {
  children: React.ReactNode;
  index: number;
  className?: string;
}

/**
 * Crisp physical rise motion for product cards (no fade — card slides cleanly upward into place).
 */
export const ScrollCardItem: React.FC<ScrollCardItemProps> = ({
  children,
  index,
  className = '',
}) => (
  <motion.div
    initial={{ y: 56 }}
    whileInView={{ y: 0 }}
    viewport={{ once: true, amount: 0.02 }}
    transition={{
      duration: 0.75,
      delay: Math.min((index % 4) * 0.08, 0.24),
      ease: DECOREA_EASE,
    }}
    className={`h-full will-change-transform ${className}`}
  >
    {children}
  </motion.div>
);
