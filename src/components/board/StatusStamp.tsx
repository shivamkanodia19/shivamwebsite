import "./board.css";
import { sentence } from "./sentence";

/** Honest status vocabulary. Prefer these exact words. */
export type StatusWord =
  | "PROJECTED"
  | "DESIGNED"
  | "IN PHYSICIAN TESTING"
  | "PILOT"
  | "MVP DEPLOYED"
  | "MODELED"
  | "PRESENTED"
  | "VALIDATED"
  | "REPORTED"
  | "IN PROGRESS"
  | "PROPOSED"
  | "CONCEPT"
  | "INCOMING"
  | "PAPER ONLY"
  | "SHIPPED"
  | "CONTRIBUTED"
  | "DISCARDED"
  | "IN DEVELOPMENT"
  | "ILLUSTRATIVE";

type StatusStampProps = {
  status: StatusWord | (string & {});
  /** "light" for paper/white tiles (default), "dark" for dark tiles, "solid" filled with accent */
  variant?: "light" | "dark" | "solid";
  /** dashed border, e.g. STARTS SPRING 2027 */
  dashed?: boolean;
  className?: string;
};

/** Small bordered mono stamp, rotated -2deg (flat under reduced motion is not needed; it is static). */
export function StatusStamp({ status, variant = "light", dashed, className }: StatusStampProps) {
  return (
    <span className={["stamp", `stamp-${variant}`, dashed ? "stamp-dashed" : "", className].filter(Boolean).join(" ")}>
      {sentence(status)}
    </span>
  );
}
