"use client";
import "../core/model/types.js";
import { resolveRef, truthy } from "../core/model/expr.js";
import { textOf } from "../core/model/runtime.js";
import { embedDef } from "../core/model/embed.js";
import { ModelSuppressContext, useFormStore, useResolvedName } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useForm, useIsoLayoutEffect, useModelNode } from "../react/hooks.js";
import { FieldArray, rowFromTemplate } from "../react/field-array.js";
import { FormHelpProvider } from "../react/help.js";
import { Form } from "../react/components.js";
import { Wizard } from "../react/wizard.js";
import { FormGrid, Section } from "../fields/layout.js";
import { FieldNodeContext } from "../fields/field-help.js";
import { CompositeField } from "../fields/composite-paths.js";
import { WizardNav, WizardProgress } from "../fields/wizard-chrome.js";
import { fromManifest } from "./manifest.js";
import { toCols, toSpan } from "./registry.js";
import { defaultWidgets } from "./widgets.js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
//#region src/auto/auto-form.tsx
/**
* The English words of the array controls. AutoForm draws them from the form's message catalog (`fieldArray.add`,
* `fieldArray.remove`), so they follow its locale; a node's `addLabel` replaces the first. Kept for code that reads it.
*/
const AUTO_FORM_LABELS = {
	add: "Add",
	remove: "Remove"
};
/** Grid of one array row: stacked on phones, two columns from `sm`. */
const ROW_COLS = {
	base: 1,
	sm: 2
};
/** A loaded option: `{ value, label? }` records or bare values. */
function toSelectOption(o) {
	if (typeof o === "object" && o !== null && "value" in o) {
		const value = String(o.value);
		return {
			value,
			label: "label" in o && o.label != null ? String(o.label) : value
		};
	}
	return {
		value: String(o),
		label: String(o)
	};
}
/** Display formats a `display` node may name in `props.format`. */
const DISPLAY_FORMATS = {
	usd: (v) => typeof v === "number" ? new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD"
	}).format(v) : "",
	hours: (v) => typeof v === "number" ? `${v} h` : ""
};
const AutoContext = /* @__PURE__ */ createContext(null);
function useAuto() {
	const ctx = useContext(AutoContext);
	if (!ctx) throw new Error("form-auto: <AutoField> must be rendered inside <AutoForm> or <AutoFormProvider>.");
	return ctx;
}
/** Re-evaluate `cond` in `scopes` on every form event (a boolean snapshot is stable). */
function useCond(cond, scopes) {
	const store = useFormStore();
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getSnapshot = useCallback(() => truthy(store.evaluate(cond, { scopes })), [
		store,
		cond,
		scopes
	]);
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
function Gate({ cond, scopes, children }) {
	return useCond(cond ?? true, scopes) ? /* @__PURE__ */ jsx(Fragment, { children }) : null;
}
/** Is `path` active in the model (subscribed to its record)? */
function useActive(path) {
	const store = useFormStore();
	const subscribe = useCallback((cb) => store.subscribe(path, cb), [store, path]);
	const getSnapshot = useCallback(() => store.getState(path).active, [store, path]);
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
/** Options for a widget: static from the node, computed (record) or loaded (resource). */
function useWidgetOptions(path, node) {
	const store = useFormStore();
	const msg = useMessages();
	const subscribe = useCallback((cb) => store.subscribe(path, cb), [store, path]);
	const getRecordOptions = useCallback(() => store.getState(path).options, [store, path]);
	const getResourceOptions = useCallback(() => store.getResource(path).options, [store, path]);
	const getServerResourceOptions = useCallback(() => store.getResourceAtStart(path).options, [store, path]);
	const recordOptions = useSyncExternalStore(subscribe, getRecordOptions, getRecordOptions);
	const resourceOptions = useSyncExternalStore(subscribe, getResourceOptions, getServerResourceOptions);
	if (recordOptions) return recordOptions.map((o) => toWidgetOption(o, msg));
	if (resourceOptions) return resourceOptions.map(toSelectOption);
	return Array.isArray(node.options) ? node.options.map((o) => toWidgetOption(o, msg)) : [];
}
/** A definition's option for a widget: its texts in the form's language, and what a card shows when the option has it. */
function toWidgetOption(o, msg) {
	return {
		value: String(o.value),
		label: textOf(o.label, "", msg),
		...o.disabled === true ? { disabled: true } : {},
		...o.description === void 0 ? {} : { description: textOf(o.description, "", msg) },
		...o.meta === void 0 ? {} : { meta: textOf(o.meta, "", msg) },
		...o.help === void 0 ? {} : { help: o.help }
	};
}
/** One field node through the registry; an unknown type is a visible error (never silently nothing). */
function AutoWidget({ node, scopes, labelOverride }) {
	const { widgets, presentation } = useAuto();
	const path = resolveRef(node.name, scopes);
	const entry = widgets.get(node.type);
	const options = useWidgetOptions(path, node);
	const active = useActive(path);
	const msg = useMessages();
	useEffect(() => {
		if (!entry) console.warn(`[form-auto] no widget registered for type "${node.type}" (field "${path}"); rendering an error placeholder`);
	}, [
		entry,
		node.type,
		path
	]);
	if (!entry) return /* @__PURE__ */ jsxs("div", {
		role: "alert",
		className: "rounded border border-destructive/40 px-2 py-1 text-xs text-destructive",
		children: [
			"No widget for type \"",
			node.type,
			"\" at \"",
			path,
			"\""
		]
	});
	if (!active) return null;
	const Widget = entry.component;
	const pres = presentation.get(node.name);
	return /* @__PURE__ */ jsx(FieldNodeContext.Provider, {
		value: node,
		children: /* @__PURE__ */ jsx(Widget, {
			name: path,
			node,
			help: node.help,
			labelAddon: pres?.labelAddon,
			labelEnd: pres?.labelEnd,
			label: labelOverride ?? pres?.label ?? (node.label === void 0 ? void 0 : textOf(node.label, "", msg)),
			description: pres?.description ?? (node.description === void 0 ? void 0 : textOf(node.description, "", msg)),
			placeholder: node.placeholder === void 0 ? void 0 : textOf(node.placeholder, "", msg),
			options,
			props: node.props ?? {},
			span: toSpan(node.layout?.span)
		})
	});
}
function AutoDisplay({ name, label, format }) {
	const store = useFormStore();
	const subscribe = useCallback((cb) => store.subscribe(name, cb), [store, name]);
	const getSnapshot = useCallback(() => store.getState(name).value, [store, name]);
	const value = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	const fmt = format ? DISPLAY_FORMATS[format] : void 0;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-baseline justify-between gap-2 text-[13px]",
		children: [label ? /* @__PURE__ */ jsx("span", {
			className: "text-muted-foreground",
			children: label
		}) : null, /* @__PURE__ */ jsx("output", {
			className: "tabular-nums",
			children: fmt ? fmt(value) : value == null ? "" : String(value)
		})]
	});
}
/**
* N11 — a display node with `value: { resource }`: the value a named loader produced
* from other fields, read from the path's resource state (never from the form values),
* with its loading and error states.
*/
function AutoResourceDisplay({ name, label, format }) {
	const store = useFormStore();
	const msg = useMessages();
	const subscribe = useCallback((cb) => store.subscribe(name, cb), [store, name]);
	const getSnapshot = useCallback(() => store.getResource(name), [store, name]);
	const getServerSnapshot = useCallback(() => store.getResourceAtStart(name), [store, name]);
	const res = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	const fmt = format ? DISPLAY_FORMATS[format] : void 0;
	const shown = res.loading ? msg.t("picker.loading") : res.error !== void 0 || res.value == null ? "" : fmt ? fmt(res.value) : String(res.value);
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1 text-[13px]",
		"data-resource-display": res.loading ? "loading" : res.error !== void 0 ? "error" : "ready",
		children: [
			label ? /* @__PURE__ */ jsx("span", {
				className: "font-medium",
				children: label
			}) : null,
			/* @__PURE__ */ jsx("output", {
				"aria-live": "polite",
				"aria-busy": res.loading || void 0,
				className: res.loading ? "text-muted-foreground" : "break-all",
				children: shown
			}),
			res.error !== void 0 && !res.loading ? /* @__PURE__ */ jsx("small", {
				role: "alert",
				className: "text-xs text-destructive",
				children: res.error
			}) : null
		]
	});
}
function AutoArray({ node, scopes }) {
	const path = resolveRef(node.name, scopes);
	const msg = useMessages();
	return /* @__PURE__ */ jsx(FieldArray, {
		name: path,
		children: (arr) => /* @__PURE__ */ jsxs("div", {
			className: "space-y-2",
			role: "group",
			"aria-label": node.label === void 0 ? path : textOf(node.label, "", msg),
			children: [
				node.label !== void 0 ? /* @__PURE__ */ jsx("p", {
					className: "text-[13px] font-medium",
					children: textOf(node.label, "", msg)
				}) : null,
				arr.rows.length === 0 && node.emptyText !== void 0 ? /* @__PURE__ */ jsx("p", {
					className: "text-[13px] text-muted-foreground",
					children: textOf(node.emptyText, "", msg)
				}) : null,
				arr.rows.map((r) => /* @__PURE__ */ jsxs("div", {
					className: "flex items-end gap-2",
					children: [/* @__PURE__ */ jsx("div", {
						className: "flex-1",
						children: /* @__PURE__ */ jsx(FormGrid, {
							cols: ROW_COLS,
							children: renderNodes(node.children, [...scopes, `${path}.${r.index}`], msg)
						})
					}), /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "ghost",
						size: "sm",
						onClick: () => arr.remove(r.index),
						children: msg.t("fieldArray.remove")
					})]
				}, r.id)),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					onClick: () => arr.append(node.newRow ?? rowFromTemplate(node.children)),
					children: node.addLabel === void 0 ? msg.t("fieldArray.add") : textOf(node.addLabel, "", msg)
				})
			]
		})
	});
}
function UseTemplate({ name, scopes }) {
	const { def } = useAuto();
	const nodes = def.templates?.[name] ?? [];
	const msg = useMessages();
	return /* @__PURE__ */ jsx(Fragment, { children: renderNodes(nodes, scopes, msg) });
}
/** Render a node list in a scope. Keys are positional: a definition's node list is static. */
function renderNodes(nodes, scopes, msg) {
	return nodes.map((node, i) => {
		switch (node.kind) {
			case "field": return /* @__PURE__ */ jsx(AutoWidget, {
				node,
				scopes
			}, i);
			case "display": {
				const fmt = node.props?.format;
				return /* @__PURE__ */ jsx(Gate, {
					cond: node.visibleIf,
					scopes,
					children: node.value !== void 0 ? /* @__PURE__ */ jsx(AutoResourceDisplay, {
						name: resolveRef(node.name, scopes),
						label: node.label === void 0 ? void 0 : textOf(node.label, "", msg),
						format: typeof fmt === "string" ? fmt : void 0
					}) : /* @__PURE__ */ jsx(AutoDisplay, {
						name: resolveRef(node.name, scopes),
						label: node.label === void 0 ? void 0 : textOf(node.label, "", msg),
						format: typeof fmt === "string" ? fmt : void 0
					})
				}, i);
			}
			case "group": {
				const path = resolveRef(node.name, scopes);
				return /* @__PURE__ */ jsx(Gate, {
					cond: node.visibleIf,
					scopes,
					children: /* @__PURE__ */ jsxs("fieldset", {
						className: "flex flex-col gap-2",
						children: [node.label !== void 0 ? /* @__PURE__ */ jsx("legend", {
							className: "text-[13px] font-medium",
							children: textOf(node.label, "", msg)
						}) : null, renderNodes(node.children, [...scopes, path], msg)]
					})
				}, i);
			}
			case "array": return /* @__PURE__ */ jsx(Gate, {
				cond: node.visibleIf,
				scopes,
				children: /* @__PURE__ */ jsx(AutoArray, {
					node,
					scopes
				})
			}, i);
			case "variant": {
				const all = node.cases.flatMap((c) => c.is);
				return /* @__PURE__ */ jsxs(Gate, {
					cond: node.visibleIf,
					scopes,
					children: [node.cases.map((c, ci) => /* @__PURE__ */ jsx(Gate, {
						cond: { in: [node.on, { lit: c.is }] },
						scopes,
						children: renderNodes(c.children, scopes, msg)
					}, ci)), node.default ? /* @__PURE__ */ jsx(Gate, {
						cond: { "!": [{ in: [node.on, { lit: all }] }] },
						scopes,
						children: renderNodes(node.default, scopes, msg)
					}) : null]
				}, i);
			}
			case "section": return /* @__PURE__ */ jsx(Gate, {
				cond: node.visibleIf,
				scopes,
				children: /* @__PURE__ */ jsx(Section, {
					title: node.title === void 0 ? void 0 : textOf(node.title, "", msg),
					description: node.description === void 0 ? void 0 : textOf(node.description, "", msg),
					cols: toCols(node.cols),
					children: renderNodes(node.children, scopes, msg)
				})
			}, i);
			case "use": return /* @__PURE__ */ jsx(UseTemplate, {
				name: node.template,
				scopes
			}, i);
			case "composite": {
				const { kind: _kind, ...spec } = node;
				return /* @__PURE__ */ jsx(CompositeField, {
					...spec,
					scopes
				}, i);
			}
			case "step": return /* @__PURE__ */ jsx(Gate, {
				cond: node.visibleIf,
				scopes,
				children: renderNodes(node.children, node.scope === void 0 ? scopes : [...scopes, resolveRef(node.scope, scopes)], msg)
			}, i);
			default: return /* @__PURE__ */ jsx(Gate, {
				cond: node.visibleIf,
				scopes,
				children: renderNodes(node.children, scopes, msg)
			}, i);
		}
	});
}
/** A definition whose top-level nodes are all steps (rendered as a wizard). */
function isWizardDef(def) {
	return def.fields.length > 0 && def.fields.every((n) => n.kind === "step");
}
/** Find a field node by its absolute name (outside arrays). */
function findField(nodes, name, scopes = []) {
	for (const n of nodes) {
		if (n.kind === "field" && resolveRef(n.name, scopes) === name) return {
			node: n,
			scopes
		};
		const hit = findField(n.kind === "variant" ? [...n.cases.flatMap((c) => c.children), ...n.default ?? []] : n.kind === "array" || n.kind === "use" || n.kind === "field" || n.kind === "display" || n.kind === "composite" ? [] : n.children, name, n.kind === "group" ? [...scopes, resolveRef(n.name, scopes)] : scopes);
		if (hit) return hit;
	}
	return null;
}
/** Render ONE node of the definition by name inside a hand-written layout ("logic in the definition, layout in JSX"). */
/**
* Render one top-level field node of the provider's definition with
* an optional label override (QuestionFlow's piped label, e.g. "Thanks Ada,
* how old are you?"). Must render inside `<AutoFormProvider>`.
*/
function AutoQuestion({ node, label }) {
	return /* @__PURE__ */ jsx(AutoWidget, {
		node,
		scopes: [],
		labelOverride: label
	});
}
/** Render one field of the enclosing AutoForm's definition by path, so a hand-written layout can place generated fields. A missing path renders an inline alert rather than nothing, so a typo is visible. */
function AutoField({ name }) {
	const { def } = useAuto();
	const hit = findField(def.fields, name);
	if (!hit) return /* @__PURE__ */ jsxs("div", {
		role: "alert",
		children: [
			"No field named \"",
			name,
			"\" in the definition"
		]
	});
	return /* @__PURE__ */ jsx(AutoWidget, {
		node: hit.node,
		scopes: hit.scopes
	});
}
/** The value paths an embedded node list owns (fields, groups, arrays, displays with rules), each with its `whenHidden`, through the containers that open no path scope. */
function ownedPaths(nodes, scopes, inherited, out) {
	for (const n of nodes) {
		const policy = ("whenHidden" in n ? n.whenHidden : void 0) ?? inherited;
		if (n.kind === "field" || n.kind === "group" || n.kind === "array" || n.kind === "display") out.set(resolveRef(n.name, scopes), policy ?? "clear");
		else if (n.kind === "scope" || n.kind === "section") ownedPaths(n.children, scopes, policy, out);
		else if (n.kind === "variant") for (const c of [...n.cases.map((x) => x.children), n.default ?? []]) ownedPaths(c, scopes, policy, out);
	}
	return out;
}
/**
* Draw a run-time definition's fields inside an existing `<Form>` (or a `<Wizard.Step>`), under `scope`, on that form's
* store: the definition becomes one group node of the form's model (`embedDef`), registered like any JSX field, so its
* rules (required, pattern, visibility…) run in the one store, Next validates them with the step, and submit sends
* them. When `def` changes or the component unmounts, the node is replaced or released: the old fields' rules and
* errors go, and the value of every field that left is cleared, unless its `whenHidden` is `keep` or `keep-and-send`
* (the engine's rule for a field that is no longer shown). Fields draw through the widget registry, like `<AutoForm>`.
*/
function AutoFields({ def, scope, widgets, cols = 1, renderHelp, helpDisplay }) {
	const store = useFormStore();
	const path = useResolvedName(scope);
	const [stable, setStable] = useState(() => ({
		key: JSON.stringify(def),
		def
	}));
	const defKey = JSON.stringify(def);
	if (stable.key !== defKey) setStable({
		key: defKey,
		def
	});
	const node = useMemo(() => embedDef(stable.def, scope), [stable, scope]);
	return /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
		value: false,
		children: /* @__PURE__ */ jsx(FormHelpProvider, {
			renderHelp,
			helpDisplay,
			children: /* @__PURE__ */ jsx(AutoFieldsBody, {
				node,
				path,
				widgets: widgets ?? defaultWidgets,
				cols,
				store
			})
		})
	});
}
function AutoFieldsBody({ node, path, widgets, cols, store }) {
	useModelNode(node);
	const owned = useMemo(() => ownedPaths(node.children, [path], void 0, /* @__PURE__ */ new Map()), [node, path]);
	const previous = useRef(/* @__PURE__ */ new Map());
	useIsoLayoutEffect(() => {
		const gone = [...previous.current].filter(([p, policy]) => !owned.has(p) && policy === "clear").map(([p]) => p);
		previous.current = owned;
		clearPaths(store, gone);
	}, [owned, store]);
	useIsoLayoutEffect(() => () => clearPaths(store, [...previous.current].filter(([, policy]) => policy === "clear").map(([p]) => p)), [store]);
	const [presentation] = useState(() => /* @__PURE__ */ new Map());
	const ctx = useMemo(() => ({
		def: {
			version: 1,
			fields: node.children
		},
		widgets,
		presentation
	}), [
		node,
		widgets,
		presentation
	]);
	const msg = useMessages();
	return /* @__PURE__ */ jsx(AutoContext.Provider, {
		value: ctx,
		children: /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
			value: true,
			children: /* @__PURE__ */ jsx(FormGrid, {
				cols,
				children: renderNodes(node.children, [path], msg)
			})
		})
	});
}
/** Clear the values of fields that left the model, in one programmatic batch (no undo step of the user's, no dirty mark of its own). */
function clearPaths(store, paths) {
	if (paths.length === 0) return;
	store.syncModel();
	store.batch(() => {
		for (const p of paths) if (store.getState(p).value !== void 0) store.setValue(p, void 0, { origin: "programmatic" });
	}, { origin: "programmatic" });
}
function useAutoStore({ def, onStore, widgets, onSubmit, ...config }, presentation) {
	const form = useForm({
		...config,
		model: def
	});
	useEffect(() => {
		onStore?.(form);
	}, [form, onStore]);
	return {
		form,
		ctx: {
			def,
			widgets: widgets ?? defaultWidgets,
			presentation
		},
		onSubmit
	};
}
/** A definition-backed form whose layout you write yourself with <AutoField>. */
function AutoFormProvider(props) {
	const { children, className, renderHelp, helpDisplay, ...rest } = props;
	const [presentation] = useState(() => /* @__PURE__ */ new Map());
	const { form, ctx, onSubmit } = useAutoStore(rest, presentation);
	return /* @__PURE__ */ jsx(Form, {
		form,
		onSubmit,
		className,
		renderHelp,
		helpDisplay,
		children: /* @__PURE__ */ jsx(AutoContext.Provider, {
			value: ctx,
			children: /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
				value: true,
				children
			})
		})
	});
}
/** Render a styled, validated form from a definition (or, deprecated, a field manifest). */
function AutoForm({ def, fields, cols = 1, submitLabel, hideSubmit, renderHelp, helpDisplay, children, ...rest }) {
	const [built] = useState(() => {
		if (def) return {
			def,
			presentation: /* @__PURE__ */ new Map()
		};
		return fromManifest(fields ?? []);
	});
	const { form, ctx, onSubmit } = useAutoStore({
		...rest,
		def: built.def
	}, built.presentation);
	const msg = useMessages(form);
	return /* @__PURE__ */ jsx(Form, {
		form,
		onSubmit,
		renderHelp,
		helpDisplay,
		children: /* @__PURE__ */ jsx(AutoContext.Provider, {
			value: ctx,
			children: /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
				value: true,
				children: /* @__PURE__ */ jsxs("div", {
					className: "space-y-6",
					children: [
						isWizardDef(built.def) ? /* @__PURE__ */ jsx(Wizard, {
							progress: /* @__PURE__ */ jsx(WizardProgress, {}),
							nav: /* @__PURE__ */ jsx(WizardNav, {}),
							submitLabel,
							children: built.def.fields.filter((n) => n.kind === "step").map((st) => /* @__PURE__ */ jsx(Wizard.Step, {
								id: st.id,
								scope: st.scope,
								label: st.label === void 0 ? st.id : textOf(st.label, "", msg),
								visibleIf: st.visibleIf,
								children: /* @__PURE__ */ jsx(FormGrid, {
									cols,
									children: renderNodes(st.children, st.scope === void 0 ? [] : [resolveRef(st.scope, [])], msg)
								})
							}, st.id))
						}) : /* @__PURE__ */ jsx(FormGrid, {
							cols,
							children: renderNodes(built.def.fields, [], msg)
						}),
						children,
						!hideSubmit && !isWizardDef(built.def) ? /* @__PURE__ */ jsx(Button, {
							type: "submit",
							children: submitLabel ?? msg.t("form.submit")
						}) : null
					]
				})
			})
		})
	});
}
//#endregion
export { AUTO_FORM_LABELS, AutoField, AutoFields, AutoForm, AutoFormProvider, AutoQuestion, DISPLAY_FORMATS };
