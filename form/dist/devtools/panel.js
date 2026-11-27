"use client";
import { toJSON } from "../core/model/json.js";
import { countRenders, previewValue, timelineLine } from "./model.js";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/devtools/panel.tsx
/** The panel's tabs; canonical list. */
const DEVTOOLS_TABS = [
	"state",
	"events",
	"validation",
	"renders",
	"model"
];
const TAB_LABEL = {
	state: "State",
	events: "Events",
	validation: "Validation",
	renders: "Renders",
	model: "Model"
};
/** Marker attribute of the panel root (the production-build check greps for it: it must not ship). */
const DEVTOOLS_ATTR = "data-form-devtools-panel";
/** Keep one live snapshot per store: re-inspect on every event (the store emits one per state change). */
function useInspection(form) {
	const [snap, setSnap] = useState(() => ({
		inspection: form.inspect(),
		values: form.getValues(),
		events: [],
		renders: /* @__PURE__ */ new Map()
	}));
	useEffect(() => {
		let last = form.inspect();
		setSnap({
			inspection: last,
			values: form.getValues(),
			events: [],
			renders: /* @__PURE__ */ new Map()
		});
		return form.onEvent((e) => {
			const next = form.inspect();
			const prev = last;
			last = next;
			setSnap((s) => ({
				inspection: next,
				values: form.getValues(),
				events: [timelineLine(e), ...s.events].slice(0, 200),
				renders: countRenders(prev, next, s.renders)
			}));
		});
	}, [form]);
	return snap;
}
const CELL = "border-b border-border/60 px-2 py-1 align-top";
const HEAD = "border-b border-border px-2 py-1 text-left font-medium text-muted-foreground";
const flag = (on, label) => on ? /* @__PURE__ */ jsx("span", {
	className: "rounded bg-muted px-1 text-[10px]",
	children: label
}) : null;
function StateTab({ snap }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "grid grid-cols-1 gap-3 lg:grid-cols-[1fr_minmax(0,18rem)]",
		children: [/* @__PURE__ */ jsx("div", {
			className: "overflow-x-auto",
			children: /* @__PURE__ */ jsxs("table", {
				className: "w-full border-collapse text-[11px] tabular-nums",
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
					/* @__PURE__ */ jsx("th", {
						className: HEAD,
						children: "Path"
					}),
					/* @__PURE__ */ jsx("th", {
						className: HEAD,
						children: "Value"
					}),
					/* @__PURE__ */ jsx("th", {
						className: HEAD,
						children: "Flags"
					}),
					/* @__PURE__ */ jsx("th", {
						className: HEAD,
						children: "Error"
					})
				] }) }), /* @__PURE__ */ jsx("tbody", { children: snap.inspection.records.map(({ path, record }) => /* @__PURE__ */ jsxs("tr", {
					"data-devtools-path": path,
					className: record.active ? "" : "text-muted-foreground italic",
					children: [
						/* @__PURE__ */ jsx("td", {
							className: `${CELL} font-mono`,
							children: path
						}),
						/* @__PURE__ */ jsx("td", {
							className: `${CELL} font-mono`,
							children: previewValue(record.value)
						}),
						/* @__PURE__ */ jsxs("td", {
							className: `${CELL} space-x-0.5`,
							children: [
								flag(record.touched, "touched"),
								flag(record.dirty, "dirty"),
								flag(!record.active, "hidden"),
								flag(record.required, "required"),
								flag(record.disabled, "disabled"),
								flag(record.readOnly, "read-only"),
								flag(record.validating, "validating")
							]
						}),
						/* @__PURE__ */ jsx("td", {
							className: `${CELL} text-destructive`,
							children: record.error ?? ""
						})
					]
				}, path)) })]
			})
		}), /* @__PURE__ */ jsx("pre", {
			className: "max-h-80 overflow-auto rounded bg-muted/50 p-2 font-mono text-[11px]",
			children: JSON.stringify(snap.values, null, 2)
		})]
	});
}
function EventsTab({ snap }) {
	if (snap.events.length === 0) return /* @__PURE__ */ jsx("p", {
		className: "p-2 text-[12px] text-muted-foreground",
		children: "No events yet: type in the form."
	});
	return /* @__PURE__ */ jsx("ol", {
		className: "max-h-80 overflow-auto font-mono text-[11px]",
		children: snap.events.map((l, i) => /* @__PURE__ */ jsxs("li", {
			"data-devtools-event": l.type,
			className: "flex gap-2 border-b border-border/60 px-2 py-0.5",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "w-20 shrink-0 text-muted-foreground tabular-nums",
					children: new Date(l.ts).toISOString().slice(11, 23)
				}),
				/* @__PURE__ */ jsx("span", {
					className: "w-16 shrink-0 font-medium",
					children: l.type
				}),
				/* @__PURE__ */ jsx("span", {
					className: "w-32 shrink-0 truncate",
					children: l.path
				}),
				/* @__PURE__ */ jsx("span", {
					className: "w-24 shrink-0 text-muted-foreground",
					children: l.origin
				}),
				/* @__PURE__ */ jsx("span", {
					className: "truncate",
					children: l.detail
				})
			]
		}, `${l.ts}-${i}`))
	});
}
function ValidationTab({ snap }) {
	const issues = snap.inspection.issues;
	if (issues.length === 0) return /* @__PURE__ */ jsx("p", {
		className: "p-2 text-[12px] text-muted-foreground",
		children: "No issues: the form is valid as far as the last validation run saw."
	});
	return /* @__PURE__ */ jsxs("table", {
		className: "w-full border-collapse text-[11px]",
		children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
			/* @__PURE__ */ jsx("th", {
				className: HEAD,
				children: "Path"
			}),
			/* @__PURE__ */ jsx("th", {
				className: HEAD,
				children: "Source"
			}),
			/* @__PURE__ */ jsx("th", {
				className: HEAD,
				children: "Rule"
			}),
			/* @__PURE__ */ jsx("th", {
				className: HEAD,
				children: "Issue"
			})
		] }) }), /* @__PURE__ */ jsx("tbody", { children: issues.map((i) => /* @__PURE__ */ jsxs("tr", {
			"data-devtools-issue": i.path,
			children: [
				/* @__PURE__ */ jsx("td", {
					className: `${CELL} font-mono`,
					children: i.path || "(form)"
				}),
				/* @__PURE__ */ jsx("td", {
					className: CELL,
					children: i.source
				}),
				/* @__PURE__ */ jsx("td", {
					className: `${CELL} font-mono`,
					children: i.rule ?? ""
				}),
				/* @__PURE__ */ jsx("td", {
					className: `${CELL} text-destructive`,
					children: i.message
				})
			]
		}, i.path)) })]
	});
}
function RendersTab({ snap }) {
	const rows = [...snap.renders].toSorted((a, b) => b[1].count - a[1].count);
	if (rows.length === 0) return /* @__PURE__ */ jsx("p", {
		className: "p-2 text-[12px] text-muted-foreground",
		children: "No field has re-rendered since the panel opened."
	});
	return /* @__PURE__ */ jsxs("table", {
		className: "w-full border-collapse text-[11px] tabular-nums",
		children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
			/* @__PURE__ */ jsx("th", {
				className: HEAD,
				children: "Field"
			}),
			/* @__PURE__ */ jsx("th", {
				className: HEAD,
				children: "Renders"
			}),
			/* @__PURE__ */ jsx("th", {
				className: HEAD,
				children: "Why (last)"
			})
		] }) }), /* @__PURE__ */ jsx("tbody", { children: rows.map(([path, s]) => /* @__PURE__ */ jsxs("tr", {
			"data-devtools-render": path,
			children: [
				/* @__PURE__ */ jsx("td", {
					className: `${CELL} font-mono`,
					children: path
				}),
				/* @__PURE__ */ jsx("td", {
					className: CELL,
					children: s.count
				}),
				/* @__PURE__ */ jsx("td", {
					className: `${CELL} font-mono text-muted-foreground`,
					children: s.why.join(", ")
				})
			]
		}, path)) })]
	});
}
/** The model, re-serialized only when the model object changes (it is replaced on every structural edit). */
function ModelTab({ form }) {
	const subscribe = useMemo(() => (cb) => form.onEvent(() => cb()), [form]);
	const model = useSyncExternalStore(subscribe, () => form.getModel(), () => form.getModel());
	const json = useMemo(() => {
		if (!isFormDef(model)) return "(no model)";
		return JSON.stringify(toJSON(model).def, null, 2);
	}, [model]);
	return /* @__PURE__ */ jsx("pre", {
		className: "max-h-80 overflow-auto rounded bg-muted/50 p-2 font-mono text-[11px]",
		children: json
	});
}
/** A definition has `version` and a `fields` array (what `toJSON` reads). */
function isFormDef(v) {
	return typeof v === "object" && v !== null && "fields" in v && Array.isArray(v.fields) && "version" in v;
}
/** The inspector. Development only: import `FormDevtools` (which loads this lazily and renders nothing in production). */
function FormDevtoolsPanel({ form, initialTab = "state", className }) {
	const [tab, setTab] = useState(initialTab);
	const snap = useInspection(form);
	return /* @__PURE__ */ jsxs("section", {
		[DEVTOOLS_ATTR]: "",
		"aria-label": "Form devtools",
		className: `rounded-lg border border-border bg-card text-[12px] ${className ?? ""}`,
		children: [/* @__PURE__ */ jsx("div", {
			role: "tablist",
			"aria-label": "Devtools views",
			className: "flex gap-0.5 border-b border-border px-1 pt-1",
			children: DEVTOOLS_TABS.map((t) => /* @__PURE__ */ jsxs("button", {
				type: "button",
				role: "tab",
				"aria-selected": tab === t,
				className: `h-7 rounded-t px-2.5 text-[12px] ${tab === t ? "border-b-2 border-primary font-medium" : "text-muted-foreground hover:text-foreground"}`,
				onClick: () => setTab(t),
				children: [TAB_LABEL[t], t === "validation" && snap.inspection.issues.length > 0 ? /* @__PURE__ */ jsx("span", {
					className: "ml-1 rounded bg-destructive/15 px-1 text-[10px] text-destructive",
					children: snap.inspection.issues.length
				}) : null]
			}, t))
		}), /* @__PURE__ */ jsxs("div", {
			role: "tabpanel",
			"aria-label": TAB_LABEL[tab],
			className: "p-2",
			children: [
				tab === "state" ? /* @__PURE__ */ jsx(StateTab, { snap }) : null,
				tab === "events" ? /* @__PURE__ */ jsx(EventsTab, { snap }) : null,
				tab === "validation" ? /* @__PURE__ */ jsx(ValidationTab, { snap }) : null,
				tab === "renders" ? /* @__PURE__ */ jsx(RendersTab, { snap }) : null,
				tab === "model" ? /* @__PURE__ */ jsx(ModelTab, { form }) : null
			]
		})]
	});
}
//#endregion
export { DEVTOOLS_ATTR, DEVTOOLS_TABS, FormDevtoolsPanel as default };
