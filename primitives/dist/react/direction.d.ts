import { Direction } from "../core/direction.js";
import * as React from "react";
//#region src/react/direction.d.ts
/** Props of {@link DirectionProvider}. */
export interface DirectionProviderProps {
  /** The parts that follow the direction. */
  children?: React.ReactNode;
  /** The reading direction of the text. @default "ltr" */
  direction?: Direction | undefined;
}
/** Tell the parts below which way text reads, so their arrow keys, placement and sliders follow it. */
export declare function DirectionProvider({ direction, children }: DirectionProviderProps): React.ReactElement;
export declare namespace DirectionProvider {
  var displayName: string;
}
/** The nearest provider's direction; `"ltr"` outside one. */
export declare function useDirection(): Direction;
//#endregion