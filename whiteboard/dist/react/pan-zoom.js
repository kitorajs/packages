"use client";
import { DEFAULT_CAMERA, DEFAULT_ZOOM_LIMITS, ZOOM_STEP, centerOn, fitBounds, panBy, zoomAt } from "../core/camera.js";
import { localPoint, readWheel } from "../dom/pointer.js";
import { useCallback, useEffect, useRef, useState } from "react";
//#region src/react/pan-zoom.tsx
/** Elements marked with this attribute (or form controls) never start a pan. */
const NO_PAN_ATTR = "data-no-pan";
/** Pan and zoom for HTML content: drag the surface background to pan, the wheel or a trackpad pinch to zoom, on the same camera maths as the whiteboard. */
function usePanZoom(options = {}) {
	const limits = options.zoomLimits ?? DEFAULT_ZOOM_LIMITS;
	const limitsRef = useRef(limits);
	limitsRef.current = limits;
	const [own, setOwn] = useState(options.defaultCamera ?? DEFAULT_CAMERA);
	const camera = options.camera ?? own;
	const cameraRef = useRef(camera);
	cameraRef.current = camera;
	const onChange = useRef(options.onCameraChange);
	onChange.current = options.onCameraChange;
	const setCamera = useCallback((c) => {
		setOwn(c);
		onChange.current?.(c);
	}, []);
	const [el, setEl] = useState(null);
	const [viewport, setViewport] = useState({
		w: 0,
		h: 0
	});
	const drag = useRef(null);
	useEffect(() => {
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => {
			if (!entry) return;
			const { width: w, height: h } = entry.contentRect;
			setViewport((prev) => prev.w === w && prev.h === h ? prev : {
				w,
				h
			});
		});
		ro.observe(el);
		const onWheel = (e) => {
			e.preventDefault();
			const w = readWheel(e);
			const c = cameraRef.current;
			setCamera(w.kind === "zoom" ? zoomAt(c, localPoint(e, el), c.zoom * w.factor, limitsRef.current) : panBy(c, w.dx, w.dy));
		};
		el.addEventListener("wheel", onWheel, { passive: false });
		return () => {
			ro.disconnect();
			el.removeEventListener("wheel", onWheel);
		};
	}, [el, setCamera]);
	const center = () => ({
		x: viewport.w / 2,
		y: viewport.h / 2
	});
	return {
		camera,
		setCamera,
		ref: setEl,
		viewport,
		surfaceProps: {
			onPointerDown(e) {
				if (e.button !== 0 && e.button !== 1) return;
				if (e.target instanceof Element && e.target.closest(`[data-no-pan], input, textarea, button, a`)) return;
				e.currentTarget.setPointerCapture(e.pointerId);
				drag.current = {
					id: e.pointerId,
					start: {
						x: e.clientX,
						y: e.clientY
					},
					camera: cameraRef.current
				};
			},
			onPointerMove(e) {
				const d = drag.current;
				if (!d || d.id !== e.pointerId) return;
				setCamera({
					...d.camera,
					x: d.camera.x + e.clientX - d.start.x,
					y: d.camera.y + e.clientY - d.start.y
				});
			},
			onPointerUp(e) {
				if (drag.current?.id === e.pointerId) drag.current = null;
			},
			style: {
				touchAction: "none",
				overflow: "hidden",
				position: "relative"
			}
		},
		worldStyle: {
			position: "absolute",
			left: 0,
			top: 0,
			transformOrigin: "0 0",
			transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`
		},
		fit: (bounds, padding = 32) => setCamera(fitBounds(bounds, viewport, padding, limits)),
		centerOn: (p) => setCamera(centerOn(cameraRef.current, p, viewport)),
		zoomIn: () => setCamera(zoomAt(cameraRef.current, center(), cameraRef.current.zoom * ZOOM_STEP, limits)),
		zoomOut: () => setCamera(zoomAt(cameraRef.current, center(), cameraRef.current.zoom / ZOOM_STEP, limits))
	};
}
//#endregion
export { NO_PAN_ATTR, usePanZoom };
