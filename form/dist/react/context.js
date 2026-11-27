"use client";
import { resolveRef } from "../core/model/expr.js";
import { createContext, useContext } from "react";
//#region src/react/context.ts
/** The enclosing `<Form>`'s store (null outside a form); read it with `useFormStore`. */
const FormContext = /* @__PURE__ */ createContext(null);
/** True when fields are inside a <When>/<Variant> branch → they register as `conditional` (unregister-on-hide). */
const ConditionalContext = /* @__PURE__ */ createContext(false);
/** The enclosing `<Variant>`'s discriminant value and case list (read by `Variant.Case` / `Variant.Default`). */
const VariantContext = /* @__PURE__ */ createContext(void 0);
/** The array path of the enclosing <FieldArray> → lets `useArrayRow(id)` resolve without a path arg. */
const ArrayContext = /* @__PURE__ */ createContext(null);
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
const ModelParentContext = /* @__PURE__ */ createContext(null);
/** The enclosing `<FieldArray>`s and named scopes, outermost first (see the block above). */
const ModelScopeContext = /* @__PURE__ */ createContext([]);
/** True inside a composite field: its sub-inputs bind values but register no model nodes. */
const ModelSuppressContext = /* @__PURE__ */ createContext(false);
/** True inside a phantom row: fields register their model node and nothing else. */
const ModelOnlyContext = /* @__PURE__ */ createContext(false);
/** Names of the enclosing `<FieldTemplate>`s, so a template nested in itself stops expanding. */
const TemplateChainContext = /* @__PURE__ */ createContext([]);
/** The innermost value scope (see `ScopeFrame`); null at the form root. */
const ScopeContext = /* @__PURE__ */ createContext(null);
/** Concrete scope paths from the root to `frame`, outermost first (the `scopes` list expressions evaluate in). */
function scopePaths(frame) {
	const out = [];
	for (let f = frame; f; f = f.parent) out.push(f.path);
	return out.toReversed();
}
/**
* Resolve a field name against the enclosing scopes: `.x` is
* relative to the nearest scope, each extra leading dot climbs one scope, `/x`
* is form-absolute, anything else is already absolute.
*/
function resolveScopedName(name, frame) {
	return resolveRef(name, scopePaths(frame));
}
/** Resolve `name` against the scope this component renders in. */
function useResolvedName(name) {
	return resolveScopedName(name, useContext(ScopeContext));
}
/** The `<form>` element and id prefix, so fields mint DOM ids unique per form and focus stays inside it. */
const FormDomContext = /* @__PURE__ */ createContext(null);
/** DOM id for the control bound to `path` in the form with `idPrefix`. No prefix (no <Form>) → the bare path. */
function fieldDomId(idPrefix, path) {
	return idPrefix ? `${idPrefix}-${path}` : path;
}
/**
* The control element for `path` inside THIS form, or null. Looks the prefixed
* id up and rejects any element outside the form element, so a lookup can never
* land in another form on the page.
*/
function findFieldElement(dom, path) {
	if (typeof document === "undefined") return null;
	const form = dom?.formRef.current ?? null;
	const el = (form?.ownerDocument ?? document).getElementById(fieldDomId(dom?.idPrefix, path));
	if (!el || form && !form.contains(el)) return null;
	return el;
}
/**
* Focusable descendants, the usual list. Used to turn a non-focusable target
* (a radio group, a fieldset) into its first control.
*/
const FOCUSABLE = "input:not([type=\"hidden\"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex=\"-1\"]), [contenteditable=\"true\"]";
/**
* The element focus-first-error moves to for `path` inside THIS form (H17):
* the field's control; a non-focusable control (a group) → its first
* focusable descendant, else the group itself (made programmatically
* focusable, `tabindex=-1`); an array-level issue → the repeater container;
* a group-level path (`address`) → the first control under it in DOM order.
*/
function findFocusTarget(dom, path) {
	const el = findFieldElement(dom, path);
	const form = dom?.formRef.current ?? null;
	if (el) return focusableIn(el);
	if (!form) return null;
	const container = Array.from(form.querySelectorAll("[data-array]")).find((n) => n.dataset.array === path);
	if (container) return focusableSelf(container);
	const prefix = fieldDomId(dom?.idPrefix, `${path}.`);
	const under = Array.from(form.querySelectorAll("[id]")).find((n) => n.id.startsWith(prefix));
	return under ? focusableIn(under) : null;
}
function focusableIn(el) {
	if (el.matches(FOCUSABLE)) return el;
	return el.querySelector(FOCUSABLE) ?? focusableSelf(el);
}
function focusableSelf(el) {
	if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
	return el;
}
/** The store of the enclosing `<Form>`; throws outside one, because a field with no store would silently do nothing. */
function useFormStore() {
	const store = useContext(FormContext);
	if (!store) throw new Error("form-react: useField/<Field> must be rendered inside <Form>.");
	return store;
}
/**
* Inside a `layout="table"` repeater cell: the ids of
* the cell's column header and its row label, space-separated, for the
* control's `aria-labelledby`. The column header names the cell, so the field
* renders no visible label of its own. `null` outside a table cell.
*/
const CellLabelContext = /* @__PURE__ */ createContext(null);
/** The array row being rendered (stable row id + current index), for row actions and row labels. */
const RowContext = /* @__PURE__ */ createContext(null);
//#endregion
export { ArrayContext, CellLabelContext, ConditionalContext, FormContext, FormDomContext, ModelOnlyContext, ModelParentContext, ModelScopeContext, ModelSuppressContext, RowContext, ScopeContext, TemplateChainContext, VariantContext, fieldDomId, findFieldElement, findFocusTarget, resolveScopedName, scopePaths, useFormStore, useResolvedName };
