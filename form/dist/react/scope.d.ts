import { Text } from "../core/model/types.js";
import { ModelScope } from "../core/model/jsx.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/react/scope.d.ts
/** Provide a value scope (and, when given, a model scope) to `children`. Shared by every scope-opening component. */
export declare function ScopeProvider({ path, model, children }: {
  /** Concrete path prefix that relative names below resolve against. */
  path: string;
  /** Model scope to push for model assembly; omit to open a value scope only. */
  model?: ModelScope;
  /** The subtree inside the scope. */
  children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export interface FieldScopeProps {
  /** The object path this scope opens; itself relative-capable (`.address` inside a row). */
  name: string;
  /** Model label of the group node. */
  label?: Text;
  /** Fields and layout inside the scope; their relative names resolve under `name`. */
  children: ReactNode;
}
/**
 * A named object scope: every relative name inside resolves under
 * `name`. Compiles to a `group` node, exactly what `f.group(name, …)` writes,
 * so a reusable sub-form (`<FieldScope name="shipping"><AddressFields /></FieldScope>`)
 * is the same model whichever front-end built it.
 */
export declare function FieldScope({ name, label, children }: FieldScopeProps): import("react/jsx-runtime").JSX.Element;
/** The scope a component renders in, typed by the author's view of it (see {@link useScope}). */
export interface ScopeApi<S> {
  /** Concrete prefix of this scope ("" at the form root). */
  path: string;
  /** Current value at the scope (the row / sub-object). */
  value: S | undefined;
  /** A typed relative name for a key of the scope: `rel("line1")` → `".line1"`. */
  rel: <K extends string & keyof S>(key: K) => `.${K}`;
}
/**
 * Read the enclosing scope as `S`. A reusable sub-form declares the
 * shape it expects; `expect` lists keys it reads, and mounting it where the
 * scope's value is an object missing one of them is reported loudly
 * (console.error), never a silent new field. `rel` gives typed relative names
 * (JSX children cannot be contextually typed by their parent, so this is the
 * typed path inside a sub-form).
 */
export declare function useScope<S>(opts?: {
  expect?: ReadonlyArray<string & keyof S>;
}): ScopeApi<S>;
export interface FieldTemplateProps {
  /** Template name: `templates[name]` in the model; a `use` node marks each instance. */
  name: string;
  /** The template body, rendered for this instance. */
  children: ReactNode;
}
/**
 * Render `children` as an instance of a named template (recursive
 * forms). Registers a `use` node where it stands; its rendered children become
 * the body of `templates[name]` (all instances render the same body, so the
 * first one that rendered any defines it). Inside a phantom row a template
 * already being expanded higher up renders only its `use` node — the body is
 * known — which is what stops a recursive template from expanding forever.
 */
export declare function FieldTemplate({ name, children }: FieldTemplateProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion