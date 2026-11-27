import { ReactNode } from "react";
import { DragSource } from "@kitora/dnd";
//#region src/react/dnd.d.ts
/** A stable `accept` for the builder container `containerId`, reading the latest document at call time. */
export declare function useAccept(containerId: string): (source: DragSource<unknown>) => boolean;
/** Wrap the palette and the canvas (both, so a drag crosses from one to the other). */
export declare function BuilderDndProvider({ children }: {
  /** The palette and the canvas (and anything around them). */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion