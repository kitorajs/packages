"use client";
import { isLatLng, normalizeLatLng } from "../core/catalog/geo.js";
import { parseNumberInput } from "../core/number.js";
import { useMessages } from "../react/messages.js";
import { useField, useIsClient } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { useColorScheme } from "./color-scheme.js";
import { DEFAULT_MAP_CENTER, OPENFREEMAP_STYLES, supportsWebGL } from "./location-model.js";
import { Suspense, lazy, useEffect, useId, useMemo, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
import { Input } from "@kitora/ui/input";
import { MapPin, Search, X } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@kitora/ui/input-group";
//#region src/fields/location.tsx
const LocationMap = /* @__PURE__ */ lazy(() => import("./location-map.js"));
/** Coordinates as text for the inputs ("" when unset). */
const coordText = (n) => n === void 0 ? "" : String(n);
/** A `{ lat, lng }` point picked on a lazily loaded map, by geocoder search, or by typed coordinates; always validated by the `latLng` rule. */
function LocationField({ name, geocoder, mapStyle = OPENFREEMAP_STYLES, defaultCenter = DEFAULT_MAP_CENTER, zoom = 13, emptyZoom = 1, showMap = true, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions({
		...rest,
		rules: [...rest.rules ?? [], { rule: "latLng" }]
	}, "location", { props: {
		zoom,
		emptyZoom,
		search: geocoder ? true : void 0
	} }));
	const client = useIsClient();
	const webgl = useMemo(() => client && showMap && supportsWebGL(), [client, showMap]);
	const scheme = useColorScheme();
	const uid = useId();
	const off = rest.disabled || f.disabled;
	const point = isLatLng(f.value) ? f.value : null;
	const typed = f.value && !point ? f.value : null;
	const [drafts, setDrafts] = useState({});
	const [query, setQuery] = useState("");
	const [results, setResults] = useState([]);
	const [phase, setPhase] = useState("idle");
	useEffect(() => {
		const q = query.trim();
		if (!geocoder || q === "") {
			setResults([]);
			setPhase("idle");
			return;
		}
		const ac = new AbortController();
		const timer = setTimeout(() => {
			setPhase("searching");
			geocoder.search(q, ac.signal).then((hits) => {
				if (ac.signal.aborted) return;
				setResults(hits);
				setPhase("done");
			}).catch(() => {
				if (!ac.signal.aborted) setPhase("error");
			});
		}, 300);
		return () => {
			clearTimeout(timer);
			ac.abort();
		};
	}, [geocoder, query]);
	const choose = (p) => {
		setDrafts({});
		f.setValue(normalizeLatLng(p));
	};
	const editCoord = (axis, text) => {
		const nextDrafts = {
			...drafts,
			[axis]: text
		};
		setDrafts(nextDrafts);
		const read = (a) => {
			const raw = nextDrafts[a] ?? coordText(point?.[a] ?? typed?.[a]);
			const n = parseNumberInput(raw);
			return typeof n === "number" ? n : void 0;
		};
		const lat = read("lat");
		const lng = read("lng");
		if (lat === void 0 && lng === void 0) f.setValue(null);
		else if (lat !== void 0 && lng !== void 0 && isLatLng({
			lat,
			lng
		})) f.setValue(normalizeLatLng({
			lat,
			lng
		}));
		else f.setValue({
			lat,
			lng
		});
	};
	const styleUrl = typeof mapStyle === "string" ? mapStyle : mapStyle[scheme];
	const shown = point ? `${point.lat}, ${point.lng}` : null;
	return /* @__PURE__ */ jsx(FieldShell, {
		group: true,
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: shown ? /* @__PURE__ */ jsxs("span", {
			className: "inline-flex items-center gap-1 tabular-nums",
			children: [/* @__PURE__ */ jsx(MapPin, { className: "size-3.5 text-muted-foreground" }), shown]
		}) : null }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-1.5",
			onBlur: f.onBlur,
			onFocus: f.onFocus,
			children: [
				geocoder ? /* @__PURE__ */ jsxs("div", {
					className: "relative",
					children: [
						/* @__PURE__ */ jsxs(InputGroup, { children: [/* @__PURE__ */ jsx(InputGroupAddon, { children: /* @__PURE__ */ jsx(Search, {
							"aria-hidden": true,
							className: "size-3.5"
						}) }), /* @__PURE__ */ jsx(InputGroupInput, {
							type: "search",
							"aria-label": msg.t("location.search"),
							"aria-controls": `${uid}-results`,
							placeholder: rest.placeholder ?? msg.t("location.placeholder"),
							disabled: off,
							value: query,
							onChange: (e) => setQuery(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									if (results[0]) {
										choose(results[0]);
										setQuery("");
									}
								} else if (e.key === "Escape" && query) {
									e.preventDefault();
									setQuery("");
								}
							}
						})] }),
						/* @__PURE__ */ jsx("div", {
							id: `${uid}-results`,
							role: "status",
							"aria-live": "polite",
							className: "text-xs text-muted-foreground",
							children: phase === "searching" ? msg.t("location.searching") : phase === "error" ? /* @__PURE__ */ jsx("span", {
								className: "text-destructive",
								children: msg.t("location.searchFailed")
							}) : phase === "done" && results.length === 0 ? msg.t("location.noPlaces") : null
						}),
						phase === "done" && results.length ? /* @__PURE__ */ jsx("ul", {
							"aria-label": msg.t("location.results"),
							className: "mt-0.5 max-h-40 overflow-auto rounded-md border border-input bg-popover p-0.5 text-[13px] shadow-sm",
							children: results.map((r) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
								type: "button",
								className: "flex w-full items-center gap-1.5 rounded px-2 py-1 text-start hover:bg-accent focus-visible:bg-accent focus-visible:outline-none",
								onClick: () => {
									choose(r);
									setQuery("");
								},
								children: [/* @__PURE__ */ jsx(MapPin, {
									"aria-hidden": true,
									className: "size-3.5 shrink-0 text-muted-foreground"
								}), /* @__PURE__ */ jsx(TruncatedText, {
									measure: "rest",
									children: r.label
								})]
							}) }, `${r.label}-${r.lat}-${r.lng}`))
						}) : null
					]
				}) : null,
				client && showMap && !webgl ? /* @__PURE__ */ jsx("p", {
					className: "text-xs text-muted-foreground",
					children: msg.t("location.noWebgl")
				}) : null,
				!showMap || client && !webgl ? null : client ? /* @__PURE__ */ jsx(Suspense, {
					fallback: /* @__PURE__ */ jsx("div", {
						"aria-hidden": true,
						className: "h-56 w-full animate-pulse rounded-lg bg-muted",
						"data-location-loading": ""
					}),
					children: /* @__PURE__ */ jsx(LocationMap, {
						value: point,
						fallbackCenter: defaultCenter,
						zoom,
						emptyZoom,
						styleUrl,
						disabled: Boolean(off),
						label: msg.t("location.map"),
						onPick: choose
					})
				}) : /* @__PURE__ */ jsx("div", {
					"aria-hidden": true,
					className: "h-56 w-full animate-pulse rounded-lg bg-muted",
					"data-location-loading": ""
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-end gap-2",
					children: [
						/* @__PURE__ */ jsxs("label", {
							className: "flex flex-col gap-0.5 text-xs text-muted-foreground",
							children: [msg.t("location.latitude"), /* @__PURE__ */ jsx(Input, {
								id: f.id,
								inputMode: "decimal",
								autoComplete: "off",
								disabled: off,
								"aria-invalid": f.error ? true : void 0,
								value: drafts.lat ?? coordText(point?.lat ?? typed?.lat),
								className: "w-32 tabular-nums",
								onChange: (e) => editCoord("lat", e.target.value),
								onBlur: () => setDrafts((d) => ({
									...d,
									lat: void 0
								}))
							})]
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "flex flex-col gap-0.5 text-xs text-muted-foreground",
							children: [msg.t("location.longitude"), /* @__PURE__ */ jsx(Input, {
								inputMode: "decimal",
								autoComplete: "off",
								disabled: off,
								"aria-invalid": f.error ? true : void 0,
								value: drafts.lng ?? coordText(point?.lng ?? typed?.lng),
								className: "w-32 tabular-nums",
								onChange: (e) => editCoord("lng", e.target.value),
								onBlur: () => setDrafts((d) => ({
									...d,
									lng: void 0
								}))
							})]
						}),
						f.value ? /* @__PURE__ */ jsxs("button", {
							type: "button",
							disabled: off,
							onClick: () => {
								setDrafts({});
								f.setValue(null);
							},
							className: "inline-flex h-7 items-center gap-1 rounded-[var(--dk-button-radius,calc(var(--radius)*0.75))] px-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-50",
							children: [/* @__PURE__ */ jsx(X, { className: "size-3" }), msg.t("action.clear")]
						}) : null
					]
				})
			]
		})
	});
}
//#endregion
export { LocationField };
