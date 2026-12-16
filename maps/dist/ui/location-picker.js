"use client";
import { formatLngLat } from "../core/geo.js";
import { MapMarker } from "../react/parts.js";
import { useLocationPicker } from "../react/location-picker.js";
import { MapPin as MapPin$1, MapView } from "./map-view.js";
import { AddressAutocomplete } from "./address-autocomplete.js";
import { createContext, useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Crosshair, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/location-picker.tsx
/** Zoom a picked point shows at when its place has no extent. */
const PICKED_ZOOM = 15;
/** Default map height of the preset, in px. */
const DEFAULT_PICKER_HEIGHT = 280;
const PickerContext = /* @__PURE__ */ createContext(null);
/** The enclosing `LocationPicker.Root`: value, fit box, reverse lookup and the `pick` / `drop` / `clear` commands. */
function useLocationPickerContext() {
	const ctx = useContext(PickerContext);
	if (!ctx) throw new Error("LocationPicker parts must sit inside <LocationPicker.Root>");
	return ctx;
}
/** The footer's line for a value: the searched place, else the reverse lookup's answer. */
function describePickedLocation(value, reverse) {
	if (!value) return null;
	if (value.place) return value.place.label;
	if (reverse.status === "loading") return "Looking up…";
	return reverse.place ? `Near ${reverse.place.label}` : "Unnamed spot";
}
/** Owns the picker state and lays the parts out in a column. Carries `data-state="picked" | "empty"`. */
function PickerRoot({ label = "Location", className, children, ...options }) {
	const ctl = useLocationPicker(options);
	return /* @__PURE__ */ jsx(PickerContext.Provider, {
		value: {
			...ctl,
			geocoder: options.geocoder,
			label
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("flex flex-col gap-2 text-[13px]", className),
			"data-dk-location-picker": "",
			"data-state": ctl.value ? "picked" : "empty",
			children
		})
	});
}
/** The address field: a pick fills the value and fits the map. Shows the picked place; a dropped pin empties it. */
function PickerSearch({ label, ...props }) {
	const ctx = useLocationPickerContext();
	return /* @__PURE__ */ jsx(AddressAutocomplete, {
		...props,
		label: label ?? ctx.label,
		geocoder: ctx.geocoder,
		value: ctx.value?.place ?? null,
		onSelect: ctx.pick,
		near: ctx.value?.point
	});
}
/** The map: follows search picks, and a click drops the pin. Children are its overlay (`Pin`, `Hint`, your own). */
function PickerMap({ height, clickToPlace = true, className, label, style, fitMaxZoom = 15, children, ...view }) {
	const ctx = useLocationPickerContext();
	return /* @__PURE__ */ jsx(MapView, {
		...view,
		className: cn("h-full", className),
		style: height === void 0 ? style : {
			height,
			...style
		},
		label: label ?? `${ctx.label} map. Click to drop the pin.`,
		fit: ctx.fit,
		fitMaxZoom,
		onMapClick: clickToPlace ? ctx.drop : void 0,
		children
	});
}
const defaultPinLabel = (p) => `Picked location, ${formatLngLat(p)}. Drag to move.`;
/** The picked point as a draggable marker. Renders nothing while nothing is picked. */
function PickerPin({ tone = "danger", draggable = true, label = defaultPinLabel, render, className }) {
	const ctx = useLocationPickerContext();
	if (!ctx.value) return null;
	const p = ctx.value.point;
	return /* @__PURE__ */ jsx(MapMarker, {
		lngLat: p,
		draggable,
		onDragEnd: ctx.drop,
		className,
		children: render ? render(p) : /* @__PURE__ */ jsx(MapPin$1, {
			label: label(p),
			tone
		})
	});
}
/** A note over the map while nothing is picked. */
function PickerHint({ className, children }) {
	if (useLocationPickerContext().value) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("pointer-events-none absolute bottom-2 left-2 z-[2] flex items-center gap-1.5 rounded-md border bg-background/95 px-2 py-1 text-[12px] text-muted-foreground shadow-sm", className),
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Crosshair, {
			"aria-hidden": true,
			className: "size-3.5"
		}), " Search above, or click the map to drop a pin"] })
	});
}
/** A polite live bar: the spot's name, its coordinates and a clear button. */
function PickerSummary({ formatPoint = formatLngLat, describe = describePickedLocation, emptyText = "No location picked", clearable = true, className, classNames }) {
	const ctx = useLocationPickerContext();
	const v = ctx.value;
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-7 items-center gap-2 rounded-md border bg-muted/40 px-2 text-[12px]", className, classNames?.root),
		"aria-live": "polite",
		"data-state": v ? "picked" : "empty",
		children: v ? /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsx(TruncatedText, {
				className: cn("flex-1", classNames?.name),
				children: describe(v, ctx.reverse)
			}),
			/* @__PURE__ */ jsx("span", {
				className: cn("font-mono text-[11px] text-muted-foreground tabular-nums", classNames?.coords),
				children: formatPoint(v.point)
			}),
			clearable ? /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: ctx.clear,
				"aria-label": "Clear location",
				className: cn("grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", classNames?.clear),
				children: /* @__PURE__ */ jsx(X, { className: "size-3" })
			}) : null
		] }) : /* @__PURE__ */ jsx("span", {
			className: "text-muted-foreground",
			children: emptyText
		})
	});
}
/** The ready-made picker: `Root` + `Search` + `Map` (with `Pin` and `Hint`) + `Summary`. */
function LocationPickerPreset({ height = 280, label, styles, scheme, defaultCamera, clickToPlace, formatPoint, placeholder, className, classNames, ...options }) {
	return /* @__PURE__ */ jsxs(PickerRoot, {
		...options,
		label,
		className: cn(className, classNames?.root),
		children: [
			/* @__PURE__ */ jsx(PickerSearch, {
				placeholder,
				className: classNames?.search
			}),
			/* @__PURE__ */ jsxs(PickerMap, {
				height,
				styles,
				scheme,
				defaultCamera,
				clickToPlace,
				className: classNames?.map,
				children: [/* @__PURE__ */ jsx(PickerPin, {}), /* @__PURE__ */ jsx(PickerHint, {})]
			}),
			/* @__PURE__ */ jsx(PickerSummary, {
				formatPoint,
				className: classNames?.summary
			})
		]
	});
}
/** The preset, with its parts attached: `<LocationPicker.Root>`, `.Search`, `.Map`, `.Pin`, `.Hint`, `.Summary`. */
const LocationPicker = /* @__PURE__ */ Object.assign(LocationPickerPreset, {
	Root: PickerRoot,
	Search: PickerSearch,
	Map: PickerMap,
	Pin: PickerPin,
	Hint: PickerHint,
	Summary: PickerSummary
});
//#endregion
export { DEFAULT_PICKER_HEIGHT, LocationPicker, PICKED_ZOOM, describePickedLocation, useLocationPickerContext };
