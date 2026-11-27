import * as React from "react";
//#region src/react/types.d.ts
/** Props a `render` function receives to spread on the element it returns. */
export type HTMLProps<T = any> = React.HTMLAttributes<T> & {
  /** The ref to attach to the element. */
  ref?: React.Ref<T> | undefined;
};
/**
 * Shape of the `render` function: it takes the props to spread on the element and the part's state, and
 * returns the element to render.
 */
export type ComponentRenderFn<Props, State> = (props: Props, state: State) => React.ReactElement<unknown>;
/** A synthetic event whose later (left-positioned) merged handlers can be skipped. */
export type BaseUIEvent<E extends React.SyntheticEvent<Element, Event>> = E & {
  preventBaseUIHandler: () => void;
  readonly baseUIHandlerPrevented?: boolean | undefined;
};
type WithPreventBaseUIHandler<T> = T extends ((event: infer E) => any) ? E extends React.SyntheticEvent<Element, Event> ? (event: BaseUIEvent<E>) => ReturnType<T> : T : T extends undefined ? undefined : T;
/** Adds `preventBaseUIHandler` to every synthetic-event handler in `T`. */
export type WithBaseUIEvent<T> = { [K in keyof T]: WithPreventBaseUIHandler<T[K]>; };
/** Maps one state key to the attributes it writes: return `null` to write nothing. */
export type StateAttributesMapping<State> = { [Property in keyof State]?: (state: State[Property]) => Record<string, string> | null; };
//#endregion
export {};