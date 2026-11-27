import { jsx, jsxs } from "react/jsx-runtime";
import { AlertTriangle, CheckCircle2, Inbox, Info, Lock, SearchX, ServerCrash, XCircle } from "lucide-react";
import { cn } from "@kitora/ui/utils";
//#region src/ui/states.tsx
/** The placeholder for an area with nothing in it yet (an empty list, no search results, a filtered-out view): icon, title, description and actions, centred. */
function EmptyState({ icon, title, description, actions, size = "md", bordered = false, className, classNames = {} }) {
	const sm = size === "sm";
	return /* @__PURE__ */ jsxs("div", {
		"data-part": "empty-state",
		"data-size": size,
		className: cn("flex flex-col items-center justify-center text-center", sm ? "gap-1.5 px-4 py-6" : "gap-2 px-6 py-12", bordered && "rounded-xl border border-dashed", classNames.root, className),
		children: [
			icon === false ? null : /* @__PURE__ */ jsx("div", {
				"data-part": "icon",
				className: cn("grid place-items-center rounded-xl border bg-muted/50 text-muted-foreground", sm ? "mb-1 size-9 [&_svg]:size-4" : "mb-2 size-12 [&_svg]:size-5", classNames.icon),
				children: icon ?? /* @__PURE__ */ jsx(Inbox, {})
			}),
			/* @__PURE__ */ jsx("h3", {
				"data-part": "title",
				className: cn("font-semibold tracking-tight", sm ? "text-[13px]" : "text-sm", classNames.title),
				children: title
			}),
			description ? /* @__PURE__ */ jsx("p", {
				"data-part": "description",
				className: cn("max-w-sm text-muted-foreground", sm ? "text-[12px]" : "text-[13px]", classNames.description),
				children: description
			}) : null,
			actions ? /* @__PURE__ */ jsx("div", {
				"data-part": "actions",
				className: cn("flex flex-wrap items-center justify-center gap-2", sm ? "mt-1.5" : "mt-3", classNames.actions),
				children: actions
			}) : null
		]
	});
}
/** Every result a page can end in; the HTTP-shaped ones carry their code. */
const RESULT_STATUSES = [
	"success",
	"info",
	"warning",
	"error",
	"404",
	"403",
	"500"
];
/** Default copy and art per status, so `<ResultPage status="404" />` is a whole page. */
const RESULT_DEFAULTS = {
	success: {
		title: "All done",
		description: "Your changes were saved.",
		icon: () => /* @__PURE__ */ jsx(CheckCircle2, {}),
		tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
	},
	info: {
		title: "Heads up",
		description: "There's something you should know.",
		icon: () => /* @__PURE__ */ jsx(Info, {}),
		tone: "bg-sky-500/10 text-sky-700 dark:text-sky-400"
	},
	warning: {
		title: "Check before you continue",
		description: "Something needs your attention.",
		icon: () => /* @__PURE__ */ jsx(AlertTriangle, {}),
		tone: "bg-amber-500/10 text-amber-700 dark:text-amber-400"
	},
	error: {
		title: "Something went wrong",
		description: "We couldn't finish that. Try again in a moment.",
		icon: () => /* @__PURE__ */ jsx(XCircle, {}),
		tone: "bg-red-500/10 text-red-600 dark:text-red-400"
	},
	"404": {
		title: "Page not found",
		description: "The page you're looking for doesn't exist or was moved.",
		icon: () => /* @__PURE__ */ jsx(SearchX, {}),
		tone: "bg-muted text-muted-foreground",
		code: "404"
	},
	"403": {
		title: "You don't have access",
		description: "Ask a workspace admin to give you permission.",
		icon: () => /* @__PURE__ */ jsx(Lock, {}),
		tone: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
		code: "403"
	},
	"500": {
		title: "Server error",
		description: "Our side broke, not yours. We've been told.",
		icon: () => /* @__PURE__ */ jsx(ServerCrash, {}),
		tone: "bg-red-500/10 text-red-600 dark:text-red-400",
		code: "500"
	}
};
/** A whole-page outcome (success, error, 404, 403, 500, info, warning) with default copy per status, so `<ResultPage status="404" />` is a complete page. */
function ResultPage({ status, title, description, actions, children, icon, className, classNames = {} }) {
	const d = RESULT_DEFAULTS[status];
	return /* @__PURE__ */ jsxs("div", {
		role: status === "error" || status === "500" ? "alert" : void 0,
		"data-part": "result",
		"data-status": status,
		className: cn("flex flex-col items-center justify-center px-6 py-12 text-center", classNames.root, className),
		children: [
			d.code ? /* @__PURE__ */ jsx("div", {
				"aria-hidden": true,
				"data-part": "code",
				className: cn("mb-3 bg-gradient-to-b from-foreground/25 to-foreground/5 bg-clip-text font-mono text-6xl font-bold tracking-tighter text-transparent tabular-nums select-none", classNames.code),
				children: d.code
			}) : /* @__PURE__ */ jsx("div", {
				"data-part": "icon",
				className: cn("mb-4 grid size-14 place-items-center rounded-2xl [&_svg]:size-7", d.tone, classNames.icon),
				children: icon ?? d.icon()
			}),
			/* @__PURE__ */ jsx("h2", {
				"data-part": "title",
				className: cn("text-base font-semibold tracking-tight", classNames.title),
				children: title ?? d.title
			}),
			/* @__PURE__ */ jsx("p", {
				"data-part": "description",
				className: cn("mt-1 max-w-sm text-[13px] text-muted-foreground", classNames.description),
				children: description ?? d.description
			}),
			actions ? /* @__PURE__ */ jsx("div", {
				"data-part": "actions",
				className: cn("mt-5 flex flex-wrap items-center justify-center gap-2", classNames.actions),
				children: actions
			}) : null,
			children ? /* @__PURE__ */ jsx("div", {
				"data-part": "extra",
				className: cn("mt-6 w-full max-w-sm", classNames.extra),
				children
			}) : null
		]
	});
}
//#endregion
export { EmptyState, RESULT_DEFAULTS, RESULT_STATUSES, ResultPage };
