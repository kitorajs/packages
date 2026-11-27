import { CompositeNode, Json } from "../core/model/types.js";
import { CompositeSnapshot } from "../core/store.js";
import "../core/index.js";
//#region src/react/composite.d.ts
/** A composite node without its `kind` (what a JSX control is given). */
export type ModelCompositeSpec = Omit<CompositeNode, "kind">;
/** What `useModelComposite` hands a JSX control: its instance key, its snapshot and `setValue` (which runs the node's `write` steps). */
export interface ModelCompositeApi {
  /** The instance key (`@id`, `rows.2.@id`): the store handle and the native post name. */
  key: string;
  /** The control value (`read`), and its rule state; `undefined` until the model knows the node (first commit). */
  snapshot: CompositeSnapshot | undefined;
  /** Store a new control value through the `write` steps: one undo step, one change event. */
  setValue: (next: Json) => void;
}
/**
 * Register (in JSX) and bind a model composite. `scopes` overrides the JSX
 * scope (AutoForm resolves scopes itself rather than through ScopeContext).
 */
export declare function useModelComposite(spec: ModelCompositeSpec, opts?: {
  scopes?: readonly string[];
}): ModelCompositeApi;
//#endregion