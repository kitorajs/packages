"use client";
import { actionGroups, diffRecords, filterAudit, formatAuditValue } from "../core/audit.js";
import { useControllable } from "../react/controllable.js";
import { useChatShortcuts } from "../react/shortcuts.js";
import { ChatAvatar } from "./parts.js";
import { Fragment, useMemo, useRef, useState } from "react";
import { useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Filter, Search, X } from "lucide-react";
import { TruncatedText } from "@kitora/ui/truncate";
import { directionOf } from "@kitora/keyboard/roving";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { Button } from "@kitora/ui/button";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@kitora/ui/pagination";
//#region src/ui/audit-log.tsx
/** Page sizes the selector offers. */
const AUDIT_PAGE_SIZES = [
	10,
	25,
	50,
	100
];
/** Time windows the range chips offer, in hours; `null` = all time. */
const AUDIT_WINDOWS = [
	{
		id: "24h",
		label: "24h",
		hours: 24
	},
	{
		id: "7d",
		label: "7d",
		hours: 168
	},
	{
		id: "30d",
		label: "30d",
		hours: 720
	},
	{
		id: "all",
		label: "All",
		hours: null
	}
];
/** Colour of an action badge by its last verb segment (`user.role.update` → update). */
function verbTone(action) {
	const verb = action.split(".").at(-1) ?? "";
	if (/create|add|invite|enable/.test(verb)) return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
	if (/delete|remove|revoke|disable/.test(verb)) return "bg-rose-500/10 text-rose-700 dark:text-rose-400";
	if (/login|logout|view|export/.test(verb)) return "bg-slate-500/10 text-slate-700 dark:text-slate-300";
	return "bg-sky-500/10 text-sky-700 dark:text-sky-400";
}
/** A filterable, paginated audit log table; each row expands into a field-level diff of the change. */
function AuditLogViewer({ entries, users, initialPageSize = 25, now, className, query: queryProp, defaultQuery = "", onQueryChange, page: pageProp, defaultPage = 0, onPageChange }) {
	const locale = useDefaultLocale();
	const timeZone = useDefaultTimeZone();
	const [query, setQuery] = useControllable({
		value: queryProp,
		defaultValue: defaultQuery,
		onChange: onQueryChange
	});
	const [actors, setActors] = useState([]);
	const [actions, setActions] = useState([]);
	const [windowId, setWindowId] = useState("all");
	const [page, setPageValue] = useControllable({
		value: pageProp,
		defaultValue: defaultPage,
		onChange: onPageChange
	});
	const pageRef = useRef(page);
	pageRef.current = page;
	/** Accepts a value or an updater, like a state setter, on top of the controllable value. */
	const setPage = (next) => setPageValue(typeof next === "function" ? next(pageRef.current) : next);
	/** The latest setter for the window key listener, which is bound once per page count. */
	const setPageRef = useRef(setPage);
	setPageRef.current = setPage;
	const [pageSize, setPageSize] = useState(initialPageSize);
	const [open, setOpen] = useState(/* @__PURE__ */ new Set());
	const searchRef = useRef(null);
	const rootRef = useRef(null);
	const userOf = (id) => users.find((u) => u.id === id) ?? {
		id,
		name: id,
		handle: id
	};
	const groups = useMemo(() => actionGroups(entries), [entries]);
	const filtered = useMemo(() => {
		const hours = AUDIT_WINDOWS.find((w) => w.id === windowId)?.hours ?? null;
		const filter = {
			query,
			actorIds: actors,
			actions,
			from: hours === null ? void 0 : (now ?? Date.now()) - hours * 36e5
		};
		return filterAudit(entries, filter, (id) => users.find((u) => u.id === id)?.name ?? id);
	}, [
		entries,
		users,
		query,
		actors,
		actions,
		windowId,
		now
	]);
	const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
	const current = Math.min(page, pages - 1);
	const rows = filtered.slice(current * pageSize, current * pageSize + pageSize);
	const active = query !== "" || actors.length > 0 || actions.length > 0 || windowId !== "all";
	const reset = () => {
		setQuery("");
		setActors([]);
		setActions([]);
		setWindowId("all");
		setPage(0);
	};
	const turn = (toward) => {
		const forward = (rootRef.current && directionOf(rootRef.current) === "rtl" ? "left" : "right") === toward;
		setPageRef.current((p) => forward ? Math.min(p + 1, pages - 1) : Math.max(p - 1, 0));
	};
	useChatShortcuts("audit", [
		{
			key: "/",
			id: "search",
			title: "Search the audit log",
			inputs: "ignore",
			run: () => searchRef.current?.focus()
		},
		{
			key: "ArrowRight",
			id: "next",
			title: "Next audit page (previous when text reads right to left)",
			inputs: "ignore",
			run: () => turn("right")
		},
		{
			key: "ArrowLeft",
			id: "previous",
			title: "Previous audit page (next when text reads right to left)",
			inputs: "ignore",
			run: () => turn("left")
		}
	], { scopeRef: rootRef });
	const toggle = (list, v) => list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
	return /* @__PURE__ */ jsxs("div", {
		ref: rootRef,
		className: cn("flex min-h-0 flex-col text-[13px]", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				role: "toolbar",
				"aria-label": "Audit filters",
				className: "flex flex-wrap items-center gap-1.5 border-b p-2",
				children: [
					/* @__PURE__ */ jsxs("label", {
						className: "relative flex h-7 min-w-44 flex-1 items-center sm:max-w-64",
						children: [
							/* @__PURE__ */ jsx(Search, { className: "pointer-events-none absolute start-2 size-3.5 text-muted-foreground" }),
							/* @__PURE__ */ jsx("input", {
								ref: searchRef,
								value: query,
								onChange: (e) => {
									setQuery(e.target.value);
									setPage(0);
								},
								onKeyDown: (e) => {
									if (e.key === "Escape") {
										setQuery("");
										e.currentTarget.blur();
									}
								},
								placeholder: "Search action, resource, IP…",
								"aria-label": "Search audit log",
								className: "h-7 w-full rounded-md border bg-background pe-7 ps-7 text-[13px] outline-none placeholder:text-muted-foreground focus:border-border-strong focus:ring-2 focus:ring-ring/20"
							}),
							/* @__PURE__ */ jsx("kbd", {
								className: "pointer-events-none absolute end-1.5 rounded border px-1 font-sans text-[10px] text-muted-foreground",
								children: "/"
							})
						]
					}),
					/* @__PURE__ */ jsx(FacetMenu, {
						label: "Actor",
						selected: actors.length,
						options: users.filter((u) => entries.some((e) => e.actorId === u.id)).map((u) => ({
							id: u.id,
							label: u.name
						})),
						isOn: (id) => actors.includes(id),
						onToggle: (id) => {
							setActors((a) => toggle(a, id));
							setPage(0);
						}
					}),
					/* @__PURE__ */ jsx(FacetMenu, {
						label: "Action",
						selected: actions.length,
						options: groups.map((g) => ({
							id: g,
							label: g
						})),
						isOn: (id) => actions.includes(id),
						onToggle: (id) => {
							setActions((a) => toggle(a, id));
							setPage(0);
						}
					}),
					/* @__PURE__ */ jsx("div", {
						role: "radiogroup",
						"aria-label": "Time range",
						className: "flex h-7 items-center rounded-md border p-0.5",
						children: AUDIT_WINDOWS.map((w) => /* @__PURE__ */ jsx("button", {
							type: "button",
							role: "radio",
							"aria-checked": windowId === w.id,
							onClick: () => {
								setWindowId(w.id);
								setPage(0);
							},
							className: cn("h-full rounded px-2 text-xs tabular-nums", windowId === w.id ? "bg-muted font-medium" : "text-muted-foreground hover:text-foreground"),
							children: w.label
						}, w.id))
					}),
					active ? /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: reset,
						className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground",
						children: [/* @__PURE__ */ jsx(X, { className: "size-3.5" }), " Clear"]
					}) : null,
					/* @__PURE__ */ jsxs("span", {
						className: "ms-auto text-xs text-muted-foreground tabular-nums",
						children: [filtered.length.toLocaleString(locale), " events"]
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "min-h-0 flex-1 overflow-auto",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full border-collapse text-start",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "sticky top-0 z-10 bg-surface-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
						children: /* @__PURE__ */ jsxs("tr", {
							className: "border-b",
							children: [
								/* @__PURE__ */ jsx("th", { className: "w-7" }),
								/* @__PURE__ */ jsx("th", {
									className: "px-2 py-1.5 text-start font-medium",
									children: "Time"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-2 py-1.5 text-start font-medium",
									children: "Actor"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-2 py-1.5 text-start font-medium",
									children: "Action"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-2 py-1.5 text-start font-medium",
									children: "Resource"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "hidden px-2 py-1.5 text-start font-medium md:table-cell",
									children: "IP"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-2 py-1.5 text-end font-medium",
									children: "Changes"
								})
							]
						})
					}), /* @__PURE__ */ jsxs("tbody", { children: [rows.length === 0 ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsxs("td", {
						colSpan: 7,
						className: "py-10 text-center text-muted-foreground",
						children: [
							"No events match these filters.",
							" ",
							active ? /* @__PURE__ */ jsx("button", {
								type: "button",
								className: "font-medium text-foreground underline underline-offset-2",
								onClick: reset,
								children: "Clear filters"
							}) : null
						]
					}) }) : null, rows.map((e) => {
						const changes = diffRecords(e.before, e.after);
						const isOpen = open.has(e.id);
						const actor = userOf(e.actorId);
						const flip = () => setOpen((s) => {
							const n = new Set(s);
							if (n.has(e.id)) n.delete(e.id);
							else n.add(e.id);
							return n;
						});
						return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("tr", {
							className: cn("border-b hover:bg-muted/40", isOpen && "bg-muted/40"),
							children: [
								/* @__PURE__ */ jsx("td", {
									className: "ps-1.5",
									children: /* @__PURE__ */ jsx("button", {
										type: "button",
										"aria-expanded": isOpen,
										"aria-label": isOpen ? "Hide changes" : "Show changes",
										disabled: changes.length === 0,
										onClick: flip,
										className: "grid size-6 place-items-center rounded text-muted-foreground hover:bg-muted disabled:opacity-30",
										children: /* @__PURE__ */ jsx(ChevronRight, { className: cn("size-3.5 transition-transform rtl:-scale-x-100", isOpen && "rotate-90") })
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-2 py-1 whitespace-nowrap text-muted-foreground tabular-nums",
									children: /* @__PURE__ */ jsx(IconName, {
										label: new Date(e.at).toLocaleString(locale, { timeZone }),
										hint: true,
										children: /* @__PURE__ */ jsx("time", {
											dateTime: new Date(e.at).toISOString(),
											children: new Date(e.at).toLocaleString(locale, {
												month: "short",
												day: "numeric",
												hour: "2-digit",
												minute: "2-digit",
												timeZone
											})
										})
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-2 py-1",
									children: /* @__PURE__ */ jsxs("span", {
										className: "flex items-center gap-1.5 whitespace-nowrap",
										children: [/* @__PURE__ */ jsx(ChatAvatar, {
											user: actor,
											size: 18
										}), actor.name]
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-2 py-1",
									children: /* @__PURE__ */ jsx("span", {
										className: cn("rounded px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap", verbTone(e.action)),
										children: e.action
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "max-w-56 px-2 py-1",
									children: /* @__PURE__ */ jsxs(TruncatedText, {
										measure: "rest",
										className: "block",
										children: [
											/* @__PURE__ */ jsx("span", {
												className: "text-muted-foreground",
												children: e.resourceType
											}),
											" ",
											e.resourceLabel ?? e.resourceId
										]
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "hidden px-2 py-1 font-mono text-[11px] text-muted-foreground md:table-cell",
									children: e.ip ?? "—"
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-2 py-1 text-end text-muted-foreground tabular-nums",
									children: changes.length || "—"
								})
							]
						}), isOpen ? /* @__PURE__ */ jsxs("tr", {
							className: "border-b bg-muted/20",
							children: [/* @__PURE__ */ jsx("td", {}), /* @__PURE__ */ jsx("td", {
								colSpan: 6,
								className: "px-2 pt-1 pb-2.5",
								children: /* @__PURE__ */ jsx(FieldChanges, { changes })
							})]
						}) : null] }, e.id);
					})] })]
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2 border-t px-2 py-1.5 text-xs text-muted-foreground",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "tabular-nums",
						children: /* @__PURE__ */ jsxs("bdi", { children: [
							filtered.length === 0 ? "0" : `${(current * pageSize + 1).toLocaleString(locale)}–${Math.min(filtered.length, (current + 1) * pageSize).toLocaleString(locale)}`,
							" of ",
							filtered.length.toLocaleString(locale)
						] })
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-1",
						children: ["Rows", /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
							className: "flex h-6 items-center gap-1 rounded border px-1.5 text-foreground tabular-nums hover:bg-muted",
							"aria-label": "Rows per page",
							children: [pageSize, /* @__PURE__ */ jsx(ChevronDown, { className: "size-3" })]
						}), /* @__PURE__ */ jsx(DropdownMenuContent, {
							className: "min-w-20",
							children: AUDIT_PAGE_SIZES.map((n) => /* @__PURE__ */ jsx(DropdownMenuCheckboxItem, {
								checked: pageSize === n,
								onCheckedChange: () => {
									setPageSize(n);
									setPage(0);
								},
								className: "text-xs tabular-nums",
								children: n
							}, n))
						})] })]
					}),
					/* @__PURE__ */ jsx(Pager, {
						page: current,
						pages,
						onPage: setPage
					})
				]
			})
		]
	});
}
function FacetMenu({ label, selected, options, isOn, onToggle }) {
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
		className: cn("flex h-7 items-center gap-1 rounded-md border border-dashed px-2 text-xs hover:bg-muted", selected > 0 ? "border-solid border-border-strong text-foreground" : "text-muted-foreground"),
		children: [
			/* @__PURE__ */ jsx(Filter, { className: "size-3" }),
			label,
			selected > 0 ? /* @__PURE__ */ jsx("span", {
				className: "rounded bg-foreground px-1 text-[10px] font-semibold text-background tabular-nums",
				children: selected
			}) : null
		]
	}), /* @__PURE__ */ jsx(DropdownMenuContent, {
		className: "min-w-44",
		children: options.map((o) => /* @__PURE__ */ jsx(DropdownMenuCheckboxItem, {
			checked: isOn(o.id),
			onCheckedChange: () => onToggle(o.id),
			closeOnClick: false,
			className: "text-[13px]",
			children: o.label
		}, o.id))
	})] });
}
/**
* First / previous / numbered pages with ellipses / next / last. The `@kitora/ui` pagination parts
* (nav › list › items, shared ellipsis) with ui ghost buttons in the items (pages are state, not
* URLs, so no anchors); `pageNumbers` keeps the zero-based window maths.
*/
function Pager({ page, pages, onPage }) {
	const nums = pageNumbers(page, pages);
	return /* @__PURE__ */ jsx(Pagination, {
		"aria-label": "Pagination",
		className: "ms-auto me-0 w-auto",
		children: /* @__PURE__ */ jsxs(PaginationContent, { children: [
			/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "ghost",
				"aria-label": "First page",
				disabled: page === 0,
				onClick: () => onPage(0),
				className: PAGER_BUTTON,
				children: /* @__PURE__ */ jsx(ChevronsLeft, { className: "size-3.5 rtl:rotate-180" })
			}) }),
			/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "ghost",
				"aria-label": "Previous page",
				disabled: page === 0,
				onClick: () => onPage(page - 1),
				className: PAGER_BUTTON,
				children: /* @__PURE__ */ jsx(ChevronLeft, { className: "size-3.5 rtl:rotate-180" })
			}) }),
			nums.map((n, i) => n === null ? /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationEllipsis, { className: "h-6 w-5 [&_svg]:size-3.5" }) }, `gap-${i}`) : /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "ghost",
				"aria-current": n === page ? "page" : void 0,
				onClick: () => onPage(n),
				className: cn(PAGER_BUTTON, n === page && PAGER_CURRENT),
				children: n + 1
			}) }, n)),
			/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "ghost",
				"aria-label": "Next page",
				disabled: page >= pages - 1,
				onClick: () => onPage(page + 1),
				className: PAGER_BUTTON,
				children: /* @__PURE__ */ jsx(ChevronRight, { className: "size-3.5 rtl:rotate-180" })
			}) }),
			/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "ghost",
				"aria-label": "Last page",
				disabled: page >= pages - 1,
				onClick: () => onPage(pages - 1),
				className: PAGER_BUTTON,
				children: /* @__PURE__ */ jsx(ChevronsRight, { className: "size-3.5 rtl:rotate-180" })
			}) })
		] })
	});
}
/** The audit log's 24px pager chip on a ui ghost button (overrides its default height and padding). */
const PAGER_BUTTON = "h-6 min-w-6 rounded px-1 text-[12px] font-normal tabular-nums text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40";
/** The current page: inverted fill, kept on hover. */
const PAGER_CURRENT = "bg-foreground text-background hover:bg-foreground hover:text-background";
/** Zero-based page numbers to show, `null` for an ellipsis: always first and last, two around the current. */
function pageNumbers(page, pages) {
	const sorted = [...new Set([
		0,
		pages - 1,
		page - 1,
		page,
		page + 1
	].filter((n) => n >= 0 && n < pages))].toSorted((a, b) => a - b);
	const out = [];
	for (const n of sorted) {
		const prev = out.at(-1);
		if (typeof prev === "number" && n - prev > 1) out.push(n - prev === 2 ? prev + 1 : null);
		out.push(n);
	}
	return out;
}
/** A field-level diff: path, before (struck, red) and after (green), per changed field. */
function FieldChanges({ changes, className }) {
	if (changes.length === 0) return /* @__PURE__ */ jsx("p", {
		className: "text-xs text-muted-foreground",
		children: "No field changes recorded."
	});
	return /* @__PURE__ */ jsxs("div", {
		className: cn("overflow-hidden rounded-md border bg-background font-mono text-[12px]", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-[minmax(120px,0.8fr)_1fr_1fr] border-b bg-surface-1 px-2 py-1 font-sans text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
			children: [
				/* @__PURE__ */ jsx("span", { children: "Field" }),
				/* @__PURE__ */ jsx("span", { children: "Before" }),
				/* @__PURE__ */ jsx("span", { children: "After" })
			]
		}), changes.map((c) => /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-[minmax(120px,0.8fr)_1fr_1fr] items-start border-b last:border-b-0",
			children: [
				/* @__PURE__ */ jsxs(TruncatedText, {
					className: "px-2 py-1 text-muted-foreground",
					content: c.path,
					children: [c.path, c.kind !== "changed" ? /* @__PURE__ */ jsx("span", {
						className: "ms-1 font-sans text-[10px] uppercase",
						children: c.kind
					}) : null]
				}),
				/* @__PURE__ */ jsx("span", {
					className: cn("px-2 py-1 break-all", c.kind !== "added" && "bg-rose-500/10 text-rose-800 line-through decoration-rose-500/40 dark:text-rose-300"),
					children: c.kind === "added" ? "" : formatAuditValue(c.before)
				}),
				/* @__PURE__ */ jsx("span", {
					className: cn("px-2 py-1 break-all", c.kind !== "removed" && "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"),
					children: c.kind === "removed" ? "" : formatAuditValue(c.after)
				})
			]
		}, c.path))]
	});
}
//#endregion
export { AUDIT_PAGE_SIZES, AUDIT_WINDOWS, AuditLogViewer, FieldChanges, Pager, pageNumbers };
