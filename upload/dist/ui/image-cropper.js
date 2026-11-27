"use client";
import { ASPECT_PRESETS, INITIAL_VIEW, clampView, cropArea, fitFrame, viewScale, zoomAt } from "../core/crop.js";
import { renderCrop } from "../dom/canvas.js";
import { useControllableState } from "../react/use-controllable.js";
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { RotateCcw, RotateCw, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { Slider } from "@kitora/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@kitora/ui/toggle-group";
//#region src/ui/image-cropper.tsx
/** The one value of a single-thumb `Slider` change (Base UI reports a number or an array). */
function firstValue(next) {
	return typeof next === "number" ? next : next[0] ?? 0;
}
/** Gap between the stage edge and the frame, in px. */
const FRAME_PADDING = 20;
/** Pan step for arrow keys (Shift = ×5). */
const KEY_PAN = 10;
/** Zoom step for +/- and the buttons. */
const ZOOM_STEP = .2;
/** Wheel delta → zoom factor exponent. */
const WHEEL_SPEED = .0015;
/**
* The element's content-box size, kept current by a ResizeObserver.
* Invariant: `size` keeps its identity until the width or height really changes. A new observer
* always reports once on `observe`, so without that guard every re-attach of the ref would hand
* back a fresh object, recompute `frame` and re-render; with an unstable ref that becomes a render
* loop (one render per frame while idle, and "Maximum update depth exceeded" under load).
* The returned ref is stable; pass it straight to `ref` or call it from a stable merged ref.
*/
function useElementSize() {
	const [size, setSize] = useState({
		width: 0,
		height: 0
	});
	const observer = useRef(null);
	return [useCallback((el) => {
		observer.current?.disconnect();
		observer.current = null;
		if (!el) return;
		observer.current = new ResizeObserver(([entry]) => {
			if (!entry) return;
			const { width, height } = entry.contentRect;
			setSize((prev) => prev.width === width && prev.height === height ? prev : {
				width,
				height
			});
		});
		observer.current.observe(el);
	}, []), size];
}
/** Crops, zooms and rotates an image under a fixed frame. */
function ImageCropper({ src, aspects = ASPECT_PRESETS, aspect, defaultAspect, onAspectChange, shape = "rect", height = 320, hideControls, onChange, ref, className, classNames = {}, label = "Crop image" }) {
	const [stageRef, stage] = useElementSize();
	const stageEl = useRef(null);
	const attachStage = useCallback((el) => {
		stageRef(el);
		stageEl.current = el;
	}, [stageRef]);
	const imgRef = useRef(null);
	const [loaded, setLoaded] = useState();
	const image = loaded?.src === src ? loaded : void 0;
	const [aspectId, setAspectId] = useControllableState({
		value: aspect,
		defaultValue: defaultAspect ?? aspects[0]?.id ?? "original",
		onChange: onAspectChange
	});
	const [quarter, setQuarter] = useState(0);
	const [straighten, setStraighten] = useState(0);
	const [view, setView] = useState(INITIAL_VIEW);
	const [dragging, setDragging] = useState(false);
	const pointers = useRef(/* @__PURE__ */ new Map());
	const gesture = useRef(void 0);
	const rotation = quarter * 90 + straighten;
	const preset = aspects.find((a) => a.id === aspectId) ?? aspects[0];
	const ratio = shape === "round" ? 1 : preset?.ratio ?? (image ? quarter % 2 === 0 ? image.width / image.height : image.height / image.width : 1);
	const frame = useMemo(() => stage.width > 0 ? fitFrame(stage, ratio, FRAME_PADDING) : void 0, [stage, ratio]);
	useEffect(() => {
		if (!image || !frame) return;
		setView((v) => clampView(image, frame, {
			...v,
			rotation
		}));
	}, [
		image,
		frame,
		rotation
	]);
	useEffect(() => {
		if (image && frame) onChange?.(cropArea(image, frame, view), view);
	}, [
		image,
		frame,
		view,
		onChange
	]);
	const update = useCallback((fn) => {
		if (!image || !frame) return;
		setView((v) => clampView(image, frame, fn(v)));
	}, [image, frame]);
	const zoomTo = useCallback((zoom, focus = {
		x: 0,
		y: 0
	}) => {
		if (!image || !frame) return;
		setView((v) => zoomAt(image, frame, v, zoom, focus));
	}, [image, frame]);
	useEffect(() => {
		const el = stageEl.current;
		if (!el) return;
		const onWheel = (event) => {
			event.preventDefault();
			const rect = el.getBoundingClientRect();
			const focus = {
				x: event.clientX - rect.left - rect.width / 2,
				y: event.clientY - rect.top - rect.height / 2
			};
			setView((v) => image && frame ? zoomAt(image, frame, v, v.zoom * Math.exp(-event.deltaY * WHEEL_SPEED), focus) : v);
		};
		el.addEventListener("wheel", onWheel, { passive: false });
		return () => el.removeEventListener("wheel", onWheel);
	}, [image, frame]);
	const distance = () => {
		const [a, b] = [...pointers.current.values()];
		return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
	};
	const onPointerDown = (event) => {
		if (event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		pointers.current.set(event.pointerId, {
			x: event.clientX,
			y: event.clientY
		});
		gesture.current = {
			start: {
				x: event.clientX,
				y: event.clientY
			},
			offset: view.offset,
			distance: distance(),
			zoom: view.zoom
		};
		setDragging(true);
	};
	const onPointerMove = (event) => {
		const g = gesture.current;
		if (!g || !pointers.current.has(event.pointerId)) return;
		pointers.current.set(event.pointerId, {
			x: event.clientX,
			y: event.clientY
		});
		if (pointers.current.size >= 2 && g.distance > 0) {
			zoomTo(g.zoom * (distance() / g.distance));
			return;
		}
		update((v) => ({
			...v,
			offset: {
				x: g.offset.x + event.clientX - g.start.x,
				y: g.offset.y + event.clientY - g.start.y
			}
		}));
	};
	const onPointerUp = (event) => {
		pointers.current.delete(event.pointerId);
		if (pointers.current.size === 0) {
			gesture.current = void 0;
			setDragging(false);
		} else {
			const [rest] = [...pointers.current.values()];
			if (rest) gesture.current = {
				start: rest,
				offset: view.offset,
				distance: 0,
				zoom: view.zoom
			};
		}
	};
	const reset = useCallback(() => {
		setQuarter(0);
		setStraighten(0);
		setView(INITIAL_VIEW);
	}, []);
	const onKeyDown = (event) => {
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		const step = event.shiftKey ? 50 : KEY_PAN;
		const pan = (dx, dy) => update((v) => ({
			...v,
			offset: {
				x: v.offset.x + dx,
				y: v.offset.y + dy
			}
		}));
		switch (event.key) {
			case "ArrowLeft":
				pan(-step, 0);
				break;
			case "ArrowRight":
				pan(step, 0);
				break;
			case "ArrowUp":
				pan(0, -step);
				break;
			case "ArrowDown":
				pan(0, step);
				break;
			case "+":
			case "=":
				zoomTo(view.zoom + ZOOM_STEP);
				break;
			case "-":
			case "_":
				zoomTo(view.zoom - ZOOM_STEP);
				break;
			case "r":
				setQuarter((q) => q + 1);
				break;
			case "R":
				setQuarter((q) => q - 1);
				break;
			case "0":
				reset();
				break;
			default: return;
		}
		event.preventDefault();
	};
	useImperativeHandle(ref, () => ({
		area: () => image && frame ? cropArea(image, frame, view) : void 0,
		reset,
		toBlob: (options = {}) => {
			const img = imgRef.current;
			if (!img || !image || !frame) return Promise.reject(/* @__PURE__ */ new Error("The image has not loaded yet"));
			return renderCrop(img, image, frame, view, options);
		}
	}), [
		image,
		frame,
		view,
		reset
	]);
	const scale = image && frame ? viewScale(image, frame, view) : 0;
	const round = shape === "round";
	return /* @__PURE__ */ jsxs("div", {
		"data-shape": shape,
		"data-dragging": dragging || void 0,
		className: cn("flex flex-col gap-2", className, classNames.root),
		children: [/* @__PURE__ */ jsxs("div", {
			ref: attachStage,
			role: "group",
			tabIndex: 0,
			"aria-label": `${label}. Drag or use arrow keys to move, plus and minus to zoom, R to rotate, 0 to reset.`,
			onKeyDown,
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel: onPointerUp,
			onDoubleClick: () => zoomTo(view.zoom < 2 ? 2 : 1),
			className: cn("relative touch-none overflow-hidden rounded-lg bg-[repeating-conic-gradient(var(--muted)_0_25%,transparent_0_50%)] bg-[length:16px_16px] outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40", dragging ? "cursor-grabbing" : "cursor-grab", classNames.stage),
			style: { height },
			children: [
				/* @__PURE__ */ jsx("img", {
					ref: imgRef,
					src,
					alt: "",
					draggable: false,
					onLoad: (e) => {
						setLoaded({
							src,
							width: e.currentTarget.naturalWidth,
							height: e.currentTarget.naturalHeight
						});
						setQuarter(0);
						setStraighten(0);
						setView(INITIAL_VIEW);
					},
					className: "pointer-events-none absolute top-1/2 left-1/2 max-w-none origin-center",
					style: image ? {
						width: image.width,
						height: image.height,
						transform: `translate(-50%, -50%) translate(${view.offset.x}px, ${view.offset.y}px) rotate(${rotation}deg) scale(${scale})`,
						transition: dragging ? void 0 : "transform 120ms ease-out"
					} : { opacity: 0 }
				}),
				frame ? /* @__PURE__ */ jsx("div", {
					"aria-hidden": true,
					className: cn("pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_0_9999px_rgb(0_0_0/0.55)] ring-1 ring-white/80", round ? "rounded-full" : "rounded-[2px]"),
					style: {
						width: frame.width,
						height: frame.height
					},
					children: /* @__PURE__ */ jsxs("div", {
						className: cn("absolute inset-0 transition-opacity", dragging ? "opacity-100" : "opacity-0", round && "overflow-hidden rounded-full"),
						children: [
							/* @__PURE__ */ jsx("div", { className: "absolute inset-y-0 left-1/3 w-px bg-white/40" }),
							/* @__PURE__ */ jsx("div", { className: "absolute inset-y-0 left-2/3 w-px bg-white/40" }),
							/* @__PURE__ */ jsx("div", { className: "absolute inset-x-0 top-1/3 h-px bg-white/40" }),
							/* @__PURE__ */ jsx("div", { className: "absolute inset-x-0 top-2/3 h-px bg-white/40" })
						]
					})
				}) : null,
				!image ? /* @__PURE__ */ jsx("div", {
					className: "absolute inset-0 grid place-items-center text-[12px] text-muted-foreground",
					children: "Loading image…"
				}) : null
			]
		}), hideControls ? null : /* @__PURE__ */ jsxs("div", {
			className: cn("flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px]", classNames.controls),
			children: [
				aspects.length > 1 && !round ? /* @__PURE__ */ jsx(ToggleGroup, {
					"aria-label": "Aspect ratio",
					size: "sm",
					variant: "outline",
					value: [aspectId],
					onValueChange: (next) => typeof next[0] === "string" ? setAspectId(next[0]) : void 0,
					children: aspects.map((a) => /* @__PURE__ */ jsx(ToggleGroupItem, {
						value: a.id,
						className: "h-7 px-1.5 text-[12px] font-medium tabular-nums",
						children: a.label
					}, a.id))
				}) : null,
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": "Zoom out",
							onClick: () => zoomTo(view.zoom - ZOOM_STEP),
							children: /* @__PURE__ */ jsx(ZoomOut, {})
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "flex w-24 items-center",
							children: [/* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: "Zoom"
							}), /* @__PURE__ */ jsx(Slider, {
								min: 1,
								max: 5,
								step: .01,
								value: [view.zoom],
								onValueChange: (next) => zoomTo(firstValue(next))
							})]
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": "Zoom in",
							onClick: () => zoomTo(view.zoom + ZOOM_STEP),
							children: /* @__PURE__ */ jsx(ZoomIn, {})
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "w-9 text-end text-muted-foreground tabular-nums",
							children: [Math.round(view.zoom * 100), "%"]
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": "Rotate left",
							onClick: () => setQuarter((q) => q - 1),
							children: /* @__PURE__ */ jsx(RotateCcw, {})
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": "Rotate right",
							onClick: () => setQuarter((q) => q + 1),
							children: /* @__PURE__ */ jsx(RotateCw, {})
						}),
						/* @__PURE__ */ jsxs("label", {
							className: "flex w-20 items-center",
							children: [/* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: "Straighten"
							}), /* @__PURE__ */ jsx(Slider, {
								min: -45,
								max: 45,
								step: .5,
								value: [straighten],
								onValueChange: (next) => setStraighten(firstValue(next))
							})]
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "w-9 text-end text-muted-foreground tabular-nums",
							children: [
								straighten > 0 ? "+" : "",
								straighten,
								"°"
							]
						})
					]
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "button",
					size: "xs",
					variant: "ghost",
					className: "ms-auto",
					onClick: reset,
					children: [/* @__PURE__ */ jsx(Undo2, {}), " Reset"]
				})
			]
		})]
	});
}
//#endregion
export { ImageCropper };
