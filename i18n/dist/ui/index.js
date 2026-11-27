"use client";
import { defineMessages } from "../core/catalog.js";
import { useLocale, useMessages } from "../react/index.js";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kitora/ui/select";
import { cn } from "@kitora/ui/utils";
import { directionForLocale } from "@kitora/theme/core";
import { DirectionProvider } from "@kitora/theme/react";
//#region src/ui/index.tsx
/** The i18n kit's own strings. */
const I18N_MESSAGES = /* @__PURE__ */ defineMessages("i18n", {
	/** Accessible name of `LocaleSelect` when the caller gives no `label`. */
	language: "Language",
	/** Accessible name of the search box in a long `LocaleSelect`'s popup. */
	searchLanguages: "Search languages",
	/** Placeholder of that search box. */
	searchLanguagesPlaceholder: "Search…",
	/** Shown in that popup while no language matches the search. */
	noLanguageMatches: "No language matches"
});
/** Reading direction from the current locale: `ar`, `he`, `fa`, `ur` … flip to rtl, everything else is ltr. */
function LocaleDirection({ target, className, style, children }) {
	const locale = useLocale();
	return /* @__PURE__ */ jsx(DirectionProvider, {
		dir: directionForLocale(locale),
		target,
		className,
		style,
		children
	});
}
/**
* A language's name: in `displayLocale` (default: the language itself, the way a picker should show
* it), from `Intl.DisplayNames`; the tag itself when the platform has no name for it.
*/
function localeName(locale, displayLocale = locale) {
	try {
		return new Intl.DisplayNames([displayLocale], { type: "language" }).of(locale) ?? locale;
	} catch {
		return locale;
	}
}
/** Builds the labelled list a `LocaleSelect` draws: plain tags are named in their own language. */
function localeSelectOptions(options) {
	return options.map((o) => typeof o === "string" ? {
		value: o,
		label: localeName(o),
		lang: o
	} : {
		value: o.value,
		label: o.label ?? localeName(o.value),
		lang: o.value
	});
}
/** A list longer than this gets a search box in its popup. */
const LOCALE_SELECT_SEARCH_FROM = 10;
/** A compact language picker (`h-7`), searchable past {@link LOCALE_SELECT_SEARCH_FROM} languages. Controlled: put its value on an `I18nProvider`'s `locale`. */
function LocaleSelect({ options, value, onValueChange, label, id: idProp, disabled = false, className, classNames = {}, renderSelect }) {
	const messages = useMessages(I18N_MESSAGES);
	const generatedId = useId();
	const id = idProp ?? generatedId;
	const items = localeSelectOptions(options);
	const name = label ?? messages.language;
	const triggerClass = cn("h-7 w-auto min-w-32 text-[13px]", className, classNames.trigger);
	if (renderSelect) return /* @__PURE__ */ jsx("span", {
		"data-locale-select": "",
		className: "inline-flex w-fit",
		children: renderSelect({
			id,
			value,
			options: items,
			onChange: onValueChange,
			label: name,
			disabled,
			className: triggerClass
		})
	});
	return /* @__PURE__ */ jsxs(Select, {
		items,
		value,
		onValueChange: (next) => next !== null && onValueChange(next),
		disabled,
		searchable: items.length > 10,
		children: [/* @__PURE__ */ jsx(SelectTrigger, {
			id,
			size: "sm",
			"aria-label": name,
			className: triggerClass,
			"data-locale-select": "",
			children: /* @__PURE__ */ jsx(SelectValue, {})
		}), /* @__PURE__ */ jsx(SelectContent, {
			alignItemWithTrigger: false,
			searchLabel: messages.searchLanguages,
			searchPlaceholder: messages.searchLanguagesPlaceholder,
			emptyText: messages.noLanguageMatches,
			className: "text-[13px]",
			children: items.map((item) => /* @__PURE__ */ jsx(SelectItem, {
				value: item.value,
				lang: item.lang,
				className: classNames.item,
				children: item.label
			}, item.value))
		})]
	});
}
//#endregion
export { I18N_MESSAGES, LOCALE_SELECT_SEARCH_FROM, LocaleDirection, LocaleSelect, localeName, localeSelectOptions };
