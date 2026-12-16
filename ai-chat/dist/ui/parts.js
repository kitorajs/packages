"use client";
import { formatBytes } from "../core/composer.js";
import { useDisclosure } from "../react/use-disclosure.js";
import { hostOf } from "./markdown.js";
import { TRACE_STATUS, TraceDetail, TraceStatusIcon, TraceStep, formatDuration, toolStepStatus } from "./trace.js";
import { Fragment, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { AlertCircle, ChevronRight, Code2, FileText, Globe, PanelRight, Paperclip, Sparkles, Wrench } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Attachment } from "@kitora/ui/attachment";
import { Button } from "@kitora/ui/button";
//#region src/ui/parts.tsx
/** A disclosure row: a chevron button that folds `children`, labelled for screen readers; open state controlled or not. */
function Fold({ summary, children, className, ...disclosure }) {
	const { open, triggerProps, regionProps } = useDisclosure(disclosure);
	return /* @__PURE__ */ jsxs("div", {
		className,
		"data-state": triggerProps["data-state"],
		children: [/* @__PURE__ */ jsxs("button", {
			type: "button",
			...triggerProps,
			className: "group/fold flex h-6 max-w-full items-center gap-1 rounded-md pe-1.5 text-[12px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
			children: [/* @__PURE__ */ jsx(ChevronRight, { className: cn("size-3.5 shrink-0 transition-transform rtl:-scale-x-100", open && "rotate-90") }), summary]
		}), /* @__PURE__ */ jsx("div", {
			...regionProps,
			children: open ? children : null
		})]
	});
}
/**
* The model's thinking: live text while it streams, "Thought for 4.2s" folded once done. One `TraceStep` drawn on its own,
* so it looks as it always did and reads the same inside a `Trace` (`Message.Parts groupSteps`).
*/
function ReasoningView({ part, className, ...disclosure }) {
	const label = part.done ? part.durationMs !== void 0 ? `Thought for ${formatDuration(part.durationMs)}` : "Thought" : "Thinking…";
	return /* @__PURE__ */ jsx(TraceStep, {
		...disclosure,
		status: part.done ? "done" : "running",
		title: label,
		statusLabel: false,
		icon: /* @__PURE__ */ jsx(Sparkles, { className: cn("size-3.5", !part.done && "animate-pulse text-primary") }),
		className: cn("my-1", className),
		"data-reasoning": "",
		children: /* @__PURE__ */ jsx(TraceDetail, { children: part.text })
	});
}
function json(value) {
	return value === void 0 ? "" : typeof value === "string" ? value : JSON.stringify(value, null, 2);
}
/** One-line argument summary for the card header: `query: "rust async", limit: 5`. */
function summarizeArgs(args) {
	if (args === null || typeof args !== "object" || Array.isArray(args)) return json(args);
	return Object.entries(args).map(([k, v]) => `${k}: ${typeof v === "string" ? `"${v}"` : JSON.stringify(v)}`).join(", ");
}
/** A tool call's input and, once it has one, its result (the folded body of the card and of the step). */
function ToolDetails({ part, renderResult, className }) {
	return /* @__PURE__ */ jsxs("div", {
		className,
		children: [/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("div", {
			className: "mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
			children: "Input"
		}), /* @__PURE__ */ jsx("pre", {
			className: "max-h-48 overflow-auto rounded-md bg-muted/50 p-2 font-mono text-[11px] leading-relaxed",
			children: json(part.args)
		})] }), part.status === "result" && part.result !== void 0 ? /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("div", {
			className: "mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
			children: "Result"
		}), renderResult ? renderResult(part.result) : /* @__PURE__ */ jsx("pre", {
			className: "max-h-48 overflow-auto rounded-md bg-muted/50 p-2 font-mono text-[11px] leading-relaxed",
			children: json(part.result)
		})] }) : null]
	});
}
/** A tool call as a card: name, argument summary, status and time, approve / deny for pending calls, and folded input and result. */
function ToolCallCard({ part, title, renderResult, onApprove, onDeny, className, classNames, ...disclosure }) {
	const step = toolStepStatus(part.status);
	const status = TRACE_STATUS[step];
	const elapsed = part.startedAt !== void 0 && part.endedAt !== void 0 ? formatDuration(part.endedAt - part.startedAt) : null;
	const { open, triggerProps, regionProps } = useDisclosure(disclosure);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("my-1.5 overflow-hidden rounded-lg border bg-card text-[12px]", className),
		"data-tool-status": part.status,
		"data-tool-name": part.name,
		"data-state": triggerProps["data-state"],
		children: [
			/* @__PURE__ */ jsxs("button", {
				type: "button",
				...triggerProps,
				className: cn("flex h-8 w-full items-center gap-2 px-2.5 text-start outline-none hover:bg-muted/50 focus-visible:bg-muted/50", classNames?.header),
				children: [
					/* @__PURE__ */ jsx(Wrench, { className: "size-3.5 shrink-0 text-muted-foreground" }),
					/* @__PURE__ */ jsx("span", {
						className: "shrink-0 font-medium",
						children: title ?? part.name
					}),
					/* @__PURE__ */ jsx("span", {
						className: "min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground",
						children: summarizeArgs(part.args)
					}),
					elapsed ? /* @__PURE__ */ jsx("span", {
						className: "shrink-0 text-[11px] text-muted-foreground tabular-nums",
						children: elapsed
					}) : null,
					/* @__PURE__ */ jsxs("span", {
						className: cn("inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-1.5 text-[11px] font-medium", status.className),
						children: [/* @__PURE__ */ jsx(TraceStatusIcon, {
							status: step,
							className: "size-3"
						}), status.label]
					}),
					/* @__PURE__ */ jsx(ChevronRight, { className: cn("size-3.5 shrink-0 text-muted-foreground transition-transform rtl:-scale-x-100", open && "rotate-90") })
				]
			}),
			part.status === "pending" && (onApprove || onDeny) ? /* @__PURE__ */ jsxs("div", {
				className: cn("flex items-center gap-2 border-t bg-amber-500/5 px-2.5 py-1.5", classNames?.approval),
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "flex-1 text-muted-foreground",
						children: "Allow this tool to run?"
					}),
					onDeny ? /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "outline",
						size: "xs",
						onClick: () => onDeny(part.id),
						children: "Deny"
					}) : null,
					onApprove ? /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "xs",
						onClick: () => onApprove(part.id),
						children: "Allow"
					}) : null
				]
			}) : null,
			part.status === "error" && part.error ? /* @__PURE__ */ jsxs("div", {
				className: cn("flex items-center gap-1.5 border-t bg-red-500/5 px-2.5 py-1.5 text-red-700 dark:text-red-300", classNames?.error),
				children: [/* @__PURE__ */ jsx(AlertCircle, { className: "size-3.5 shrink-0" }), part.error]
			}) : null,
			/* @__PURE__ */ jsx("div", {
				...regionProps,
				className: cn("border-t", classNames?.body),
				children: open ? /* @__PURE__ */ jsx(ToolDetails, {
					part,
					renderResult,
					className: "grid gap-2 p-2.5"
				}) : null
			})
		]
	});
}
/**
* A tool call as one `TraceStep` (for a `Trace`, as `Message.Parts groupSteps` draws them): its title, the argument summary
* as the description, the shared status word and icon, the duration, Allow / Deny on a pending call and the error, with
* the input and result folded under it.
*/
function ToolCallStep({ part, title, renderResult, onApprove, onDeny, open, onOpenChange, className }) {
	const [userOpen, setUserOpen] = useState();
	const status = toolStepStatus(part.status);
	const asking = part.status === "pending" && (onApprove || onDeny);
	return /* @__PURE__ */ jsx(TraceStep, {
		status,
		title: title ?? part.name,
		startedAt: part.startedAt,
		endedAt: part.endedAt,
		icon: /* @__PURE__ */ jsx(Wrench, { className: cn("size-3.5 shrink-0", TRACE_STATUS[status].iconClassName) }),
		open: open ?? userOpen ?? status === "running",
		onOpenChange: (next) => {
			setUserOpen(next);
			onOpenChange?.(next);
		},
		className,
		"data-tool-status": part.status,
		"data-tool-name": part.name,
		description: /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx("span", {
				className: "font-mono",
				children: summarizeArgs(part.args)
			}),
			part.status === "error" && part.error ? /* @__PURE__ */ jsxs("span", {
				className: "mt-0.5 flex items-center gap-1 text-red-700 dark:text-red-300",
				children: [/* @__PURE__ */ jsx(AlertCircle, {
					"aria-hidden": true,
					className: "size-3 shrink-0"
				}), part.error]
			}) : null,
			asking ? /* @__PURE__ */ jsxs("span", {
				className: "mt-1 flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ jsx("span", { children: "Allow this tool to run?" }),
					onDeny ? /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "outline",
						size: "xs",
						onClick: () => onDeny(part.id),
						children: "Deny"
					}) : null,
					onApprove ? /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "xs",
						onClick: () => onApprove(part.id),
						children: "Allow"
					}) : null
				]
			}) : null
		] }),
		children: /* @__PURE__ */ jsx(TraceDetail, {
			className: "whitespace-normal",
			children: /* @__PURE__ */ jsx(ToolDetails, {
				part,
				renderResult,
				className: "grid gap-2"
			})
		})
	});
}
/** One source as a compact card: favicon-like initial, site, title, snippet. */
function SourceCard({ source, index, className }) {
	const site = source.siteName ?? hostOf(source.url);
	return /* @__PURE__ */ jsxs("a", {
		href: source.url,
		target: "_blank",
		rel: "noreferrer",
		"data-source-id": source.id,
		className: cn("group/source flex w-52 shrink-0 flex-col gap-1 rounded-lg border bg-card p-2 text-[12px] no-underline outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring", className),
		children: [/* @__PURE__ */ jsxs("span", {
			className: "flex items-center gap-1.5 text-[11px] text-muted-foreground",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "inline-flex size-4 items-center justify-center rounded bg-muted font-mono text-[10px] font-medium tabular-nums",
					children: index
				}),
				/* @__PURE__ */ jsx(Globe, { className: "size-3" }),
				/* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					children: site
				})
			]
		}), /* @__PURE__ */ jsx("span", {
			className: "line-clamp-2 leading-snug font-medium text-foreground group-hover/source:underline",
			children: source.title
		})]
	});
}
/** The sources a message cites, open by default; `renderSource` swaps the card. */
function SourceList({ sources, renderSource, className, defaultOpen = true, ...disclosure }) {
	if (sources.length === 0) return null;
	return /* @__PURE__ */ jsx(Fold, {
		...disclosure,
		defaultOpen,
		className: cn("my-1.5", className),
		summary: /* @__PURE__ */ jsxs("span", {
			className: "flex items-center gap-1.5",
			children: [/* @__PURE__ */ jsx("span", {
				className: "flex -space-x-1",
				children: sources.slice(0, 3).map((s) => /* @__PURE__ */ jsx("span", {
					className: "inline-flex size-4 items-center justify-center rounded-full border border-background bg-muted text-[9px] font-semibold uppercase",
					children: hostOf(s.url).slice(0, 1)
				}, s.id))
			}), /* @__PURE__ */ jsxs("span", {
				className: "tabular-nums",
				children: [
					sources.length,
					" ",
					sources.length === 1 ? "source" : "sources"
				]
			})]
		}),
		children: /* @__PURE__ */ jsx("div", {
			className: "mt-1 flex gap-2 overflow-x-auto pb-1",
			children: sources.map((s, i) => /* @__PURE__ */ jsx(Fragment, { children: renderSource ? renderSource(s, i + 1) : /* @__PURE__ */ jsx(SourceCard, {
				source: s,
				index: i + 1
			}) }, s.id))
		})
	});
}
/** A file chip: icon or thumbnail, name, size, and an optional remove button (composer). */
function AttachmentChip({ attachment, onRemove, className }) {
	const isImage = attachment.mime.startsWith("image/") && attachment.url;
	return /* @__PURE__ */ jsx(Attachment, {
		variant: "chip",
		name: attachment.name,
		kind: attachment.mime,
		size: formatBytes(attachment.size),
		icon: isImage ? /* @__PURE__ */ jsx("img", {
			src: attachment.url,
			alt: ""
		}) : attachment.mime === "application/pdf" || attachment.mime.startsWith("text/") ? /* @__PURE__ */ jsx(FileText, {}) : /* @__PURE__ */ jsx(Paperclip, {}),
		onRemove,
		className: cn("inline-flex", className),
		"data-attachment-id": attachment.id
	});
}
/** The card a message shows for an artifact; clicking opens it in the side panel. */
function ArtifactCard({ artifact, active, onOpen, className }) {
	const Icon = artifact.kind === "code" ? Code2 : artifact.kind === "html" ? PanelRight : FileText;
	const lines = artifact.content.split("\n").length;
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		onClick: () => onOpen?.(artifact),
		"aria-pressed": active,
		"data-artifact-id": artifact.id,
		"data-active": active ? "" : void 0,
		className: cn("my-1.5 flex w-full max-w-sm items-center gap-2.5 rounded-lg border bg-card p-2 text-start text-[12px] outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring", active && "border-primary/50 bg-primary/5", className),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "inline-flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/50 text-muted-foreground",
				children: /* @__PURE__ */ jsx(Icon, { className: "size-4" })
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					className: "block font-medium",
					children: artifact.title
				}), /* @__PURE__ */ jsxs("span", {
					className: "block text-[11px] text-muted-foreground tabular-nums",
					children: [
						artifact.kind === "code" ? artifact.language ?? "code" : artifact.kind === "html" ? "HTML page" : "Document",
						" · ",
						lines,
						" ",
						lines === 1 ? "line" : "lines"
					]
				})]
			}),
			/* @__PURE__ */ jsx("span", {
				className: "shrink-0 text-[11px] font-medium text-primary",
				children: active ? "Open" : "View"
			})
		]
	});
}
//#endregion
export { ArtifactCard, AttachmentChip, ReasoningView, SourceCard, SourceList, ToolCallCard, ToolCallStep, summarizeArgs };
