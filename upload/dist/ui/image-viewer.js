"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Maximize, RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/image-viewer.tsx
const MIN_SCALE = .1;
const MAX_SCALE = 8;
const STEP = 1.25;
const WHEEL_SPEED = .0015;
/** Zoomable, pannable, rotatable image. */
function ImageViewer({ src, alt, className, hideToolbar }) {
	const box = useRef(null);
	const [loaded, setLoaded] = useState();
	const natural = loaded?.src === src ? loaded : void 0;
	const [fit, setFit] = useState(1);
	const [view, setView] = useState({
		scale: 1,
		x: 0,
		y: 0,
		rotation: 0
	});
	const drag = useRef(void 0);
	const computeFit = useCallback((rotation) => {
		const el = box.current;
		if (!el || !natural) return 1;
		const quarter = Math.abs(Math.round(rotation / 90)) % 2 === 1;
		const w = quarter ? natural.height : natural.width;
		const h = quarter ? natural.width : natural.height;
		return Math.min(1, el.clientWidth / w, el.clientHeight / h);
	}, [natural]);
	const toFit = useCallback(() => {
		setView((v) => {
			const f = computeFit(v.rotation);
			setFit(f);
			return {
				...v,
				scale: f,
				x: 0,
				y: 0
			};
		});
	}, [computeFit]);
	useEffect(() => {
		toFit();
		const el = box.current;
		if (!el) return;
		const ro = new ResizeObserver(() => toFit());
		ro.observe(el);
		return () => ro.disconnect();
	}, [toFit]);
	const zoomAt = useCallback((next, fx = 0, fy = 0) => {
		setView((v) => {
			const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next));
			const k = scale / v.scale;
			return {
				...v,
				scale,
				x: fx - (fx - v.x) * k,
				y: fy - (fy - v.y) * k
			};
		});
	}, []);
	useEffect(() => {
		const el = box.current;
		if (!el) return;
		const onWheel = (event) => {
			event.preventDefault();
			const rect = el.getBoundingClientRect();
			const fx = event.clientX - rect.left - rect.width / 2;
			const fy = event.clientY - rect.top - rect.height / 2;
			setView((v) => {
				const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, v.scale * Math.exp(-event.deltaY * WHEEL_SPEED)));
				const k = scale / v.scale;
				return {
					...v,
					scale,
					x: fx - (fx - v.x) * k,
					y: fy - (fy - v.y) * k
				};
			});
		};
		el.addEventListener("wheel", onWheel, { passive: false });
		return () => el.removeEventListener("wheel", onWheel);
	}, []);
	const onKeyDown = (event) => {
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		const pan = (dx, dy) => setView((v) => ({
			...v,
			x: v.x + dx,
			y: v.y + dy
		}));
		switch (event.key) {
			case "+":
			case "=":
				zoomAt(view.scale * STEP);
				break;
			case "-":
			case "_":
				zoomAt(view.scale / STEP);
				break;
			case "0":
				toFit();
				break;
			case "1":
				zoomAt(1);
				break;
			case "r":
				setView((v) => ({
					...v,
					rotation: v.rotation + 90
				}));
				break;
			case "ArrowLeft":
				pan(40, 0);
				break;
			case "ArrowRight":
				pan(-40, 0);
				break;
			case "ArrowUp":
				pan(0, 40);
				break;
			case "ArrowDown":
				pan(0, -40);
				break;
			default: return;
		}
		event.preventDefault();
	};
	const onPointerDown = (event) => {
		if (event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		drag.current = {
			x: event.clientX,
			y: event.clientY,
			vx: view.x,
			vy: view.y
		};
	};
	const onPointerMove = (event) => {
		const d = drag.current;
		if (!d) return;
		setView((v) => ({
			...v,
			x: d.vx + event.clientX - d.x,
			y: d.vy + event.clientY - d.y
		}));
	};
	const endDrag = () => {
		drag.current = void 0;
	};
	const rotate = () => {
		setView((v) => {
			const rotation = v.rotation + 90;
			const f = computeFit(rotation);
			setFit(f);
			return {
				rotation,
				scale: f,
				x: 0,
				y: 0
			};
		});
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("relative flex min-h-0 flex-col overflow-hidden rounded-lg bg-[repeating-conic-gradient(var(--muted)_0_25%,transparent_0_50%)] bg-[length:16px_16px]", className),
		children: [/* @__PURE__ */ jsx("div", {
			ref: box,
			role: "img",
			"aria-label": alt,
			tabIndex: 0,
			onKeyDown,
			onPointerDown,
			onPointerMove,
			onPointerUp: endDrag,
			onPointerCancel: endDrag,
			onDoubleClick: (e) => {
				const rect = e.currentTarget.getBoundingClientRect();
				if (view.scale > fit * 1.01) toFit();
				else zoomAt(Math.max(1, fit * 2), e.clientX - rect.left - rect.width / 2, e.clientY - rect.top - rect.height / 2);
			},
			className: "relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:ring-inset active:cursor-grabbing",
			children: /* @__PURE__ */ jsx("img", {
				src,
				alt: "",
				draggable: false,
				onLoad: (e) => setLoaded({
					src,
					width: e.currentTarget.naturalWidth,
					height: e.currentTarget.naturalHeight
				}),
				className: "pointer-events-none absolute top-1/2 left-1/2 max-w-none",
				style: natural ? {
					width: natural.width,
					height: natural.height,
					transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px) rotate(${view.rotation}deg) scale(${view.scale})`,
					transition: drag.current ? void 0 : "transform 120ms ease-out"
				} : { opacity: 0 }
			})
		}), hideToolbar ? null : /* @__PURE__ */ jsxs("div", {
			className: "absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border bg-popover/95 p-0.5 text-[12px] shadow-sm backdrop-blur",
			children: [
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "icon-xs",
					variant: "ghost",
					"aria-label": "Zoom out",
					onClick: () => zoomAt(view.scale / STEP),
					children: /* @__PURE__ */ jsx(ZoomOut, {})
				}),
				/* @__PURE__ */ jsx(IconName, {
					label: "Actual size (1)",
					hint: true,
					children: /* @__PURE__ */ jsxs(Button, {
						type: "button",
						size: "xs",
						variant: "ghost",
						onClick: () => zoomAt(1),
						"aria-label": `${Math.round(view.scale * 100)}%, actual size`,
						"aria-keyshortcuts": "1",
						className: "w-12 px-0 font-normal tabular-nums",
						children: [Math.round(view.scale * 100), "%"]
					})
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "icon-xs",
					variant: "ghost",
					"aria-label": "Zoom in",
					onClick: () => zoomAt(view.scale * STEP),
					children: /* @__PURE__ */ jsx(ZoomIn, {})
				}),
				/* @__PURE__ */ jsx(IconName, {
					label: "Fit (0)",
					children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "icon-xs",
						variant: "ghost",
						"aria-label": "Fit (0)",
						onClick: toFit,
						children: /* @__PURE__ */ jsx(Maximize, {})
					})
				}),
				/* @__PURE__ */ jsx(IconName, {
					label: "Rotate (R)",
					children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "icon-xs",
						variant: "ghost",
						"aria-label": "Rotate (R)",
						onClick: rotate,
						children: /* @__PURE__ */ jsx(RotateCw, {})
					})
				}),
				natural ? /* @__PURE__ */ jsxs("span", {
					className: "px-1.5 text-muted-foreground tabular-nums",
					children: [
						natural.width,
						"×",
						natural.height
					]
				}) : null
			]
		})]
	});
}
//#endregion
export { ImageViewer };
