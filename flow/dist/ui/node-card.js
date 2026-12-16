import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/node-card.tsx
/** Card header height and per-row height, in px; `rowPorts` positions ports with the same numbers. */
const CARD_HEADER = 34;
/** Height of one port row in a `NodeCard`, in px. */
const CARD_ROW = 22;
const CARD_PAD_BOTTOM = 6;
/** Run states a `NodeCard` can show as a coloured dot. */
const NODE_STATUSES = [
	"idle",
	"running",
	"ok",
	"warn",
	"error"
];
const STATUS_DOT = {
	idle: "bg-muted-foreground/40",
	running: "bg-sky-500 animate-pulse",
	ok: "bg-emerald-500",
	warn: "bg-amber-500",
	error: "bg-red-500"
};
/**
* Ports for a card with one row per port: inputs on the left, outputs on the right,
* row i at CARD_HEADER + i × CARD_ROW. Returns the ports and the node height to set.
*/
function rowPorts(inputs, outputs) {
	const height = 34 + Math.max(inputs.length, outputs.length, 1) * 22 + CARD_PAD_BOTTOM;
	const place = (spec, i, kind) => ({
		...spec,
		kind,
		side: kind === "in" ? "left" : "right",
		offset: (34 + i * 22 + 11) / height
	});
	return {
		ports: [...inputs.map((p, i) => place(p, i, "in")), ...outputs.map((p, i) => place(p, i, "out"))],
		height
	};
}
/** Every styled piece of a `NodeCard`, for `classNames`. */
const NODE_CARD_PARTS = [
	"header",
	"icon",
	"title",
	"subtitle",
	"status",
	"rows",
	"row"
];
/** A styled node body for `renderNode`: icon, title, subtitle, status and one labelled row per port, lined up with the port dots. */
function NodeCard({ title, subtitle, icon, accent, selected, status, ports, children, className, classNames, trailing, renderRow }) {
	const inputs = ports?.filter((p) => p.kind === "in") ?? [];
	const outputs = ports?.filter((p) => p.kind === "out") ?? [];
	const rows = Math.max(inputs.length, outputs.length);
	return /* @__PURE__ */ jsxs("div", {
		"data-selected": selected || void 0,
		"data-status": status,
		className: cn("flex h-full min-w-40 flex-col overflow-hidden rounded-md border bg-card text-card-foreground shadow-sm transition-[box-shadow,border-color] duration-100", selected ? "border-primary shadow-md ring-2 ring-primary/25" : "hover:border-foreground/20", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: cn("flex items-center gap-2 px-2", classNames?.header),
				style: { height: 34 },
				children: [
					icon && /* @__PURE__ */ jsx("span", {
						className: cn("grid size-6 shrink-0 place-items-center rounded [&_svg]:size-3.5", accent ?? "bg-muted text-muted-foreground", classNames?.icon),
						children: icon
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 flex-1 leading-tight",
						children: [/* @__PURE__ */ jsx(TruncatedText, {
							measure: "rest",
							render: /* @__PURE__ */ jsx("div", {}),
							className: cn("text-[12.5px] font-medium", classNames?.title),
							children: title
						}), subtitle && /* @__PURE__ */ jsx(TruncatedText, {
							measure: "rest",
							render: /* @__PURE__ */ jsx("div", {}),
							className: cn("text-[11px] text-muted-foreground", classNames?.subtitle),
							children: subtitle
						})]
					}),
					trailing ?? (status && /* @__PURE__ */ jsx(IconName, {
						label: status,
						hint: true,
						children: /* @__PURE__ */ jsx("span", {
							className: cn("size-2 shrink-0 rounded-full", STATUS_DOT[status], classNames?.status),
							role: "img",
							"aria-label": `Status: ${status}`
						})
					}))
				]
			}),
			rows > 0 && /* @__PURE__ */ jsx("div", {
				className: cn("border-t pb-1.5", classNames?.rows),
				children: Array.from({ length: rows }, (_, i) => /* @__PURE__ */ jsx("div", {
					className: cn("flex items-center justify-between gap-3 px-2.5 text-[11px] text-muted-foreground", classNames?.row),
					style: { height: 22 },
					children: renderRow ? renderRow({
						index: i,
						...inputs[i] ? { input: inputs[i] } : {},
						...outputs[i] ? { output: outputs[i] } : {}
					}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						children: inputs[i]?.label ?? ""
					}), /* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "text-right",
						children: outputs[i]?.label ?? ""
					})] })
				}, i))
			}),
			children
		]
	});
}
//#endregion
export { CARD_HEADER, CARD_ROW, NODE_CARD_PARTS, NODE_STATUSES, NodeCard, rowPorts };
