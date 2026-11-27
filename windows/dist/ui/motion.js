"use client";
import { WINDOW_ATTR } from "../dom/attrs.js";
import { useWindowsContext } from "../react/context.js";
import { useEffect } from "react";
//#region src/ui/motion.tsx
/** Durations (ms). Short, like the OSes' "scale" effect rather than the genie. */
const MINIMIZE_MS = 260;
/** How long a closed window takes to fade out, in ms. */
const CLOSE_MS = 150;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function reducedMotion(view) {
	return view?.matchMedia?.(REDUCED_MOTION).matches ?? true;
}
/** A fixed-position copy of `el` at its current place. Iframes become blank boxes, so nothing reloads. */
function ghostOf(el) {
	const rect = el.getBoundingClientRect();
	const ghost = el.cloneNode(true);
	if (!(ghost instanceof HTMLElement)) throw new Error("cloneNode returned a non-element");
	for (const frame of ghost.querySelectorAll("iframe")) frame.replaceWith(el.ownerDocument.createElement("div"));
	ghost.removeAttribute(WINDOW_ATTR);
	ghost.removeAttribute("id");
	ghost.setAttribute("aria-hidden", "true");
	ghost.classList.add("dkw-ghost");
	Object.assign(ghost.style, {
		left: `${rect.left}px`,
		top: `${rect.top}px`,
		width: `${rect.width}px`,
		height: `${rect.height}px`,
		transform: "none",
		inset: "auto"
	});
	ghost.style.position = "fixed";
	el.ownerDocument.body.append(ghost);
	return ghost;
}
/** The transform that takes `from` onto `to` (both client rects), scaling from the top-left corner. */
function toward(from, to) {
	return `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${Math.max(.05, to.width / from.width)}, ${Math.max(.05, to.height / from.height)})`;
}
/** Installs the animations for the nearest desktop. Render it once inside `WindowsProvider`. */
function WindowMotion() {
	const { manager, binding, target } = useWindowsContext();
	useEffect(() => {
		const desktop = binding?.element;
		if (!desktop) return;
		const view = desktop.ownerDocument.defaultView;
		const elementOf = (id) => desktop.querySelector(`[${WINDOW_ATTR}="${CSS.escape(id)}"]`);
		return manager.onEvent((event) => {
			if (reducedMotion(view) || typeof Element.prototype.animate !== "function") return;
			if (event.type === "close") {
				const el = elementOf(event.id);
				if (!el || el.style.display === "none") return;
				const ghost = ghostOf(el);
				ghost.animate([{
					opacity: 1,
					transform: "none"
				}, {
					opacity: 0,
					transform: "scale(0.96)"
				}], {
					duration: 150,
					easing: "ease-in"
				}).finished.finally(() => ghost.remove());
				return;
			}
			if (event.type !== "state") return;
			const button = target(event.id);
			const el = elementOf(event.id);
			if (!el || !button) return;
			if (event.to === "minimized") {
				if (el.style.display === "none") return;
				const ghost = ghostOf(el);
				const from = ghost.getBoundingClientRect();
				ghost.animate([{
					transform: "none",
					opacity: 1
				}, {
					transform: toward(from, button.getBoundingClientRect()),
					opacity: .15
				}], {
					duration: 260,
					easing: EASE
				}).finished.finally(() => ghost.remove());
			} else if (event.from === "minimized") queueMicrotask(() => {
				if (el.style.display === "none") return;
				const to = el.getBoundingClientRect();
				el.animate([{
					transformOrigin: "0 0",
					transform: toward(to, button.getBoundingClientRect()),
					opacity: .15
				}, {
					transformOrigin: "0 0",
					transform: "none",
					opacity: 1
				}], {
					duration: 260,
					easing: EASE
				});
			});
		});
	}, [
		manager,
		binding,
		target
	]);
	return null;
}
//#endregion
export { CLOSE_MS, MINIMIZE_MS, WindowMotion };
