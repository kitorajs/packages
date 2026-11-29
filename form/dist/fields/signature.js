"use client";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, describedBy } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { isSignatureStrokes } from "./signature-model.js";
import { useEffect, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Eraser } from "lucide-react";
import { buttonVariants } from "@kitora/ui/button";
//#region src/fields/signature.tsx
/** A point of a pointer event in pad coordinates (the canvas may be drawn smaller than the pad on a phone). */
function padPoint(e) {
	const r = e.currentTarget.getBoundingClientRect();
	const sx = r.width ? 420 / r.width : 1;
	const sy = r.height ? 120 / r.height : 1;
	return {
		x: Math.round((e.clientX - r.left) * sx),
		y: Math.round((e.clientY - r.top) * sy)
	};
}
/** The 2D context with the pen style (ink = the canvas's CSS `color`, so it follows light / dark). */
function pen(canvas) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	ctx.lineWidth = 2;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.strokeStyle = getComputedStyle(canvas).color;
	return ctx;
}
/** Paint strokes onto a cleared pad. */
function paint(canvas, strokes) {
	const ctx = pen(canvas);
	if (!ctx) return;
	ctx.clearRect(0, 0, 420, 120);
	for (const s of strokes) {
		const [first, ...rest] = s.points;
		if (!first) continue;
		ctx.beginPath();
		ctx.moveTo(first.x, first.y);
		for (const p of rest) ctx.lineTo(p.x, p.y);
		if (rest.length === 0) ctx.lineTo(first.x, first.y);
		ctx.stroke();
	}
}
/** A canvas signature pad storing a PNG data URL (`format="png"`) or vector strokes (`format="strokes"`). */
function SignatureField({ name, format = "png", ...rest }) {
	const msg = useMessages();
	const label = rest.label ?? msg.t("signature.label");
	const f = useField(name, fieldOptions({
		...rest,
		label
	}, "signature", { props: { format } }));
	const canvasRef = useRef(null);
	/** Strokes drawn in this session (also the source of the PNG); the stored value is derived from them. */
	const strokes = useRef(isSignatureStrokes(f.value) ? f.value : []);
	const drawing = useRef(false);
	/** The value this pad last wrote — an incoming value that differs came from outside (reset, load). */
	const emitted = useRef(f.value);
	const off = rest.disabled || f.disabled;
	const signed = format === "strokes" ? isSignatureStrokes(f.value) && f.value.length > 0 : typeof f.value === "string" && f.value !== "";
	const attach = (canvas) => {
		canvasRef.current = canvas;
		if (!canvas || canvas.width === 420 * (window.devicePixelRatio || 1)) return;
		const ratio = window.devicePixelRatio || 1;
		canvas.width = 420 * ratio;
		canvas.height = 120 * ratio;
		canvas.getContext("2d")?.scale(ratio, ratio);
		paint(canvas, strokes.current);
	};
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas || f.value === emitted.current) return;
		emitted.current = f.value;
		strokes.current = isSignatureStrokes(f.value) ? f.value : [];
		paint(canvas, strokes.current);
		if (typeof f.value === "string" && f.value !== "") {
			const img = new Image();
			img.addEventListener("load", () => canvas.getContext("2d")?.drawImage(img, 0, 0, 420, 120), { once: true });
			img.src = f.value;
		}
	}, [f.value]);
	const emit = (canvas) => {
		const next = format === "strokes" ? strokes.current.map((s) => ({ points: [...s.points] })) : strokes.current.length ? canvas.toDataURL("image/png") : "";
		emitted.current = next;
		f.setValue(next);
	};
	const down = (e) => {
		if (off) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		drawing.current = true;
		strokes.current = [...strokes.current, { points: [padPoint(e)] }];
		paint(e.currentTarget, strokes.current);
	};
	const move = (e) => {
		if (!drawing.current) return;
		strokes.current[strokes.current.length - 1].points.push(padPoint(e));
		paint(e.currentTarget, strokes.current);
	};
	const up = (e) => {
		if (!drawing.current) return;
		drawing.current = false;
		emit(e.currentTarget);
		f.onBlur();
	};
	const clear = () => {
		strokes.current = [];
		const canvas = canvasRef.current;
		if (canvas) paint(canvas, []);
		const empty = format === "strokes" ? [] : "";
		emitted.current = empty;
		f.setValue(empty);
	};
	const shown = typeof f.value === "string" && f.value !== "" ? /* @__PURE__ */ jsx("img", {
		src: f.value,
		alt: msg.t("signature.signedLabel", { label: typeof label === "string" ? label : msg.t("signature.label") }),
		className: "h-14 rounded border bg-background"
	}) : signed ? msg.t("signature.signed") : null;
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: shown }),
		submitAs: {
			name: f.name,
			value: f.value ?? ""
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-end gap-2",
			children: [/* @__PURE__ */ jsx("canvas", {
				id: f.id,
				ref: attach,
				role: "img",
				"aria-label": msg.t(signed ? "signature.signedLabel" : "signature.emptyLabel", { label: typeof label === "string" ? label : msg.t("signature.label") }),
				"aria-describedby": describedBy(f.id, f.error, rest.description),
				style: {
					aspectRatio: `420 / 120`,
					touchAction: "none"
				},
				className: `w-full max-w-[420px] cursor-crosshair rounded-md border border-dashed bg-background text-foreground ${f.error ? "border-destructive" : "border-input"} ${off ? "cursor-not-allowed opacity-50" : ""}`,
				onPointerDown: down,
				onPointerMove: move,
				onPointerUp: up,
				onPointerCancel: up
			}), /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: clear,
				disabled: off || !signed,
				className: buttonVariants({
					variant: "outline",
					size: "xs"
				}),
				children: [/* @__PURE__ */ jsx(Eraser, { className: "size-3" }), msg.t("action.clear")]
			})]
		})
	});
}
//#endregion
export { SignatureField };
