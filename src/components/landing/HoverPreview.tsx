import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

type Preview = { src: string; position?: string };

/**
 * Wraps a list. Rows call `bind(preview)`; hovering one with a mouse shows its picture next to the
 * cursor. Mouse only: touch and keyboard users get the row itself, and the picture is decoration.
 */
export function HoverPreview({ children }: { children: (bind: (preview?: Preview) => object) => ReactNode }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const reduced = useReducedMotion();
  const placed = useRef(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 380, damping: 34, mass: 0.6 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  const move = (event: PointerEvent) => {
    const left = Math.min(event.clientX + 24, window.innerWidth - 256);
    const top = Math.max(12, Math.min(event.clientY - 150, window.innerHeight - 172));
    x.set(left);
    y.set(top);
    if (!placed.current || reduced) {
      sx.jump(left);
      sy.jump(top);
      placed.current = true;
    }
  };

  const bind = (next?: Preview) =>
    next
      ? {
          onPointerEnter: (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            move(event);
            setPreview(next);
          },
          onPointerMove: (event: PointerEvent) => {
            if (event.pointerType === "mouse") move(event);
          },
          onPointerLeave: () => {
            placed.current = false;
            setPreview(null);
          },
        }
      : {};

  return (
    <>
      {children(bind)}
      {createPortal(
        <AnimatePresence>
          {preview ? (
            <motion.div
              key={preview.src}
              className="hover-preview"
              aria-hidden="true"
              style={{ x: sx, y: sy }}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
            >
              <img src={preview.src} alt="" style={{ objectPosition: preview.position }} />
            </motion.div>
          ) : null}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
