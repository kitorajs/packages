"use client";
import { useAutocomplete } from "../react/geocoding.js";
import { createContext, useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Building2, Landmark, Loader2, MapPin, Navigation, Search, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/address-autocomplete.tsx
const AutocompleteContext = /* @__PURE__ */ createContext(null);
/** The enclosing `AddressAutocomplete.Root`'s bindings. Throws outside one: a part with no field is a wiring bug. */
function useAddressAutocompleteContext() {
	const ac = useContext(AutocompleteContext);
	if (!ac) throw new Error("AddressAutocomplete parts must sit inside <AddressAutocomplete.Root>");
	return ac;
}
/** Owns one `useAutocomplete` and hands it to the parts inside. Carries `data-status` and `data-open`. */
function AutocompleteRoot({ className, children, ...options }) {
	const ac = useAutocomplete(options);
	return /* @__PURE__ */ jsx(AutocompleteContext.Provider, {
		value: ac,
		children: /* @__PURE__ */ jsx("div", {
			className: cn("relative text-[13px]", className),
			"data-dk-autocomplete": "",
			"data-status": ac.state.status,
			"data-open": ac.state.open ? "" : void 0,
			children
		})
	});
}
/** A visible label wired to the input. */
function AutocompleteLabel({ className, children }) {
	const ac = useAddressAutocompleteContext();
	return /* @__PURE__ */ jsx("label", {
		htmlFor: ac.inputProps.id,
		className: cn("mb-1 block text-[12px] font-medium text-foreground/80", className),
		children
	});
}
/** The combobox input with a leading icon, a spinner while the geocoder works, and a clear button. */
function AutocompleteInput({ ariaLabel, placeholder = "Search a place or paste coordinates", autoFocus, icon, className, classNames }) {
	const ac = useAddressAutocompleteContext();
	const { state } = ac;
	const lead = icon === void 0 ? /* @__PURE__ */ jsx(Search, {
		"aria-hidden": true,
		className: "size-3.5"
	}) : icon;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("relative", className, classNames?.root),
		children: [
			lead ? /* @__PURE__ */ jsx("span", {
				className: "pointer-events-none absolute top-1/2 left-2 grid -translate-y-1/2 place-items-center text-muted-foreground",
				children: lead
			}) : null,
			/* @__PURE__ */ jsx("input", {
				...ac.inputProps,
				"aria-label": ariaLabel,
				placeholder,
				autoFocus,
				className: cn("h-7 w-full min-w-0 rounded-md border border-input bg-background pr-14 text-[13px] shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 dark:bg-input/30", lead ? "pl-7" : "pl-2", classNames?.input)
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "absolute inset-y-0 right-1 flex items-center gap-0.5",
				children: [state.status === "loading" ? /* @__PURE__ */ jsx(Loader2, {
					"aria-hidden": true,
					className: "size-3.5 animate-spin text-muted-foreground"
				}) : null, state.query ? /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: ac.clear,
					"aria-label": "Clear search",
					className: cn("grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", classNames?.clear),
					children: /* @__PURE__ */ jsx(X, { className: "size-3" })
				}) : null]
			})
		]
	});
}
/** Icon per place kind; unknown kinds get the plain pin. */
function KindIcon({ kind }) {
	const cls = "size-3.5 shrink-0 text-[color:var(--row-muted,var(--muted-foreground))]";
	switch (kind) {
		case "city": return /* @__PURE__ */ jsx(Building2, {
			"aria-hidden": true,
			className: cls
		});
		case "landmark":
		case "museum":
		case "park": return /* @__PURE__ */ jsx(Landmark, {
			"aria-hidden": true,
			className: cls
		});
		case "coordinate": return /* @__PURE__ */ jsx(Navigation, {
			"aria-hidden": true,
			className: cls
		});
		default: return /* @__PURE__ */ jsx(MapPin, {
			"aria-hidden": true,
			className: cls
		});
	}
}
/** The default row: an icon by kind, the label and the second line. Exported so a custom row can wrap it. */
function PlaceOption({ place }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(KindIcon, { kind: place.kind }), /* @__PURE__ */ jsxs("span", {
		className: "min-w-0 flex-1",
		children: [/* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			className: "block text-[color:var(--row-ink,var(--foreground))]",
			children: place.label
		}), place.secondary ? /* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			className: "block text-[11px] text-[color:var(--row-muted,var(--muted-foreground))]",
			children: place.secondary
		}) : null]
	})] });
}
const defaultEmpty = (query) => `No places match “${query}”.`;
/** The listbox of results, with the empty and error rows. Hidden while closed. */
function AutocompleteList({ label = "Places", renderOption, renderEmpty = defaultEmpty, className, classNames }) {
	const ac = useAddressAutocompleteContext();
	const { state } = ac;
	const showList = state.open && (state.results.length > 0 || state.status === "ready" || state.status === "error");
	const msg = cn("px-2 py-1.5 text-[12px]", classNames?.message);
	return /* @__PURE__ */ jsxs("ul", {
		...ac.listboxProps,
		"aria-label": label,
		hidden: !showList,
		className: cn("absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-auto rounded-md border bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] p-1 shadow-lg", !showList && "hidden", className, classNames?.list),
		children: [
			state.status === "error" ? /* @__PURE__ */ jsx("li", {
				className: cn(msg, "text-destructive"),
				children: state.error
			}) : null,
			state.status === "ready" && state.results.length === 0 ? /* @__PURE__ */ jsx("li", {
				className: cn(msg, "text-muted-foreground"),
				children: renderEmpty(state.query.trim())
			}) : null,
			state.results.map((place, i) => /* @__PURE__ */ jsx("li", {
				...ac.getOptionProps(i),
				className: cn("flex cursor-pointer items-center gap-2 rounded px-2 py-1 data-[active]:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-[active]:text-[color:var(--dk-menu-hl-fg,var(--accent-foreground))] data-[active]:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-[active]:[--row-ink:var(--dk-menu-hl-ink)] data-[active]:[--row-tint:var(--dk-menu-hl-tint)]", classNames?.option),
				children: renderOption ? renderOption(place, state.active === i) : /* @__PURE__ */ jsx(PlaceOption, { place })
			}, place.id))
		]
	});
}
/** An accessible address search field over any `Geocoder`: `Root` + `Label` + `Input` + `List`. */
function AddressAutocompletePreset({ label, ariaLabel, placeholder, renderOption, renderEmpty, className, classNames, autoFocus, ...options }) {
	return /* @__PURE__ */ jsxs(AutocompleteRoot, {
		...options,
		className: cn(className, classNames?.root),
		children: [
			label ? /* @__PURE__ */ jsx(AutocompleteLabel, {
				className: classNames?.label,
				children: label
			}) : null,
			/* @__PURE__ */ jsx(AutocompleteInput, {
				ariaLabel: label ? void 0 : ariaLabel ?? "Search places",
				placeholder,
				autoFocus,
				classNames: { input: classNames?.input }
			}),
			/* @__PURE__ */ jsx(AutocompleteList, {
				renderOption,
				renderEmpty,
				classNames: {
					list: classNames?.list,
					option: classNames?.option
				}
			})
		]
	});
}
/** The preset, with its parts attached: `<AddressAutocomplete.Root>`, `.Label`, `.Input`, `.List`. */
const AddressAutocomplete = /* @__PURE__ */ Object.assign(AddressAutocompletePreset, {
	Root: AutocompleteRoot,
	Label: AutocompleteLabel,
	Input: AutocompleteInput,
	List: AutocompleteList
});
//#endregion
export { AddressAutocomplete, PlaceOption, useAddressAutocompleteContext };
