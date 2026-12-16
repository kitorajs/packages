"use client";
import { DEFAULT_FORMATTERS } from "../core/format.js";
import { useUploadFormatters } from "../react/format-context.js";
import { FileThumb } from "./file-icon.js";
import { CARD_SURFACE } from "./surfaces.js";
import { createContext, useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AlertCircle, Check, CircleSlash, Clock, Loader2, RotateCw, Trash2, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/upload-queue.tsx
/**
* Thin progress bar; `tone` colours it by status. It draws on the design language's `progress` slot, as ui's `Progress`
* does: the track's height, corner and colour, and the `primary` fill's colour and sheen read `--dk-progress-*` with
* Kitora's values (4px, fully rounded, muted, primary) as fallbacks; the `success`, `error` and `muted` fills keep their
* colours.
*/
function ProgressBar({ value, tone = "primary", className, label }) {
	const pct = Math.max(0, Math.min(100, value));
	return /* @__PURE__ */ jsx("div", {
		role: "progressbar",
		"aria-label": label,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-valuenow": Math.round(pct),
		className: cn("h-[var(--dk-progress-h,calc(var(--spacing)*1))] w-full overflow-hidden rounded-[var(--dk-progress-radius,calc(infinity*1px))] bg-[color:var(--dk-progress-track,var(--color-muted))]", className),
		children: /* @__PURE__ */ jsx("div", {
			className: cn("h-full rounded-[var(--dk-progress-radius,calc(infinity*1px))] transition-[width] duration-150 ease-out", tone === "success" ? "bg-emerald-500" : tone === "error" ? "bg-destructive" : tone === "muted" ? "bg-muted-foreground/40" : "bg-[color:var(--dk-progress-indicator,var(--color-primary))] bg-[image:var(--dk-progress-sheen,none)]"),
			style: { width: `${pct}%` }
		})
	});
}
const STATUS_LABEL = {
	queued: "Waiting",
	uploading: "Uploading",
	done: "Uploaded",
	error: "Failed",
	canceled: "Canceled"
};
function StatusIcon({ status }) {
	switch (status) {
		case "queued": return /* @__PURE__ */ jsx(Clock, {
			className: "size-3.5 text-muted-foreground",
			"aria-hidden": true
		});
		case "uploading": return /* @__PURE__ */ jsx(Loader2, {
			className: "size-3.5 animate-spin text-primary",
			"aria-hidden": true
		});
		case "done": return /* @__PURE__ */ jsx(Check, {
			className: "size-3.5 text-emerald-600 dark:text-emerald-400",
			"aria-hidden": true
		});
		case "error": return /* @__PURE__ */ jsx(AlertCircle, {
			className: "size-3.5 text-destructive",
			"aria-hidden": true
		});
		case "canceled": return /* @__PURE__ */ jsx(CircleSlash, {
			className: "size-3.5 text-muted-foreground",
			"aria-hidden": true
		});
	}
}
function detail(item, f) {
	switch (item.status) {
		case "uploading": {
			const eta = item.rate > 0 ? ` · ${f.duration((item.size - item.loaded) / item.rate)} left` : "";
			return `${f.bytes(item.loaded)} of ${f.bytes(item.size)}${item.rate > 0 ? ` · ${f.rate(item.rate)}` : ""}${eta}`;
		}
		case "error": return item.error ?? "Upload failed";
		case "queued": return item.loaded > 0 ? `${f.bytes(item.size)} · resumes at ${Math.round(item.loaded / item.size * 100)}%` : f.bytes(item.size);
		default: return f.bytes(item.size);
	}
}
/** One file in the queue. */
function UploadQueueRow({ item, onCancel, onRetry, onRemove, className }) {
	const format = useUploadFormatters();
	const pct = item.size === 0 ? item.status === "done" ? 100 : 0 : item.loaded / item.size * 100;
	const active = item.status === "queued" || item.status === "uploading";
	return /* @__PURE__ */ jsxs("li", {
		"data-status": item.status,
		className: cn("group flex items-center gap-2.5 px-2.5 py-1.5", className),
		"aria-label": `${item.name}, ${STATUS_LABEL[item.status]}`,
		children: [
			/* @__PURE__ */ jsx(FileThumb, {
				file: item.file,
				name: item.name
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-1.5 text-[13px]",
						children: [
							/* @__PURE__ */ jsx(TruncatedText, {
								measure: "rest",
								className: "font-medium",
								children: item.name
							}),
							/* @__PURE__ */ jsx(StatusIcon, { status: item.status }),
							/* @__PURE__ */ jsx("span", {
								className: "ms-auto shrink-0 text-[12px] text-muted-foreground tabular-nums",
								children: item.status === "uploading" ? `${Math.floor(pct)}%` : STATUS_LABEL[item.status]
							})
						]
					}),
					/* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						render: /* @__PURE__ */ jsx("div", {}),
						className: cn("text-[12px] tabular-nums", item.status === "error" ? "text-destructive" : "text-muted-foreground"),
						children: /* @__PURE__ */ jsx("bdi", { children: detail(item, format) })
					}),
					item.status === "uploading" || item.status === "queued" && item.loaded > 0 || item.status === "error" ? /* @__PURE__ */ jsx(ProgressBar, {
						value: pct,
						tone: item.status === "error" ? "error" : item.status === "queued" ? "muted" : "primary",
						className: "mt-1",
						label: `${item.name} progress`
					}) : null
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex shrink-0 items-center gap-0.5",
				children: [
					(item.status === "error" || item.status === "canceled") && onRetry ? /* @__PURE__ */ jsx(IconName, {
						label: "Retry",
						children: /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": `Retry ${item.name}`,
							onClick: () => onRetry(item.id),
							children: /* @__PURE__ */ jsx(RotateCw, {})
						})
					}) : null,
					active && onCancel ? /* @__PURE__ */ jsx(IconName, {
						label: "Cancel",
						children: /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": `Cancel ${item.name}`,
							onClick: () => onCancel(item.id),
							children: /* @__PURE__ */ jsx(X, {})
						})
					}) : null,
					!active && onRemove ? /* @__PURE__ */ jsx(IconName, {
						label: "Remove",
						children: /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": `Remove ${item.name}`,
							className: "opacity-60 group-hover:opacity-100",
							onClick: () => onRemove(item.id),
							children: /* @__PURE__ */ jsx(Trash2, {})
						})
					}) : null
				]
			})
		]
	});
}
/** The header line: "3 of 8 uploaded · 42% · 1.2 MB/s · 0:12 left". */
function queueHeadline(summary, format = DEFAULT_FORMATTERS) {
	const parts = [`${summary.done} of ${summary.total - summary.canceled} uploaded`];
	if (summary.uploading + summary.queued > 0) parts.push(`${summary.percent}%`);
	if (summary.rate > 0) parts.push(format.rate(summary.rate));
	if (summary.eta !== void 0) parts.push(`${format.duration(summary.eta)} left`);
	if (summary.failed > 0) parts.push(`${summary.failed} failed`);
	return parts.join(" · ");
}
const QueueContext = /* @__PURE__ */ createContext(null);
/** The nearest {@link UploadQueueRoot}'s queue; throws outside one. */
function useUploadQueueContext() {
	const value = useContext(QueueContext);
	if (!value) throw new Error("UploadQueueView parts must sit inside <UploadQueueView.Root>");
	return value;
}
/** True while any file is waiting or sending. */
function isRunning(summary) {
	return summary.uploading + summary.queued > 0;
}
/** Shares a queue with the parts inside, as a labelled section. */
function UploadQueueRoot({ queue, title = "Uploads", className, children }) {
	const s = queue.summary;
	return /* @__PURE__ */ jsx(QueueContext.Provider, {
		value: {
			queue,
			title
		},
		children: /* @__PURE__ */ jsx("section", {
			"aria-label": title,
			"data-running": isRunning(s) || void 0,
			"data-failed": s.failed > 0 || void 0,
			className: cn("overflow-hidden text-card-foreground", CARD_SURFACE, className),
			children
		})
	});
}
/** The queue title (the root's `title` unless `children` is given). */
function UploadQueueTitle({ className, children }) {
	const { title } = useUploadQueueContext();
	return /* @__PURE__ */ jsx("h3", {
		className: cn("shrink-0 text-[13px] font-semibold whitespace-nowrap", className),
		children: children ?? title
	});
}
/** The live summary line ({@link queueHeadline}); `format` overrides the text. */
function UploadQueueSummary({ className, format }) {
	const { queue } = useUploadQueueContext();
	const formatters = useUploadFormatters();
	return /* @__PURE__ */ jsx(TruncatedText, {
		className: cn("text-[12px] text-muted-foreground tabular-nums", className),
		"aria-live": "polite",
		children: format ? format(queue.summary) : queueHeadline(queue.summary, formatters)
	});
}
/** Bulk actions, each shown only when it applies: Retry failed, Cancel all, Clear finished. */
function UploadQueueActions({ className }) {
	const { queue } = useUploadQueueContext();
	const { summary } = queue;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("ms-auto flex shrink-0 items-center gap-1", className),
		children: [
			summary.failed > 0 ? /* @__PURE__ */ jsxs(Button, {
				type: "button",
				size: "xs",
				variant: "ghost",
				onClick: queue.retryFailed,
				children: [/* @__PURE__ */ jsx(RotateCw, {}), " Retry failed"]
			}) : null,
			isRunning(summary) ? /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "xs",
				variant: "ghost",
				onClick: queue.cancelAll,
				children: "Cancel all"
			}) : null,
			summary.done + summary.canceled > 0 ? /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "xs",
				variant: "ghost",
				onClick: queue.clearFinished,
				children: "Clear finished"
			}) : null
		]
	});
}
/** The overall bar, while anything is running. */
function UploadQueueProgress({ className }) {
	const { queue } = useUploadQueueContext();
	return isRunning(queue.summary) ? /* @__PURE__ */ jsx(ProgressBar, {
		value: queue.summary.percent,
		className: cn("mt-1.5", className),
		label: "Overall progress"
	}) : null;
}
/** The header bar; default content is Title, Summary and Actions in a row with the overall Progress under it. */
function UploadQueueHeader({ className, children }) {
	return /* @__PURE__ */ jsx("header", {
		className: cn("border-b px-2.5 py-1.5", className),
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [
				/* @__PURE__ */ jsx(UploadQueueTitle, {}),
				/* @__PURE__ */ jsx(UploadQueueSummary, {}),
				/* @__PURE__ */ jsx(UploadQueueActions, {})
			]
		}), /* @__PURE__ */ jsx(UploadQueueProgress, {})] })
	});
}
/** The rows. */
function UploadQueueItems({ maxHeight, className, children }) {
	const { queue } = useUploadQueueContext();
	return /* @__PURE__ */ jsx("ul", {
		className: cn("divide-y overflow-y-auto", className),
		style: maxHeight ? { maxHeight } : void 0,
		children: queue.items.map((item) => children ? children(item, queue) : /* @__PURE__ */ jsx(UploadQueueRow, {
			item,
			onCancel: queue.cancel,
			onRetry: queue.retry,
			onRemove: queue.remove
		}, item.id))
	});
}
/** The ready-made queue: Root, Header and Items in their usual order. */
function UploadQueueList({ queue, title, hideHeader, empty = null, maxHeight, className, classNames = {} }) {
	if (queue.items.length === 0) return empty ? /* @__PURE__ */ jsx("div", {
		className,
		children: empty
	}) : null;
	return /* @__PURE__ */ jsxs(UploadQueueRoot, {
		queue,
		title,
		className: cn(className, classNames.root),
		children: [hideHeader ? null : /* @__PURE__ */ jsx(UploadQueueHeader, { className: classNames.header }), /* @__PURE__ */ jsx(UploadQueueItems, {
			maxHeight,
			className: classNames.items
		})]
	});
}
/** Every queue part under one name: `UploadQueueView.Root`, `UploadQueueView.Header`, … `UploadQueueList` is the preset. */
const UploadQueueView = {
	Root: UploadQueueRoot,
	Header: UploadQueueHeader,
	Title: UploadQueueTitle,
	Summary: UploadQueueSummary,
	Actions: UploadQueueActions,
	Progress: UploadQueueProgress,
	Items: UploadQueueItems,
	Row: UploadQueueRow
};
//#endregion
export { ProgressBar, UploadQueueActions, UploadQueueHeader, UploadQueueItems, UploadQueueList, UploadQueueProgress, UploadQueueRoot, UploadQueueRow, UploadQueueSummary, UploadQueueTitle, UploadQueueView, queueHeadline, useUploadQueueContext };
