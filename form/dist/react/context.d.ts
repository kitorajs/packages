import { ModelScope } from "../core/model/jsx.js";
import { FormStore } from "../core/store.js";
import "../core/index.js";
import { RefObject } from "react";
//#region src/react/context.d.ts
/**
 * Internal loose store type — the ONE place a concrete `FormStore<T, TOut, TResult>`
 * is erased: context carries stores of any form, and a consumer (a field, a
 * `Form.Status<R>`) names the type it reads, as with `useField<V>`.
 */
export type AnyStore = FormStore<any, any, any>;
/** The enclosing `<Form>`'s store (null outside a form); read it with `useFormStore`. */
export declare const FormContext: import("react").Context<AnyStore | null>;
/** The array path of the enclosing <FieldArray> → lets `useArrayRow(id)` resolve without a path arg. */
export declare const ArrayContext: import("react").Context<string | null>;
/**
 * Model plumbing. Every model component (field, <When>,
 * <Variant>, <Variant.Case>, <FieldArray>) registers a node whose parent is the
 * nearest enclosing registration; the store assembles the tree from these.
 * - `ModelParentContext` — registration id of the enclosing model component (null = root)
 * - `ModelScopeContext` — the enclosing <FieldArray>s and named scopes, outermost first
 *   (assembly rewrites scoped paths relative to them and collapses rows into one template)
 * - `ModelSuppressContext` — true inside a composite field (Address/Money/…): the
 *   composite registers ONE node; its sub-inputs bind values but add no nodes
 * - `ModelOnlyContext` — true inside a phantom row (an empty array still
 *   tells the model its row template): fields register their node and nothing
 *   else — no store registration, no resources, no rendering in the document
 * - `TemplateChainContext` — names of the enclosing <FieldTemplate>s, so a
 *   phantom expansion of a template inside itself stops (no infinite recursion)
 */
export declare const ModelParentContext: import("react").Context<string | null>;
/** The enclosing `<FieldArray>`s and named scopes, outermost first (see the block above). */
export declare const ModelScopeContext: import("react").Context<readonly ModelScope[]>;
/** True inside a composite field: its sub-inputs bind values but register no model nodes. */
export declare const ModelSuppressContext: import("react").Context<boolean>;
/** True inside a phantom row: fields register their model node and nothing else. */
export declare const ModelOnlyContext: import("react").Context<boolean>;
/** Names of the enclosing `<FieldTemplate>`s, so a template nested in itself stops expanding. */
export declare const TemplateChainContext: import("react").Context<readonly string[]>;
/**
 * One enclosing value scope: a <FieldScope>, a <FieldArray> row or a
 * scoped <Wizard.Step>. `path` is the CONCRETE canonical prefix right now (a
 * row's index path is re-derived from its id on every render, so a row keeps
 * pointing at its own data after move/insert/remove). `parent` is the next
 * scope out (`null` = the form root).
 */
export interface ScopeFrame {
  path: string;
  parent: ScopeFrame | null;
}
/** The innermost value scope (see `ScopeFrame`); null at the form root. */
export declare const ScopeContext: import("react").Context<ScopeFrame | null>;
/** Concrete scope paths from the root to `frame`, outermost first (the `scopes` list expressions evaluate in). */
export declare function scopePaths(frame: ScopeFrame | null): string[];
/**
 * Resolve a field name against the enclosing scopes: `.x` is
 * relative to the nearest scope, each extra leading dot climbs one scope, `/x`
 * is form-absolute, anything else is already absolute.
 */
export declare function resolveScopedName(name: string, frame: ScopeFrame | null): string;
/** Resolve `name` against the scope this component renders in. */
export declare function useResolvedName(name: string): string;
/**
 * DOM identity of one rendered <Form>.
 *
 * Why: field ids used to equal the field path, so two forms on one page with a
 * shared field name produced duplicate ids, and `document.getElementById(path)`
 * could focus a control in the wrong form. Each <Form> now owns a `useId()`
 * prefix and its <form> element; ids and focus lookups go through both.
 */
export interface FormDom {
  idPrefix: string;
  formRef: RefObject<HTMLFormElement | null>;
  /** Regions that can bring an unrendered field into view for focus-first-error (H17); see {@link FocusRegion}. */
  regions: Set<FocusRegion>;
}
/**
 * Something that owns fields which may not be in the document right now (H17):
 * a `<Wizard>` (fields of the other steps live in a detached container), an
 * `EditableGrid` (virtualized rows are not rendered). Focus-first-error asks it
 * where its errored paths sit and lets it do the reveal.
 *
 * Ordering contract ("first" error): a region with an `anchor` takes part in
 * DOM order at that element's position, its own paths ordered by `rank`; a
 * region whose `anchor()` is null (the wizard's other steps) is DEFERRED —
 * considered only when no error is visible in the current view, earliest
 * `rank` (step order) first.
 */
export interface FocusRegion {
  /** This region's order for `path` (lower = earlier), or undefined when it does not own the path. */
  rank(path: string): number | undefined;
  /** The element standing for the region in DOM order, or null for a deferred region. */
  anchor(): Element | null;
  /** Bring `path` into the document (switch step, scroll its row in) and focus it; true once something was focused. */
  reveal(path: string): Promise<boolean>;
}
/** The `<form>` element and id prefix, so fields mint DOM ids unique per form and focus stays inside it. */
export declare const FormDomContext: import("react").Context<FormDom | null>;
/** DOM id for the control bound to `path` in the form with `idPrefix`. No prefix (no <Form>) → the bare path. */
export declare function fieldDomId(idPrefix: string | undefined, path: string): string;
/**
 * The control element for `path` inside THIS form, or null. Looks the prefixed
 * id up and rejects any element outside the form element, so a lookup can never
 * land in another form on the page.
 */
export declare function findFieldElement(dom: FormDom | null, path: string): HTMLElement | null;
/**
 * The element focus-first-error moves to for `path` inside THIS form (H17):
 * the field's control; a non-focusable control (a group) → its first
 * focusable descendant, else the group itself (made programmatically
 * focusable, `tabindex=-1`); an array-level issue → the repeater container;
 * a group-level path (`address`) → the first control under it in DOM order.
 */
export declare function findFocusTarget(dom: FormDom | null, path: string): HTMLElement | null;
/** The store of the enclosing `<Form>`; throws outside one, because a field with no store would silently do nothing. */
export declare function useFormStore(): AnyStore;
/**
 * Inside a `layout="table"` repeater cell: the ids of
 * the cell's column header and its row label, space-separated, for the
 * control's `aria-labelledby`. The column header names the cell, so the field
 * renders no visible label of its own. `null` outside a table cell.
 */
export declare const CellLabelContext: import("react").Context<string | null>;
/** One rendered repeater row: stable id and current index (for row-level controls such as RowActions). */
export interface RowFrame {
  id: string;
  index: number;
}
/** The array row being rendered (stable row id + current index), for row actions and row labels. */
export declare const RowContext: import("react").Context<RowFrame | null>;
//#endregion