import type { CSSProperties, ElementType, ReactNode } from "react";
import "./board.css";

type BoardProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Render element. Default "div". Use "section" with an aria-labelledby when it is a page section. */
  as?: ElementType;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

/**
 * 12-column board (gap 12). At <=1100px it becomes 6 columns, at <=720px 1 column.
 * Children are usually <Tile>s; the mobile order is the source order.
 */
export function Board({ children, className, style, as: Component = "div", ...rest }: BoardProps) {
  return (
    <Component className={["board", className].filter(Boolean).join(" ")} style={style} {...rest}>
      {children}
    </Component>
  );
}
