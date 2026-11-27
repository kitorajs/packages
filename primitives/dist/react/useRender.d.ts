import { ComponentRenderFn, HTMLProps, StateAttributesMapping } from "./types.js";
import * as React from "react";
//#region src/react/useRender.d.ts
/** What `render` may be: an element to clone or a function returning one. */
export type UseRenderRenderProp<State = Record<string, unknown>> = React.ReactElement | ComponentRenderFn<React.HTMLAttributes<any>, State>;
/** The props of the element a hook renders, with its `ref`. */
export type UseRenderElementProps<ElementType extends React.ElementType> = React.ComponentPropsWithRef<ElementType>;
/** The props of a component built on `useRender`: the element's props plus `render`. */
export type UseRenderComponentProps<ElementType extends React.ElementType, State = {}, RenderFunctionProps = HTMLProps> = React.ComponentPropsWithRef<ElementType> & {
  /**
   * Replace the component's HTML element with a different tag, or compose it with another component.
   * Accepts a `ReactElement` or a function that returns the element to render.
   */
  render?: React.ReactElement | ComponentRenderFn<RenderFunctionProps, State> | undefined;
};
/** What `useRender` takes: the `render` prop, the ref, the state, its attribute mapping, the props, and the default tag. */
export interface UseRenderParameters<State, RenderedElementType extends Element, Enabled extends boolean | undefined> {
  /** The React element or a function that returns one to override the default element. */
  render?: UseRenderRenderProp<State> | undefined;
  /** The ref to apply to the rendered element. */
  ref?: React.Ref<RenderedElementType> | React.Ref<RenderedElementType>[] | undefined;
  /** The state of the component, passed as the second argument to the `render` function and written as data-* attributes. */
  state?: State | undefined;
  /** Custom mapping from state keys to attributes, e.g. `{ isActive: (v) => (v ? { "data-is-active": "" } : null) }`. */
  stateAttributesMapping?: StateAttributesMapping<State> | undefined;
  /** Props to spread on the element: merged with `mergeProps` rules (handlers chained, className and style joined). */
  props?: Record<string, unknown> | undefined;
  /** When `false` the hook skips most of its logic and returns `null`. @default true */
  enabled?: Enabled | undefined;
  /** The tag rendered when `render` is not given. @default "div" */
  defaultTagName?: keyof React.JSX.IntrinsicElements | undefined;
}
/** What `useRender` returns: the element, or `null` when `enabled` is `false`. */
export type UseRenderReturnValue<Enabled extends boolean | undefined> = Enabled extends false ? null : React.ReactElement;
/** `useRender.State`: empty, since each caller passes its own `State` type. */
export interface UseRenderState {}
/** Render a part's element. See the file comment for the rules. */
export declare function useRender<State extends Record<string, unknown>, RenderedElementType extends Element, Enabled extends boolean | undefined = undefined>(params: useRender.Parameters<State, RenderedElementType, Enabled>): useRender.ReturnValue<Enabled>;
export declare namespace useRender {
  type State = UseRenderState;
  type RenderProp<TState = Record<string, unknown>> = UseRenderRenderProp<TState>;
  type ElementProps<ElementType extends React.ElementType> = UseRenderElementProps<ElementType>;
  type ComponentProps<ElementType extends React.ElementType, TState = {}, RenderFunctionProps = HTMLProps> = UseRenderComponentProps<ElementType, TState, RenderFunctionProps>;
  type Parameters<TState, RenderedElementType extends Element, Enabled extends boolean | undefined> = UseRenderParameters<TState, RenderedElementType, Enabled>;
  type ReturnValue<Enabled extends boolean | undefined> = UseRenderReturnValue<Enabled>;
}
//#endregion