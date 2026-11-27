import { ComponentRenderFn, StateAttributesMapping } from "./types.js";
import * as React from "react";
//#region src/react/useRenderElement.d.ts
/** The props of the part a hook renders that `useRenderElement` reads itself. */
export interface RenderElementComponentProps<State> {
  /** Replace the element with a different tag or component: a `ReactElement`, or a function of the props and state that returns one. */
  render?: React.ReactElement | ComponentRenderFn<any, State> | undefined;
  /** A class name, or a function of the state that returns one. */
  className?: string | ((state: State) => string | undefined) | undefined;
  /** Inline styles, or a function of the state that returns them. */
  style?: React.CSSProperties | ((state: State) => React.CSSProperties | undefined) | undefined;
}
/** One entry of a part's props array: an object, or a getter over the props merged before it. */
export type RenderElementPropsEntry = Record<string, unknown> | ((merged: Record<string, unknown>) => Record<string, unknown>);
/** What a part adds to its own props. */
export interface RenderElementParams<State, RenderedElementType extends Element = Element> {
  /** Written as data attributes (see `getStateAttributesProps`) and passed to a `render` function. */
  state?: State | undefined;
  /** The ref(s) to attach to the rendered element, after the `render` element's own ref. */
  ref?: React.Ref<RenderedElementType> | (React.Ref<RenderedElementType> | undefined)[] | undefined;
  /**
   * Props to spread: one object, or an array merged left to right with `mergeProps` rules. An entry may be a getter
   * that receives the props merged so far and returns what replaces them (a guard that wraps a handler).
   */
  props?: Record<string, unknown> | RenderElementPropsEntry[] | undefined;
  stateAttributesMapping?: StateAttributesMapping<State> | undefined;
  /** When `false` the element is not rendered (`null`) and most of the work is skipped. @default true */
  enabled?: boolean | undefined;
}
/**
 * A part's props without the three `useRenderElement` reads itself (`render`, `className`, `style`): what is
 * left is spread on the element.
 */
export declare function omitRenderProps<Props extends RenderElementComponentProps<any>>(props: Props): Omit<Props, "render" | "className" | "style">;
/**
 * Render the element a part draws: `render` (element or function) if the caller gave one, else `element`.
 * Returns `null` when `params.enabled` is `false`, so a call that may disable itself gets `ReactElement | null`
 * and one that never does (no `enabled`) gets a `ReactElement`.
 */
export declare function useRenderElement<State, RenderedElementType extends Element>(element: string, componentProps: RenderElementComponentProps<State>, params?: RenderElementParams<State, RenderedElementType> & {
  readonly enabled?: undefined;
}): React.ReactElement;
export declare function useRenderElement<State, RenderedElementType extends Element>(element: string, componentProps: RenderElementComponentProps<State>, params?: RenderElementParams<State, RenderedElementType>): React.ReactElement | null;
/** State to data attributes: `true` is `data-key=""`, another truthy value is `data-key="value"`, falsy writes nothing. */
export declare function getStateAttributesProps<State extends Record<string, any>>(state: State, customMapping?: StateAttributesMapping<State>): Record<string, string>;
//#endregion