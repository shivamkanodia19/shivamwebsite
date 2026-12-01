import type { ElementType, ReactNode } from "react";
import { tileProps, type TileOptions } from "./tileProps";
import "./board.css";


type TileProps = TileOptions & {
  children?: ReactNode;
  as?: ElementType;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

/** A flat tile on the board. Light tones for things you look at; "dark" is reserved for things you can try (use DemoTile). */
export function Tile({ children, as: Component = "div", span, rows, tone, lift, flush, className, style, ...rest }: TileProps) {
  return (
    <Component {...tileProps({ span, rows, tone, lift, flush, className, style })} {...rest}>
      {children}
    </Component>
  );
}
