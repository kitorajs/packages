import { ComponentRenderFn, HTMLProps, WithBaseUIEvent } from "./types.js";
import * as React from "react";
//#region src/react/componentProps.d.ts
/** The part's props: the element's props (handlers get `preventBaseUIHandler`) plus `className`, `style`, `render`. */
export type PartProps<ElementType extends React.ElementType, State, RenderFunctionProps = HTMLProps> = Omit<WithBaseUIEvent<React.ComponentPropsWithRef<ElementType>>, "className" | "color" | "defaultValue" | "defaultChecked" | "style"> & {
  /** CSS class applied to the element, or a function that returns a class based on the part's state. */
  className?: string | ((state: State) => string | undefined) | undefined;
  /** Replace the element with a different tag, or compose it with another component: an element or a function returning one. */
  render?: React.ReactElement | ComponentRenderFn<RenderFunctionProps, State> | undefined;
  /** Style applied to the element, or a function that returns a style based on the part's state. */
  style?: React.CSSProperties | ((state: State) => React.CSSProperties | undefined) | undefined;
};
/** `"horizontal" | "vertical"`. */
export type Orientation = "horizontal" | "vertical";
//#endregion