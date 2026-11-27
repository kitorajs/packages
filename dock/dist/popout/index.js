//#region src/popout/index.ts
/** The default popout size, px. */
const DEFAULT_POPOUT_SIZE = {
	width: 640,
	height: 420
};
/** How often the host checks `closed` when `pagehide` never came, ms. */
const POPOUT_CLOSED_POLL_MS = 500;
/**
* DK64: `bounds` moved (and if need be shrunk) to lie inside `area`. Pure, so
* the clamping is tested without a screen.
*/
function clampBounds(bounds, area) {
	const width = Math.max(1, Math.min(bounds.width, area.width));
	const height = Math.max(1, Math.min(bounds.height, area.height));
	const left = Math.min(Math.max(bounds.left, area.left), area.left + area.width - width);
	const top = Math.min(Math.max(bounds.top, area.top), area.top + area.height - height);
	return {
		left: Math.round(left),
		top: Math.round(top),
		width: Math.round(width),
		height: Math.round(height)
	};
}
/** The opener's available screen area. `availLeft` / `availTop` are non-standard but in every engine; 0 when absent. */
function screenArea(view) {
	const s = view.screen;
	const num = (key) => {
		const v = Reflect.get(s, key);
		return typeof v === "number" ? v : 0;
	};
	return {
		left: num("availLeft"),
		top: num("availTop"),
		width: s.availWidth,
		height: s.availHeight
	};
}
/** True for a window object (from any realm). */
function isWindow(v) {
	return typeof v === "object" && v !== null && "document" in v && "close" in v && "addEventListener" in v;
}
/** Root attributes mirrored into the popout so theme and direction match (DK62). */
const MIRRORED_ATTRIBUTES = [
	"class",
	"data-theme",
	"style",
	"dir",
	"lang"
];
/**
* Copies the opener's styles and theme into `target` and keeps them in sync;
* returns the stop function. Exported for hosts that open their own windows.
*/
function mirrorStyles(source, target) {
	const copies = /* @__PURE__ */ new Map();
	const copy = (node) => {
		if (!(node instanceof Element)) return;
		if (!(node.tagName === "STYLE" || node.tagName === "LINK" && (node.getAttribute("rel") ?? "").split(/\s+/).includes("stylesheet")) || copies.has(node)) return;
		const clone = target.importNode(node, true);
		copies.set(node, clone);
		target.head.append(clone);
	};
	const sync = () => {
		for (const name of MIRRORED_ATTRIBUTES) {
			const v = source.documentElement.getAttribute(name);
			if (v === null) target.documentElement.removeAttribute(name);
			else target.documentElement.setAttribute(name, v);
		}
		target.body.className = source.body.className;
	};
	source.head.querySelectorAll("style, link").forEach(copy);
	const sheets = ("adoptedStyleSheets" in source ? source.adoptedStyleSheets : []).map((sheet) => {
		const next = new (target.defaultView ?? window).CSSStyleSheet();
		next.replaceSync(Array.from(sheet.cssRules, (r) => r.cssText).join("\n"));
		return next;
	});
	if (sheets.length > 0) target.adoptedStyleSheets = sheets;
	sync();
	const view = source.defaultView;
	if (!view) return () => void 0;
	const heads = new view.MutationObserver((records) => {
		for (const r of records) {
			r.addedNodes.forEach(copy);
			r.removedNodes.forEach((n) => {
				const clone = copies.get(n);
				if (clone) {
					target.head.removeChild(clone);
					copies.delete(n);
				}
			});
			const owner = r.target.nodeType === 1 ? r.target : r.target.parentNode;
			const clone = owner ? copies.get(owner) : void 0;
			if (owner && clone) clone.textContent = owner.textContent;
		}
	});
	heads.observe(source.head, {
		childList: true,
		subtree: true,
		characterData: true
	});
	const roots = new view.MutationObserver(sync);
	roots.observe(source.documentElement, {
		attributes: true,
		attributeFilter: [...MIRRORED_ATTRIBUTES]
	});
	roots.observe(source.body, {
		attributes: true,
		attributeFilter: ["class"]
	});
	return () => {
		heads.disconnect();
		roots.disconnect();
	};
}
/** Requests a Document Picture-in-Picture window where the browser has the API (DK60); null elsewhere. */
async function requestPictureInPicture(view, size) {
	const pip = Reflect.get(view, "documentPictureInPicture");
	if (typeof pip !== "object" || pip === null) return null;
	const request = Reflect.get(pip, "requestWindow");
	if (typeof request !== "function") return null;
	const result = await Reflect.apply(request, pip, [size]);
	return isWindow(result) ? result : null;
}
/** A `PopoutHost` on the browser's windows (DK59, DK60, DK62–DK64). Pass it to `<Dock popoutHost>`. */
function browserPopoutHost(options = {}) {
	const size = options.defaultSize ?? DEFAULT_POPOUT_SIZE;
	const pollMs = options.closedPollMs ?? 500;
	return { async open(request) {
		const view = request.document.defaultView;
		if (!view) return null;
		const area = screenArea(view);
		const b = clampBounds(request.bounds ?? {
			left: view.screenX + 80,
			top: view.screenY + 80,
			width: size.width,
			height: size.height
		}, area);
		let win = null;
		if (request.kind === "picture-in-picture") try {
			win = await requestPictureInPicture(view, {
				width: b.width,
				height: b.height
			});
		} catch {
			win = null;
		}
		win ??= view.open("", request.id.replace(/[^\w-]/g, "_"), `popup,width=${b.width},height=${b.height},left=${b.left},top=${b.top}`);
		if (!win) return null;
		const doc = win.document;
		doc.title = request.title;
		doc.body.style.margin = "0";
		doc.body.replaceChildren();
		const container = doc.createElement("div");
		container.setAttribute("data-dock-popout-root", "");
		container.style.cssText = "position:fixed;inset:0;display:flex;";
		doc.body.append(container);
		const stopMirror = mirrorStyles(request.document, doc);
		const listeners = [];
		let done = false;
		const opened = win;
		const finish = (report) => {
			if (done) return;
			done = true;
			view.clearInterval(poll);
			stopMirror();
			if (report) for (const l of listeners) l();
		};
		const onHide = () => finish(true);
		opened.addEventListener("pagehide", onHide);
		const poll = view.setInterval(() => {
			if (opened.closed) finish(true);
		}, pollMs);
		return {
			container,
			document: doc,
			close() {
				opened.removeEventListener("pagehide", onHide);
				finish(false);
				opened.close();
			},
			onClose(listener) {
				listeners.push(listener);
			},
			bounds: () => ({
				left: opened.screenX,
				top: opened.screenY,
				width: opened.outerWidth,
				height: opened.outerHeight
			})
		};
	} };
}
//#endregion
export { DEFAULT_POPOUT_SIZE, POPOUT_CLOSED_POLL_MS, browserPopoutHost, clampBounds, mirrorStyles };
