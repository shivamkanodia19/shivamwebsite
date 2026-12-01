/** Reveal-once props for framer-motion tiles: opacity 0 to 1, y 16 to 0, scale .985 to 1 (DIRECTION 2, motion 1).
 *  <motion.div {...revealOnce}>...</motion.div>   Stagger rows with transition={{ ...revealOnce.transition, delay: i * 0.06 }}. */
export const revealOnce = {
  initial: { opacity: 0, y: 16, scale: 0.985 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, amount: 0.25 },
  transition: { type: "spring", stiffness: 260, damping: 30 },
} as const;
