"use client";
import { useMemo } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Badge } from "@kitora/ui/badge";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@kitora/ui/select";
//#region src/ui/model-selector.tsx
/** Above this many models the selector is searchable unless `searchable` says otherwise. */
const MODEL_SELECTOR_SEARCH_AFTER = 8;
/** The English labels. */
const DEFAULT_MODEL_SELECTOR_LABELS = {
	trigger: "Model",
	placeholder: "Choose a model",
	searchPlaceholder: "Search models",
	search: "Search models",
	empty: "No model matches",
	contextWindow: (tokens) => `${tokens} context`
};
/** The models in provider groups, keeping the order providers and models are given in. */
function groupByProvider(models) {
	const groups = /* @__PURE__ */ new Map();
	for (const model of models) {
		const group = groups.get(model.provider);
		if (group) group.push(model);
		else groups.set(model.provider, [model]);
	}
	return [...groups].map(([provider, list]) => ({
		provider,
		models: list
	}));
}
/** Lower-case text with accents removed, so "Gemini" matches "gemini" and "Méta" matches "meta". */
function fold(text) {
	return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
const TRIGGER_CLASS = {
	default: "min-w-48 max-w-full",
	compact: "h-7 max-w-56 gap-1 border-transparent bg-transparent px-2 text-[12px] font-medium text-muted-foreground shadow-none hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:bg-transparent relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-[min(0px,calc((100%-44px)/2))] pointer-coarse:after:inset-y-[min(0px,calc((100%-44px)/2))]"
};
/**
* A model picker on ui's `Select`: models grouped by provider, each with its icon, description and tags, a search box above 8
* models, a bottom sheet on a phone, and a `name` that posts the chosen id with a form.
*/
function ModelSelector({ models, value, defaultValue = null, onValueChange, name, form, required = false, disabled = false, readOnly = false, searchable, size = "default", sheet = "mobile", side = "bottom", locale, labels: labelsProp = {}, className, classNames = {} }) {
	const labels = {
		...DEFAULT_MODEL_SELECTOR_LABELS,
		...labelsProp
	};
	const search = searchable ?? models.length > 8;
	const groups = useMemo(() => groupByProvider(models), [models]);
	const byId = useMemo(() => new Map(models.map((model) => [model.id, model])), [models]);
	const items = useMemo(() => models.map((model) => ({
		value: model.id,
		label: model.label
	})), [models]);
	const compact = useMemo(() => new Intl.NumberFormat(locale, {
		notation: "compact",
		maximumFractionDigits: 1
	}), [locale]);
	const filter = (id, query) => {
		const model = byId.get(id);
		if (!model) return false;
		const needle = fold(query.trim());
		if (needle === "") return true;
		return [
			model.label,
			model.provider,
			...model.tags ?? []
		].some((text) => fold(text).includes(needle));
	};
	return /* @__PURE__ */ jsxs(Select, {
		items,
		...value !== void 0 ? { value } : { defaultValue },
		onValueChange: (next) => onValueChange?.(next, next == null ? null : byId.get(next) ?? null),
		name,
		form,
		required,
		disabled,
		readOnly,
		searchable: search,
		filter: search ? filter : void 0,
		children: [/* @__PURE__ */ jsx(SelectTrigger, {
			"data-model-selector": "",
			size: size === "compact" ? "sm" : "default",
			"aria-label": labels.trigger,
			className: cn(TRIGGER_CLASS[size], classNames.trigger, className),
			children: /* @__PURE__ */ jsx(SelectValue, {
				placeholder: labels.placeholder,
				children: (chosen) => {
					const model = chosen == null ? void 0 : byId.get(chosen);
					if (!model) return labels.placeholder;
					return /* @__PURE__ */ jsxs(Fragment$1, { children: [model.icon ? /* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: "flex size-4 shrink-0 items-center justify-center [&_svg]:size-4",
						children: model.icon
					}) : null, /* @__PURE__ */ jsx(TruncatedText, { children: model.label })] });
				}
			})
		}), /* @__PURE__ */ jsx(SelectContent, {
			"data-model-selector": "",
			side,
			alignItemWithTrigger: false,
			align: "start",
			sheet: sheet === false ? void 0 : sheet,
			searchPlaceholder: labels.searchPlaceholder,
			searchLabel: labels.search,
			emptyText: labels.empty,
			className: cn("not-data-sheet:w-[min(22rem,calc(100vw-2rem))] not-data-sheet:max-h-96", classNames.content),
			children: groups.map((group) => /* @__PURE__ */ jsxs(SelectGroup, { children: [/* @__PURE__ */ jsx(SelectLabel, { children: group.provider }), group.models.map((model) => {
				const tags = [...model.contextWindow != null ? [labels.contextWindow(compact.format(model.contextWindow))] : [], ...model.tags ?? []];
				return /* @__PURE__ */ jsxs(SelectItem, {
					value: model.id,
					label: model.label,
					disabled: model.disabled,
					className: cn("items-start py-1.5", classNames.item),
					children: [model.icon ? /* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: "mt-0.5 flex size-4 shrink-0 items-center justify-center [&_svg]:size-4",
						children: model.icon
					}) : null, /* @__PURE__ */ jsxs("span", {
						className: "flex min-w-0 flex-1 flex-col gap-1 whitespace-normal",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: model.label
							}),
							model.description ? /* @__PURE__ */ jsx("span", {
								className: "text-xs text-muted-foreground",
								children: model.description
							}) : null,
							tags.length > 0 ? /* @__PURE__ */ jsx("span", {
								className: "flex flex-wrap gap-1",
								children: tags.map((tag) => /* @__PURE__ */ jsx(Badge, {
									variant: "secondary",
									size: "sm",
									children: tag
								}, tag))
							}) : null
						]
					})]
				}, model.id);
			})] }, group.provider))
		})]
	});
}
//#endregion
export { DEFAULT_MODEL_SELECTOR_LABELS, MODEL_SELECTOR_SEARCH_AFTER, ModelSelector };
