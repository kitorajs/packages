"use client";
import { CHANGE_KINDS } from "../core/vocabulary.js";
import { strokeToChordString } from "../core/match.js";
import { compileWhen, evaluateWhen, whenKeys } from "../core/when.js";
import { messageText } from "../core/commands.js";
import { keyboardMapJson, keyboardMapMarkdown } from "../core/map.js";
import { useKeyboard, useKeyboardContext } from "../react/provider.js";
import { commandKeys, useKeyboardValue } from "../react/hooks.js";
import { useEffect, useMemo, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/devtools/devtools.tsx
/** The panel's tabs, in display order. */
const DEVTOOLS_TABS = [
	"trace",
	"context",
	"commands",
	"findings",
	"map"
];
const TAB_LABEL = {
	trace: "Trace",
	context: "Context keys",
	commands: "Commands",
	findings: "Findings",
	map: "Keyboard map"
};
/** How many dispatches the trace keeps; older ones fall off. */
const TRACE_LIMIT = 40;
/** Verdicts that mean "this rule ran or would have": shown first and green. */
const GOOD_VERDICTS = /* @__PURE__ */ new Set(["fired"]);
const BUTTON = "inline-flex h-6 items-center rounded border bg-background px-1.5 text-[11px] font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring";
const CELL = "px-1.5 py-0.5 align-top";
const HEAD = "px-1.5 py-1 text-left text-[11px] font-medium text-muted-foreground";
/** Records dispatches from the provider's attachment while `recording`; newest first. */
function useDispatchTrace(recording = true) {
	const { attachment, keyboard } = useKeyboardContext();
	const [entries, setEntries] = useState([]);
	useEffect(() => {
		if (!attachment || !recording) return void 0;
		let n = 0;
		return attachment.observe((dispatch) => {
			n += 1;
			const key = dispatch.stroke ? strokeToChordString(dispatch.stroke, keyboard.platform) ?? dispatch.stroke.key : "(timer)";
			if (dispatch.stroke?.type === "keyup" && dispatch.decision.outcome === "no-match") return;
			const entry = {
				n,
				key,
				dispatch
			};
			setEntries((list) => [entry, ...list].slice(0, 40));
		});
	}, [
		attachment,
		keyboard,
		recording
	]);
	return {
		entries,
		clear: () => setEntries([])
	};
}
/** Every context key set now plus every key a `when` clause reads, with its current value (providers included). */
function contextRows(keyboard) {
	const snapshot = keyboard.context.snapshot();
	const referenced = /* @__PURE__ */ new Set();
	for (const rule of keyboard.keymap.effective()) for (const key of whenKeys(rule.rule.when)) referenced.add(key);
	for (const entry of keyboard.commands.list()) {
		for (const key of whenKeys(entry.spec.when)) referenced.add(key);
		for (const key of whenKeys(entry.spec.enabled)) referenced.add(key);
	}
	return [.../* @__PURE__ */ new Set([...Object.keys(snapshot), ...referenced])].toSorted((a, b) => a.localeCompare(b)).map((key) => ({
		key,
		value: keyboard.context.get(key),
		set: key in snapshot
	}));
}
function valueText(value) {
	if (value === void 0) return "undefined";
	if (Array.isArray(value)) return `[${value.join(", ")}]`;
	return JSON.stringify(value);
}
const ALL_KINDS = CHANGE_KINDS;
/** The devtools panel over the provider's engine and attachment (K143). */
function KeyboardDevtools({ inline = false, defaultOpen = false, defaultTab = "trace", className = "" }) {
	const [open, setOpen] = useState(defaultOpen || inline);
	const [tab, setTab] = useState(defaultTab);
	const body = /* @__PURE__ */ jsxs("section", {
		"aria-label": "Keyboard devtools",
		"data-kb-devtools": "",
		className: `flex flex-col gap-2 rounded-md border bg-background p-2 text-[12px] text-foreground ${inline ? "" : "shadow-xl"} ${className}`,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1",
			role: "tablist",
			"aria-label": "Devtools views",
			children: [DEVTOOLS_TABS.map((id) => /* @__PURE__ */ jsx("button", {
				type: "button",
				role: "tab",
				"aria-selected": tab === id,
				"data-kb-devtools-tab": id,
				onClick: () => setTab(id),
				className: `h-6 rounded px-1.5 text-[11px] font-medium ${tab === id ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60"}`,
				children: TAB_LABEL[id]
			}, id)), inline ? null : /* @__PURE__ */ jsx("button", {
				type: "button",
				className: `${BUTTON} ml-auto`,
				onClick: () => setOpen(false),
				"aria-label": "Close keyboard devtools",
				children: "Close"
			})]
		}), /* @__PURE__ */ jsx("div", {
			role: "tabpanel",
			"aria-label": TAB_LABEL[tab],
			className: "min-h-0",
			children: tab === "trace" ? /* @__PURE__ */ jsx(TraceView, {}) : tab === "context" ? /* @__PURE__ */ jsx(ContextView, {}) : tab === "commands" ? /* @__PURE__ */ jsx(CommandsView, {}) : tab === "findings" ? /* @__PURE__ */ jsx(FindingsView, {}) : /* @__PURE__ */ jsx(MapView, {})
		})]
	});
	if (inline) return body;
	return /* @__PURE__ */ jsxs("div", {
		className: "fixed right-3 bottom-3 z-50 flex max-h-[70vh] w-[min(40rem,calc(100vw-1.5rem))] flex-col items-end gap-2",
		children: [open ? /* @__PURE__ */ jsx("div", {
			className: "max-h-[calc(70vh-2.5rem)] w-full overflow-auto",
			children: body
		}) : null, /* @__PURE__ */ jsx("button", {
			type: "button",
			className: BUTTON,
			"aria-expanded": open,
			onClick: () => setOpen((value) => !value),
			"data-kb-devtools-toggle": "",
			children: "Keyboard devtools"
		})]
	});
}
function Scroll({ children, label }) {
	return /* @__PURE__ */ jsx("div", {
		className: "max-h-80 overflow-auto rounded border",
		tabIndex: 0,
		role: "region",
		"aria-label": label,
		children
	});
}
function TraceView() {
	const [recording, setRecording] = useState(true);
	const { entries, clear } = useDispatchTrace(recording);
	const [picked, setPicked] = useState(null);
	const selected = entries.find((entry) => entry.n === picked) ?? entries[0];
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-2",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1.5",
			children: [
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: BUTTON,
					"aria-pressed": !recording,
					onClick: () => setRecording((value) => !value),
					children: recording ? "Pause" : "Record"
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: BUTTON,
					onClick: clear,
					children: "Clear"
				}),
				/* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground",
					children: "Press keys anywhere on the page; pick a row to see why each rule did or did not fire."
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "grid gap-2 md:grid-cols-[15rem_1fr]",
			children: [/* @__PURE__ */ jsx(Scroll, {
				label: "Dispatched keys",
				children: /* @__PURE__ */ jsxs("ol", {
					"data-kb-trace": "",
					children: [entries.length === 0 ? /* @__PURE__ */ jsx("li", {
						className: "px-2 py-3 text-center text-muted-foreground",
						children: "No keys yet."
					}) : null, entries.map((entry) => {
						const { decision } = entry.dispatch;
						return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => setPicked(entry.n),
							"data-kb-trace-row": entry.key,
							"data-outcome": decision.outcome,
							"aria-current": selected?.n === entry.n,
							className: `flex w-full items-center gap-1.5 border-b border-border/50 px-1.5 py-0.5 text-left hover:bg-muted/50 ${selected?.n === entry.n ? "bg-muted" : ""}`,
							children: [/* @__PURE__ */ jsx("code", {
								className: "font-mono",
								children: entry.key
							}), /* @__PURE__ */ jsxs("span", {
								className: `ml-auto rounded px-1 font-mono text-[10px] ${decision.outcome === "ran" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : decision.outcome === "pending" ? "bg-sky-500/15 text-sky-700 dark:text-sky-300" : "text-muted-foreground"}`,
								children: [decision.outcome, decision.reason ? ` · ${decision.reason}` : ""]
							})]
						}) }, entry.n);
					})]
				})
			}), selected ? /* @__PURE__ */ jsx(Explanation, { entry: selected }) : /* @__PURE__ */ jsx("div", {
				className: "rounded border p-2 text-muted-foreground",
				children: "The explanation of the selected key shows here."
			})]
		})]
	});
}
function Explanation({ entry }) {
	const { decision, explanation, env } = entry.dispatch;
	const rules = explanation?.rules ?? [];
	return /* @__PURE__ */ jsxs("div", {
		className: "flex min-w-0 flex-col gap-1.5",
		"data-kb-explanation": "",
		children: [
			/* @__PURE__ */ jsxs("p", { children: [
				/* @__PURE__ */ jsx("code", {
					className: "font-mono font-semibold",
					children: entry.key
				}),
				" → ",
				/* @__PURE__ */ jsx("strong", { children: decision.outcome }),
				decision.command ? /* @__PURE__ */ jsxs(Fragment, { children: [
					" ",
					"· ",
					/* @__PURE__ */ jsx("code", {
						className: "font-mono",
						children: decision.command
					})
				] }) : null,
				decision.reason ? /* @__PURE__ */ jsxs(Fragment, { children: [
					" (",
					decision.reason,
					")"
				] }) : null,
				env?.editable ? /* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground",
					children: " · focus in a field"
				}) : null,
				env?.overlay ? /* @__PURE__ */ jsxs("span", {
					className: "text-muted-foreground",
					children: [" · overlay ", env.overlay]
				}) : null
			] }),
			explanation?.ignored ? /* @__PURE__ */ jsxs("p", {
				className: "text-muted-foreground",
				children: [
					"Ignored before any rule was compared: ",
					explanation.ignored,
					"."
				]
			}) : null,
			/* @__PURE__ */ jsx(Scroll, {
				label: "Rules for this key",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "sticky top-0 bg-muted/80",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								className: HEAD,
								children: "Rule"
							}),
							/* @__PURE__ */ jsx("th", {
								className: HEAD,
								children: "Command"
							}),
							/* @__PURE__ */ jsx("th", {
								className: HEAD,
								children: "When"
							}),
							/* @__PURE__ */ jsx("th", {
								className: HEAD,
								children: "Layer"
							}),
							/* @__PURE__ */ jsx("th", {
								className: HEAD,
								children: "Verdict"
							})
						] })
					}), /* @__PURE__ */ jsxs("tbody", { children: [rules.length === 0 ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
						colSpan: 5,
						className: "px-2 py-3 text-center text-muted-foreground",
						children: entry.dispatch.stroke ? "No rule binds this key." : "A timed-out sequence fired its fallback."
					}) }) : null, rules.map(({ rule, verdict }) => /* @__PURE__ */ jsxs("tr", {
						className: "border-t border-border/50",
						"data-verdict": verdict,
						"data-rule-command": rule.command,
						children: [
							/* @__PURE__ */ jsx("td", {
								className: `${CELL} font-mono`,
								children: rule.keyText
							}),
							/* @__PURE__ */ jsx("td", {
								className: `${CELL} font-mono`,
								children: rule.command
							}),
							/* @__PURE__ */ jsx("td", {
								className: `${CELL} font-mono text-[11px] text-muted-foreground`,
								children: typeof rule.rule.when === "string" ? rule.rule.when : rule.rule.when ? "(function)" : ""
							}),
							/* @__PURE__ */ jsxs("td", {
								className: CELL,
								children: [rule.layer, rule.source ? ` · ${rule.source}` : ""]
							}),
							/* @__PURE__ */ jsx("td", {
								className: `${CELL} font-mono ${GOOD_VERDICTS.has(verdict) ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`,
								children: verdict
							})
						]
					}, rule.uid))] })]
				})
			})
		]
	});
}
/** A `when` clause tested against the live context: null for an empty clause, "true" / "false", or the parse error. */
function whenVerdict(when, context) {
	if (when.trim() === "") return null;
	try {
		compileWhen(when);
		return evaluateWhen(when, context) ? "true" : "false";
	} catch (error) {
		return error instanceof Error ? error.message : String(error);
	}
}
function ContextView() {
	const keyboard = useKeyboard();
	const rows = useKeyboardValue(contextRows, ALL_KINDS);
	const [when, setWhen] = useState("");
	const verdict = whenVerdict(when, keyboard.context);
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-2",
		"data-kb-devtools-context": "",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1.5",
			children: [/* @__PURE__ */ jsx("input", {
				value: when,
				onChange: (event) => setWhen(event.target.value),
				placeholder: "Test a when clause: listFocus && !inputFocus",
				"aria-label": "When clause to test",
				className: "h-7 flex-1 rounded-md border bg-background px-2 font-mono text-[12px] focus-visible:outline-2 focus-visible:outline-ring"
			}), verdict === null ? null : /* @__PURE__ */ jsx("span", {
				"data-kb-devtools-when": verdict,
				className: "rounded border px-1.5 py-0.5 font-mono text-[11px]",
				children: verdict
			})]
		}), /* @__PURE__ */ jsx(Scroll, {
			label: "Context keys",
			children: /* @__PURE__ */ jsxs("table", {
				className: "w-full",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "sticky top-0 bg-muted/80",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							className: HEAD,
							children: "Key"
						}),
						/* @__PURE__ */ jsx("th", {
							className: HEAD,
							children: "Value"
						}),
						/* @__PURE__ */ jsx("th", {
							className: HEAD,
							children: "Source"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: rows.map((row) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-border/50",
					"data-context-key": row.key,
					children: [
						/* @__PURE__ */ jsx("td", {
							className: `${CELL} font-mono`,
							children: row.key
						}),
						/* @__PURE__ */ jsx("td", {
							className: `${CELL} font-mono ${row.value === true ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"}`,
							children: valueText(row.value)
						}),
						/* @__PURE__ */ jsx("td", {
							className: `${CELL} text-muted-foreground`,
							children: row.set ? "set" : row.value === void 0 ? "read by a when, never set" : "provider"
						})
					]
				}, row.key)) })]
			})
		})]
	});
}
/** The registry as devtools rows. */
function commandRows(keyboard) {
	return keyboard.commands.list().map((entry) => ({
		id: entry.id,
		title: messageText(entry.spec.title),
		owner: entry.owner ?? "host",
		visible: keyboard.isVisible(entry.id),
		enabled: keyboard.isEnabled(entry.id),
		keys: commandKeys(keyboard, entry.id)
	}));
}
function CommandsView() {
	const rows = useKeyboardValue(commandRows, ALL_KINDS);
	return /* @__PURE__ */ jsx(Scroll, {
		label: "Registered commands",
		children: /* @__PURE__ */ jsxs("table", {
			className: "w-full",
			"data-kb-devtools-commands": "",
			children: [/* @__PURE__ */ jsx("thead", {
				className: "sticky top-0 bg-muted/80",
				children: /* @__PURE__ */ jsxs("tr", { children: [
					/* @__PURE__ */ jsx("th", {
						className: HEAD,
						children: "Command"
					}),
					/* @__PURE__ */ jsx("th", {
						className: HEAD,
						children: "Owner"
					}),
					/* @__PURE__ */ jsx("th", {
						className: HEAD,
						children: "Visible"
					}),
					/* @__PURE__ */ jsx("th", {
						className: HEAD,
						children: "Enabled"
					}),
					/* @__PURE__ */ jsx("th", {
						className: HEAD,
						children: "Keys"
					})
				] })
			}), /* @__PURE__ */ jsx("tbody", { children: rows.map((row) => /* @__PURE__ */ jsxs("tr", {
				className: "border-t border-border/50",
				"data-command": row.id,
				children: [
					/* @__PURE__ */ jsxs("td", {
						className: CELL,
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "font-mono",
								children: row.id
							}),
							" ",
							/* @__PURE__ */ jsx("span", {
								className: "text-muted-foreground",
								children: row.title
							})
						]
					}),
					/* @__PURE__ */ jsx("td", {
						className: CELL,
						children: row.owner
					}),
					/* @__PURE__ */ jsx("td", {
						className: CELL,
						children: row.visible ? "yes" : "no"
					}),
					/* @__PURE__ */ jsx("td", {
						className: `${CELL} ${row.enabled ? "" : "text-amber-700 dark:text-amber-300"}`,
						children: row.enabled ? "yes" : "no"
					}),
					/* @__PURE__ */ jsx("td", {
						className: `${CELL} font-mono`,
						children: row.keys.join(", ")
					})
				]
			}, row.id)) })]
		})
	});
}
const allFindings = (keyboard) => keyboard.analyze({ screenReader: true });
function FindingsView() {
	const findings = useKeyboardValue(allFindings, ALL_KINDS);
	return /* @__PURE__ */ jsx(Scroll, {
		label: "Keymap findings",
		children: /* @__PURE__ */ jsxs("ul", {
			"data-kb-devtools-findings": "",
			children: [findings.length === 0 ? /* @__PURE__ */ jsx("li", {
				className: "px-2 py-3 text-center text-muted-foreground",
				children: "No findings."
			}) : null, findings.map((finding, index) => /* @__PURE__ */ jsxs("li", {
				className: "border-b border-border/50 px-1.5 py-1",
				"data-finding": finding.kind,
				children: [/* @__PURE__ */ jsx("span", {
					className: "mr-1.5 rounded bg-muted px-1 font-mono text-[10px] uppercase",
					children: finding.kind
				}), finding.message]
			}, `${finding.kind}-${index}`))]
		})
	});
}
const MAP_FORMATS = ["markdown", "json"];
function MapView() {
	const [format, setFormat] = useState("markdown");
	const [copied, setCopied] = useState(false);
	const read = useMemo(() => format === "markdown" ? (kb) => keyboardMapMarkdown(kb) : (kb) => keyboardMapJson(kb), [format]);
	const text = useKeyboardValue(read, ALL_KINDS);
	const download = () => {
		const blob = new Blob([text], { type: format === "markdown" ? "text/markdown" : "application/json" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = format === "markdown" ? "keyboard-shortcuts.md" : "keyboard-shortcuts.json";
		link.click();
		URL.revokeObjectURL(url);
	};
	const copy = () => {
		const done = () => setCopied(true);
		if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1.5",
			children: [
				MAP_FORMATS.map((id) => /* @__PURE__ */ jsx("button", {
					type: "button",
					className: BUTTON,
					"aria-pressed": format === id,
					onClick: () => setFormat(id),
					children: id === "markdown" ? "Markdown" : "JSON"
				}, id)),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: `${BUTTON} ml-auto`,
					onClick: copy,
					children: copied ? "Copied" : "Copy"
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: BUTTON,
					onClick: download,
					"data-kb-map-download": "",
					children: "Download"
				})
			]
		}), /* @__PURE__ */ jsx(Scroll, {
			label: "Keyboard map",
			children: /* @__PURE__ */ jsx("pre", {
				className: "p-2 font-mono text-[11px] whitespace-pre",
				"data-kb-map": format,
				children: text
			})
		})]
	});
}
//#endregion
export { DEVTOOLS_TABS, KeyboardDevtools, TRACE_LIMIT, contextRows, useDispatchTrace };
