"use client";
import { FONT_FAMILIES, SLOT_IDS, slotFieldSpecs, validateLanguage } from "../core/language.js";
import { BUILTIN_LANGUAGE_CHOICES, builtinLanguageRegistry, tryCompleteLanguage } from "../core/languages.js";
import { LAYOUT_PRESETS, layoutFor } from "../core/layout.js";
import { languageCss } from "../dom/language.js";
import { browserExportActions } from "../dom/index.js";
import { useOptionalSavedLanguages } from "../react/saved-languages.js";
import { LanguageScope, useOptionalLanguage } from "../react/index.js";
import { memo, useCallback, useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Badge } from "@kitora/ui/badge";
import { Button } from "@kitora/ui/button";
import { Checkbox } from "@kitora/ui/checkbox";
import { Input } from "@kitora/ui/input";
import { Label } from "@kitora/ui/label";
import { Switch } from "@kitora/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kitora/ui/select";
import { Textarea } from "@kitora/ui/textarea";
//#region src/ui/customizer.tsx
/** `value` with the value at `path` replaced (objects copied along the way, the rest shared). */
function setIn(value, path, next) {
	if (path.length === 0) return next;
	const [head, ...rest] = path;
	const record = typeof value === "object" && value !== null && !Array.isArray(value) ? value : {};
	return {
		...record,
		[head]: setIn(record[head] ?? null, rest, next)
	};
}
const getIn = (value, path) => path.reduce((v, k) => typeof v === "object" && v !== null && !Array.isArray(v) ? v[k] ?? null : null, value);
/** A fresh id from a name: `custom-` plus a slug, with a number added until it is not in `taken`. */
function languageIdFrom(name, taken) {
	const base = `custom-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "language"}`;
	let id = base;
	for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
	return id;
}
const humanize = (name) => name.replace(/([A-Z])/g, " $1").toLowerCase();
/** A number field that may be empty while typing; it reports only finite values within its bounds. */
function NumberControl({ value, onChange, label, min, max, step }) {
	const [text, setText] = useState(value === null ? "" : String(value));
	useEffect(() => setText((t) => Number(t) === value ? t : value === null ? "" : String(value)), [value]);
	return /* @__PURE__ */ jsx(Input, {
		type: "number",
		inputMode: "decimal",
		"aria-label": label,
		className: "h-7 w-20 text-[13px]",
		min,
		max,
		step,
		value: text,
		onChange: (e) => {
			setText(e.currentTarget.value);
			const n = e.currentTarget.valueAsNumber;
			if (Number.isFinite(n) && (min === void 0 || n >= min) && (max === void 0 || n <= max)) onChange(n);
		}
	});
}
/** A list longer than this gets a search box in its popup (the colour tokens). */
const SEARCH_FROM = 12;
/** One choice from a list: Kitora's select at the customizer's compact size, searchable when the list is long. */
function Choice({ value, options, onChange, id, "aria-label": ariaLabel }) {
	return /* @__PURE__ */ jsxs(Select, {
		items: options,
		value,
		onValueChange: (next) => next !== null && onChange(next),
		searchable: options.length > SEARCH_FROM,
		children: [/* @__PURE__ */ jsx(SelectTrigger, {
			id,
			size: "sm",
			"aria-label": ariaLabel,
			className: "min-w-28 text-[13px]",
			children: /* @__PURE__ */ jsx(SelectValue, {})
		}), /* @__PURE__ */ jsx(SelectContent, {
			alignItemWithTrigger: false,
			className: "text-[13px]",
			children: options.map((option) => /* @__PURE__ */ jsx(SelectItem, {
				value: option.value,
				children: option.label
			}, option.value))
		})]
	});
}
/** One control per field spec; nested specs (per scheme, per size) render one control per part. */
function FieldControl({ spec, value, onChange, label }) {
	const n = typeof value === "number" ? value : null;
	switch (spec.kind) {
		case "length": return /* @__PURE__ */ jsx(NumberControl, {
			label,
			value: n,
			onChange,
			min: .5,
			step: .5
		});
		case "blur": return /* @__PURE__ */ jsx(NumberControl, {
			label,
			value: n,
			onChange,
			min: 0,
			step: 1
		});
		case "amount": return /* @__PURE__ */ jsx(NumberControl, {
			label,
			value: n,
			onChange,
			min: 0,
			max: 1,
			step: .05
		});
		case "weight": {
			const weights = [
				100,
				200,
				300,
				400,
				500,
				600,
				700,
				800,
				900
			];
			const current = n ?? 400;
			return /* @__PURE__ */ jsx(Choice, {
				"aria-label": label,
				value: String(current),
				onChange: (v) => onChange(Number(v)),
				options: [.../* @__PURE__ */ new Set([...weights, current])].toSorted((a, b) => a - b).map((w) => ({
					value: String(w),
					label: String(w)
				}))
			});
		}
		case "bool": return /* @__PURE__ */ jsx(Switch, {
			"aria-label": label,
			checked: value === true,
			onCheckedChange: (on) => onChange(on)
		});
		case "enum": return /* @__PURE__ */ jsx(Choice, {
			"aria-label": label,
			value: String(value ?? spec.values[0]),
			onChange: (v) => onChange(v),
			options: spec.values.map((v) => ({
				value: v,
				label: v
			}))
		});
		case "corner": {
			const record = typeof value === "object" && value !== null && !Array.isArray(value) ? value : {};
			const kind = "px" in record ? "px" : "scale" in record ? "scale" : "role" in record ? "role" : "radius";
			const v = record;
			const kinds = [
				{
					value: "radius",
					label: "theme radius"
				},
				{
					value: "scale",
					label: "× theme radius"
				},
				{
					value: "px",
					label: "fixed px"
				},
				...spec.roles.length > 0 ? [{
					value: "role",
					label: "shared corner"
				}] : []
			];
			return /* @__PURE__ */ jsxs("span", {
				className: "inline-flex flex-wrap items-center gap-1",
				children: [/* @__PURE__ */ jsx(Choice, {
					"aria-label": `${label}: kind`,
					value: kind,
					onChange: (k) => onChange(k === "px" ? { px: 6 } : k === "scale" ? { scale: 1 } : k === "role" ? { role: spec.roles[0] ?? "control" } : { radius: "md" }),
					options: kinds
				}), kind === "role" ? /* @__PURE__ */ jsx(Choice, {
					"aria-label": `${label}: role`,
					value: v.role ?? "control",
					onChange: (role) => onChange({ role }),
					options: spec.roles.map((r) => ({
						value: r,
						label: r
					}))
				}) : kind === "px" ? /* @__PURE__ */ jsx(NumberControl, {
					label: `${label}: px`,
					value: v.px ?? 0,
					onChange: (px) => onChange({ px }),
					min: 0,
					step: 1
				}) : kind === "scale" ? /* @__PURE__ */ jsx(NumberControl, {
					label: `${label}: times`,
					value: v.scale ?? 1,
					onChange: (scale) => onChange({ scale }),
					min: 0,
					step: .25
				}) : /* @__PURE__ */ jsx(Choice, {
					"aria-label": `${label}: step`,
					value: v.radius ?? "md",
					onChange: (radius) => onChange({ radius }),
					options: spec.radii.map((r) => ({
						value: r,
						label: r
					}))
				})]
			});
		}
		case "fill": {
			const paint = typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
			return /* @__PURE__ */ jsxs("span", {
				className: "inline-flex flex-wrap items-center gap-1",
				children: [/* @__PURE__ */ jsx(Choice, {
					"aria-label": `${label}: colour`,
					value: paint?.token ?? "none",
					onChange: (t) => onChange(t === "none" ? "none" : {
						token: t,
						...paint?.alpha === void 0 ? {} : { alpha: paint.alpha }
					}),
					options: [{
						value: "none",
						label: "none"
					}, ...spec.tokens.map((t) => ({
						value: t,
						label: t
					}))]
				}), paint ? /* @__PURE__ */ jsx(NumberControl, {
					label: `${label}: opacity`,
					value: paint.alpha ?? 1,
					onChange: (alpha) => onChange(alpha === 1 ? { token: paint.token ?? "primary" } : {
						token: paint.token ?? "primary",
						alpha
					}),
					min: 0,
					max: 1,
					step: .05
				}) : null]
			});
		}
		case "perScheme":
		case "perSize": {
			const parts = spec.kind === "perScheme" ? ["light", "dark"] : spec.sizes;
			return /* @__PURE__ */ jsx("span", {
				className: "flex flex-wrap items-center gap-x-3 gap-y-1",
				children: parts.map((part) => /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-1",
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-[11px] text-muted-foreground",
						children: part
					}), /* @__PURE__ */ jsx(FieldControl, {
						spec: spec.of,
						label: `${label} ${part}`,
						value: getIn(value, [part]),
						onChange: (next) => onChange(setIn(value, [part], next))
					})]
				}, part))
			});
		}
	}
}
function Row({ name, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "grid grid-cols-[minmax(6rem,8rem)_1fr] items-center gap-2",
		children: [/* @__PURE__ */ jsx("span", {
			className: "text-[12px] text-muted-foreground",
			children: name
		}), children]
	});
}
/**
* One slot's section. Memoized on the slot's own value (an edit copies only the objects along its path, so the other
* slots keep their identity) and a stable `onChange`, so an edit re-renders one section instead of every slot's form.
* Its controls mount only while the section is open: the 37 slots hold several hundred controls (most of them selects),
* and building all of them up front made the customizer slow to open; a closed section shows nothing either way.
*/
const SlotEditor = /* @__PURE__ */ memo(function SlotEditor({ slot, value, onChange }) {
	const [open, setOpen] = useState(false);
	return /* @__PURE__ */ jsxs("details", {
		className: "rounded-md border px-2 py-1 open:pb-2",
		"data-slot": "theme-customizer-slot",
		open,
		onToggle: (e) => setOpen(e.currentTarget.open),
		children: [/* @__PURE__ */ jsx("summary", {
			className: "cursor-pointer text-[13px] font-medium select-none",
			children: slot
		}), open ? /* @__PURE__ */ jsx("div", {
			className: "mt-2 grid gap-2",
			children: slotFieldSpecs(slot).map(([name, spec]) => /* @__PURE__ */ jsx(Row, {
				name: humanize(name),
				children: /* @__PURE__ */ jsx(FieldControl, {
					spec,
					label: `${slot} ${humanize(name)}`,
					value: getIn(value, [name]),
					onChange: (next) => onChange(slot, setIn(value, [name], next))
				})
			}, name))
		}) : null]
	});
});
/**
* A small set of components under a language, so an edit shows at once. It renders under its own id (`<id>-preview`), so
* editing the language in use never restyles the rest of the page before it is saved.
*/
function LanguagePreview({ language, className }) {
	const id = useId();
	const preview = useMemo(() => ({
		...language,
		id: `${language.id}-preview`
	}), [language]);
	return /* @__PURE__ */ jsxs(LanguageScope, {
		language: preview,
		className: cn("grid gap-2 rounded-lg border bg-background p-3 text-foreground", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ jsx(Button, {
						size: "sm",
						children: "Continue"
					}),
					/* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: "outline",
						children: "Cancel"
					}),
					/* @__PURE__ */ jsx(Badge, { children: "New" })
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-1",
				children: [/* @__PURE__ */ jsx(Label, {
					htmlFor: `${id}-email`,
					children: "Email"
				}), /* @__PURE__ */ jsx(Input, {
					id: `${id}-email`,
					type: "email",
					placeholder: "you@example.com"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-4",
				children: [/* @__PURE__ */ jsx(Checkbox, {
					label: "Remember me",
					defaultChecked: true
				}), /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-2",
					children: [/* @__PURE__ */ jsx(Switch, {
						"aria-label": "Notifications",
						defaultChecked: true
					}), /* @__PURE__ */ jsx("span", {
						className: "text-[13px]",
						children: "Notifications"
					})]
				})]
			})
		]
	});
}
/** The built-ins a customizer without a store offers to start from (each loads when picked). */
const builtins = builtinLanguageRegistry();
/** The design-language customizer (see the file header). */
function ThemeCustomizer({ store: storeProp, initialLanguage, exportActions, className, footer }) {
	const contextStore = useOptionalSavedLanguages();
	const store = storeProp ?? contextStore;
	const active = useOptionalLanguage();
	const actions = useMemo(() => exportActions ?? browserExportActions(), [exportActions]);
	const registry = store?.registry ?? builtins;
	const offered = useSyncExternalStore(registry.subscribe, registry.choices, registry.choices);
	const savedIds = store ? store.saved.map((l) => l.id) : [];
	const takenIds = offered.map((l) => l.id);
	const start = initialLanguage ?? active?.language ?? registry.fallback();
	/** A draft from a language: a saved one is edited in place; any other becomes a new custom copy. */
	const draftFrom = (from) => {
		if (savedIds.includes(from.id)) return {
			draft: from,
			origin: "saved"
		};
		const label = `${from.label} (custom)`;
		return {
			draft: {
				...from,
				id: languageIdFrom(label, takenIds),
				label
			},
			origin: "new"
		};
	};
	const [state, setState] = useState(() => start ? draftFrom(start) : null);
	const [from, setFrom] = useState(start?.id ?? "");
	const [status, setStatus] = useState("");
	const [error, setError] = useState("");
	const [box, setBox] = useState("");
	const [confirmDelete, setConfirmDelete] = useState(false);
	const ids = {
		start: useId(),
		name: useId(),
		layout: useId(),
		box: useId()
	};
	const problems = useMemo(() => state ? validateLanguage(state.draft) : [], [state]);
	const css = useMemo(() => state && problems.length === 0 ? languageCss([state.draft]) : "", [state, problems]);
	/** A slot section's edit, stable across renders so the memoized sections skip re-rendering (reads the latest draft). */
	const updateSlot = useCallback((slot, next) => {
		setConfirmDelete(false);
		setState((s) => s ? {
			draft: setIn(s.draft, ["slots", slot], next),
			origin: s.origin
		} : s);
	}, []);
	if (!state) return null;
	const { draft, origin } = state;
	const say = (text) => (setError(""), setStatus(text));
	const fail = (text) => (setStatus(""), setError(text));
	const update = (path, next) => {
		setConfirmDelete(false);
		setState({
			draft: setIn(draft, path, next),
			origin
		});
	};
	/** Saves the draft; a new draft whose id a saved language took meanwhile gets a fresh id first. Returns the saved language, or null. */
	const save = () => {
		if (!store) return fail("Nothing to save to: pass `store` or render a SavedLanguagesProvider."), null;
		const toSave = origin === "new" && savedIds.includes(draft.id) ? {
			...draft,
			id: languageIdFrom(draft.label, takenIds)
		} : draft;
		const saveProblems = store.save(toSave);
		if (saveProblems.length > 0) return fail(saveProblems.join("; ")), null;
		setState({
			draft: toSave,
			origin: "saved"
		});
		return toSave;
	};
	const tokens = draft.tokens;
	const config = tokens.source === "generated" ? tokens.config : null;
	const brand = config?.brand ?? {
		l: .5,
		c: .15,
		h: 250
	};
	const neutral = config?.neutral ?? {
		hue: brand.h,
		chroma: 0
	};
	const invalid = problems.length > 0;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "theme-customizer",
		className: cn("grid gap-3 text-[13px]", className),
		children: [
			store && store.problems.length > 0 ? /* @__PURE__ */ jsxs("p", {
				className: "rounded-md border border-destructive/40 px-2 py-1 text-[12px] text-destructive",
				children: ["Some saved languages could not be read back and are left out: ", store.problems.join("; ")]
			}) : null,
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-1",
				children: [/* @__PURE__ */ jsx(Label, {
					htmlFor: ids.start,
					children: "Start from"
				}), /* @__PURE__ */ jsx(Choice, {
					id: ids.start,
					value: offered.some((l) => l.id === from) ? from : "",
					onChange: (id) => {
						setFrom(id);
						registry.load(id).then((next) => {
							if (!next) return;
							setState(draftFrom(next));
							setConfirmDelete(false);
							say("");
						}, () => fail(`Could not load "${offered.find((l) => l.id === id)?.label ?? id}".`));
					},
					options: [...offered.some((l) => l.id === from) ? [] : [{
						value: "",
						label: "Choose a language…"
					}], ...offered.map((l) => ({
						value: l.id,
						label: savedIds.includes(l.id) ? `${l.label} (saved)` : l.label
					}))]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-1",
				children: [/* @__PURE__ */ jsx(Label, {
					htmlFor: ids.name,
					children: "Name"
				}), /* @__PURE__ */ jsx(Input, {
					id: ids.name,
					value: draft.label,
					onChange: (e) => update(["label"], e.currentTarget.value)
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-1",
				children: [/* @__PURE__ */ jsx(Label, {
					htmlFor: ids.layout,
					children: "Layout"
				}), /* @__PURE__ */ jsx(Choice, {
					id: ids.layout,
					value: layoutFor(draft).id,
					onChange: (id) => update(["layout"], id),
					options: LAYOUT_PRESETS.map((preset) => ({
						value: preset.id,
						label: preset.label
					}))
				})]
			}),
			/* @__PURE__ */ jsx(LanguagePreview, { language: draft }),
			/* @__PURE__ */ jsxs("details", {
				open: true,
				className: "rounded-md border px-2 py-1 open:pb-2",
				"data-slot": "theme-customizer-colours",
				children: [/* @__PURE__ */ jsx("summary", {
					className: "cursor-pointer text-[13px] font-medium select-none",
					children: "Colours and type"
				}), /* @__PURE__ */ jsxs("div", {
					className: "mt-2 grid gap-2",
					children: [
						/* @__PURE__ */ jsx(Row, {
							name: "colours",
							children: /* @__PURE__ */ jsx(Choice, {
								"aria-label": "colours",
								value: tokens.source,
								onChange: (src) => update(["tokens"], src === "host" ? { source: "host" } : {
									source: "generated",
									config: {
										brand,
										neutral
									}
								}),
								options: [{
									value: "host",
									label: "the page's own"
								}, {
									value: "generated",
									label: "generated from a brand colour"
								}]
							})
						}),
						config ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Row, {
							name: "brand (OKLCH)",
							children: /* @__PURE__ */ jsxs("span", {
								className: "inline-flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ jsx(NumberControl, {
										label: "brand lightness",
										value: brand.l,
										onChange: (l) => update([
											"tokens",
											"config",
											"brand"
										], {
											...brand,
											l
										}),
										min: 0,
										max: 1,
										step: .01
									}),
									/* @__PURE__ */ jsx(NumberControl, {
										label: "brand chroma",
										value: brand.c,
										onChange: (c) => update([
											"tokens",
											"config",
											"brand"
										], {
											...brand,
											c
										}),
										min: 0,
										max: .4,
										step: .01
									}),
									/* @__PURE__ */ jsx(NumberControl, {
										label: "brand hue",
										value: brand.h,
										onChange: (h) => update([
											"tokens",
											"config",
											"brand"
										], {
											...brand,
											h
										}),
										min: 0,
										max: 360,
										step: 1
									})
								]
							})
						}), /* @__PURE__ */ jsx(Row, {
							name: "greys",
							children: /* @__PURE__ */ jsxs("span", {
								className: "inline-flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ jsx(NumberControl, {
									label: "grey hue",
									value: neutral.hue,
									onChange: (hue) => update([
										"tokens",
										"config",
										"neutral"
									], {
										...neutral,
										hue
									}),
									min: 0,
									max: 360,
									step: 1
								}), /* @__PURE__ */ jsx(NumberControl, {
									label: "grey chroma",
									value: neutral.chroma,
									onChange: (chroma) => update([
										"tokens",
										"config",
										"neutral"
									], {
										...neutral,
										chroma
									}),
									min: 0,
									max: .1,
									step: .005
								})]
							})
						})] }) : null,
						/* @__PURE__ */ jsx(Row, {
							name: "font",
							children: /* @__PURE__ */ jsx(FieldControl, {
								spec: {
									kind: "enum",
									values: FONT_FAMILIES
								},
								label: "font",
								value: draft.typography.family,
								onChange: (f) => update(["typography", "family"], f)
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "grid gap-1.5",
				children: SLOT_IDS.map((slot) => /* @__PURE__ */ jsx(SlotEditor, {
					slot,
					value: draft.slots[slot],
					onChange: updateSlot
				}, slot))
			}),
			invalid ? /* @__PURE__ */ jsxs("p", {
				className: "text-[12px] text-destructive",
				children: ["Fix before saving: ", problems.join("; ")]
			}) : null,
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ jsx(Button, {
						size: "sm",
						disabled: invalid,
						onClick: () => save() && say(`Saved "${draft.label}".`),
						children: "Save"
					}),
					/* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: "outline",
						disabled: invalid || !active,
						onClick: () => {
							const saved = save();
							if (!saved || !active) return;
							active.setLanguage(saved.id);
							say(`Saved and applied "${saved.label}".`);
						},
						children: "Save and apply"
					}),
					/* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => {
							const label = `${draft.label} copy`;
							setState({
								draft: {
									...draft,
									id: languageIdFrom(label, takenIds),
									label
								},
								origin: "new"
							});
							say("Duplicated: save to keep the copy.");
						},
						children: "Duplicate"
					}),
					/* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: confirmDelete ? "destructive" : "outline",
						disabled: origin !== "saved" || !store,
						onClick: () => {
							if (!confirmDelete) return setConfirmDelete(true);
							store?.remove(draft.id);
							if (active?.language.id === draft.id) active.setLanguage(registry.fallback().id);
							setConfirmDelete(false);
							setState({
								draft,
								origin: "new"
							});
							say(`Deleted "${draft.label}".`);
						},
						children: confirmDelete ? "Confirm delete" : "Delete"
					}),
					/* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: "outline",
						disabled: invalid,
						onClick: () => actions.copy(css).then(() => say("CSS variables copied."), () => {
							setBox(css);
							say("The clipboard is not available here: the CSS is in the box below.");
						}),
						children: "Copy CSS"
					}),
					/* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: "outline",
						disabled: invalid,
						onClick: () => {
							const json = JSON.stringify(draft, null, 2);
							setBox(json);
							actions.download(`${draft.id}.json`, json);
							say("Exported: the JSON is in the box below and downloaded.");
						},
						children: "Export JSON"
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-1",
				children: [
					/* @__PURE__ */ jsx(Label, {
						htmlFor: ids.box,
						children: "JSON"
					}),
					/* @__PURE__ */ jsx(Textarea, {
						id: ids.box,
						className: "min-h-20 font-mono text-[12px]",
						placeholder: "Export fills this; paste a language here to import it.",
						value: box,
						onChange: (e) => setBox(e.currentTarget.value)
					}),
					/* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: "outline",
						disabled: box.trim() === "",
						onClick: () => {
							let data;
							try {
								data = JSON.parse(box);
							} catch {
								return fail("Import: not valid JSON.");
							}
							const completed = tryCompleteLanguage(data);
							if (!completed.ok) return fail(`Import: ${completed.problems.join("; ")}`);
							const lang = completed.language;
							const next = BUILTIN_LANGUAGE_CHOICES.some((l) => l.id === lang.id) ? draftFrom(lang) : {
								draft: lang,
								origin: savedIds.includes(lang.id) ? "saved" : "new"
							};
							setState(next);
							say(next.origin === "saved" ? `Imported "${lang.label}": saving replaces the saved language with the same id.` : `Imported "${lang.label}": save to keep it.`);
						},
						children: "Import"
					}) })
				]
			}),
			/* @__PURE__ */ jsx("p", {
				role: "status",
				className: "min-h-5 text-[12px] text-muted-foreground",
				children: status
			}),
			/* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-[12px] text-destructive empty:hidden",
				children: error
			}),
			footer
		]
	});
}
//#endregion
export { LanguagePreview, ThemeCustomizer, languageIdFrom };
