//#region src/dom/portal-container.ts
/** Marks an element that hosts the portals of a scope (`PortalHost`): a portal node appended into it takes no layout box of its own. */
const PORTAL_HOST_ATTRIBUTE = "data-kitora-portal-host";
/** The node a portal appends into, or null on the server (no document). */
function resolvePortalContainer(option, doc) {
	const resolved = typeof option === "function" ? option() : option;
	if (resolved) return resolved;
	return (doc ?? (typeof document === "undefined" ? null : document))?.body ?? null;
}
/** The element an option names right now (a function is called), or null for nothing. */
function named(option) {
	return (typeof option === "function" ? option() : option) ?? null;
}
/** True for an element that hosts the portals of a scope. */
function isPortalHost(target) {
	return target.nodeType === 1 && target.hasAttribute("data-kitora-portal-host");
}
/**
* The host of the nearest scope that contains `element`: the host is the last child of the element its `PortalHost` was rendered in, so
* the walk looks at the last child of each ancestor. Null when no scope contains it.
*/
function portalHostOf(element) {
	for (let node = element?.parentElement ?? null; node; node = node.parentElement) {
		const last = node.lastElementChild;
		if (last?.hasAttribute("data-kitora-portal-host")) return last;
	}
	return null;
}
/**
* Where a portal goes. Precedence: the container the portal's own props name, then the scope that contains `near`, then the nearest
* scope's (`PortalContainerProvider`), then `document.body`. A scope whose container does not exist yet holds its portals back: the
* result is null until it does, so a popup that opens in the first render does not mount in the body and then jump into the scope.
*/
function resolvePortalPlacement(options) {
	const explicit = named(options.own);
	if (explicit) return {
		target: explicit,
		from: "own"
	};
	const near = portalHostOf(options.near);
	if (near) return {
		target: near,
		from: "scope"
	};
	if (options.inherited === void 0) {
		const body = resolvePortalContainer(void 0, options.doc);
		return body ? {
			target: body,
			from: "body"
		} : null;
	}
	const scoped = named(options.inherited);
	return scoped ? {
		target: scoped,
		from: "scope"
	} : null;
}
/** {@link resolvePortalPlacement}'s target only. */
function resolvePortalTarget(own, inherited, doc) {
	return resolvePortalPlacement({
		own,
		inherited,
		doc
	})?.target ?? null;
}
//#endregion
export { PORTAL_HOST_ATTRIBUTE, isPortalHost, portalHostOf, resolvePortalContainer, resolvePortalPlacement, resolvePortalTarget };
