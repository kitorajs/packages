"use client";
import { useOverlayRuntime } from "../react/context.js";
import { rethrowAsync } from "../react/errors.js";
import { anyDirty, navigationBlocked } from "./navigation.js";
import { RouteOverlaysContext, useRouteOverlaysValue } from "./context.js";
import "./route-overlay.js";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { useBlocker, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
//#region src/router/route-overlays.tsx
function isActive(entry) {
	return entry !== null && (entry.status === "opening" || entry.status === "open");
}
/** The active stack entry of a route overlay, found by its `route:<key>` name. */
function routeEntryId(stack, name) {
	return stack.entries().find((e) => e.name === name && isActive(e))?.id ?? null;
}
const stackHistories = /* @__PURE__ */ new WeakMap();
function stackHistory(stack) {
	let shared = stackHistories.get(stack);
	if (!shared) {
		shared = {
			navigating: 0,
			keepers: 0,
			sentinels: []
		};
		stackHistories.set(stack, shared);
	}
	return shared;
}
/**
* Renders the route overlays the URL opens and ties the overlay stack to the router: Back and path changes
* close overlays through their guards. Place it once under the router and `OverlayProvider`.
*/
function RouteOverlays({ overlays, closeOnNavigate = true, backSentinel = true, children }) {
	const router = useRouter();
	const navigate = useNavigate();
	const { stack } = useOverlayRuntime();
	const location = useRouterState({ select: (s) => s.location });
	const search = location.search;
	const openedAt = useRef(/* @__PURE__ */ new Map());
	const previous = useRef(null);
	useEffect(() => {
		const index = location.state.__TSR_index;
		const before = previous.current;
		for (const def of overlays) {
			if (!def.isOpenIn(location.search)) {
				openedAt.current.delete(def.key);
				continue;
			}
			if (before !== null && def.isOpenIn(before.search)) continue;
			if (before !== null && index === before.index + 1) openedAt.current.set(def.key, index);
			else openedAt.current.delete(def.key);
		}
		previous.current = {
			search: location.search,
			index
		};
	}, [location, overlays]);
	const shared = stackHistory(stack);
	const hrefOf = useCallback((pathname, next) => `${pathname}${router.options.stringifySearch(next)}`, [router]);
	const value = useMemo(() => ({
		search,
		getSearch: () => router.state.location.search,
		href: (next) => hrefOf(router.state.location.pathname, next),
		go: (next, how) => {
			const href = hrefOf(router.state.location.pathname, next);
			if (how.masked) how.masked(navigate, href, how.replace);
			else navigate({
				href,
				replace: how.replace,
				resetScroll: false
			});
		},
		closeFromUi: (key) => {
			if (shared.navigating > 0) return;
			const loc = router.state.location;
			const def = overlays.find((d) => d.key === key);
			if (!def || !def.isOpenIn(loc.search)) return;
			const at = openedAt.current.get(key);
			if (at !== void 0 && router.history.location.state.__TSR_index === at) router.history.back();
			else navigate({
				href: hrefOf(loc.pathname, def.closed(loc.search)),
				replace: true,
				resetScroll: false
			});
		}
	}), [
		search,
		router,
		navigate,
		overlays,
		hrefOf,
		shared
	]);
	useBlocker({
		shouldBlockFn: async ({ current, next, action }) => {
			const from = current.search;
			const to = next.search;
			const leaving = overlays.filter((d) => d.isOpenIn(from) && !d.isOpenIn(to)).map((d) => routeEntryId(stack, d.name)).filter((id) => id !== null);
			const here = router.history.location.state.__TSR_index;
			const sentinel = action === "BACK" ? shared.sentinels.findLast((s) => s.index === here && isActive(stack.get(s.id)))?.id ?? null : null;
			shared.navigating++;
			try {
				return await navigationBlocked(stack, {
					action,
					pathChanged: current.pathname !== next.pathname,
					leaving,
					sentinel
				}, { closeOnNavigate });
			} finally {
				shared.navigating--;
			}
		},
		enableBeforeUnload: () => anyDirty(stack)
	});
	useEffect(() => {
		if (!backSentinel) return void 0;
		const sync = () => {
			const list = shared.sentinels;
			while (list.length > 0) {
				const last = list[list.length - 1];
				if (!last || isActive(stack.get(last.id))) break;
				list.pop();
				if (shared.navigating === 0 && router.history.location.state.__TSR_index === last.index) router.history.back();
			}
			const front = stack.top((e) => isActive(e));
			if (!front || !front.dismiss.back || front.name?.startsWith("route:") || list.some((s) => s.id === front.id)) return;
			const { href, state } = router.history.location;
			list.push({
				id: front.id,
				index: state.__TSR_index + 1
			});
			router.history.push(href, { ...state });
		};
		if (shared.keepers === 0) {
			const live = shared.sentinels.filter((s) => isActive(stack.get(s.id)));
			shared.sentinels.splice(0, shared.sentinels.length, ...live);
		}
		shared.keepers++;
		const unsubscribe = stack.subscribe(sync);
		return () => {
			unsubscribe();
			shared.keepers--;
		};
	}, [
		backSentinel,
		stack,
		router,
		shared
	]);
	return /* @__PURE__ */ jsxs(RouteOverlaysContext, {
		value,
		children: [children, overlays.map((def) => /* @__PURE__ */ jsx(def.Entry, {}, def.key))]
	});
}
/** Open, update and close one route overlay from anywhere under `RouteOverlays`. */
function useRouteOverlay(def) {
	const ctx = useRouteOverlaysValue();
	const { stack } = useOverlayRuntime();
	return useMemo(() => ({
		params: def.read(ctx.search),
		open: (params) => ctx.go(def.search(params, ctx.getSearch()), {
			replace: def.history === "replace",
			masked: def.mask?.(params) ?? null
		}),
		setParams: (params) => ctx.go(def.search(params, ctx.getSearch()), {
			replace: true,
			masked: def.mask?.(params) ?? null
		}),
		close: () => {
			const id = routeEntryId(stack, def.name);
			if (id) stack.requestClose(id, "programmatic").catch(rethrowAsync);
		},
		href: (params) => ctx.href(def.search(params, ctx.getSearch()))
	}), [
		ctx,
		def,
		stack
	]);
}
/**
* A real link to a route overlay: `href` is the shareable deep link (middle
* click, copy link, new tab work), a plain click opens it in place through
* `useRouteOverlay().open` (push, or the mask for a masked definition).
*/
function RouteOverlayLink({ overlay, params, onClick, children, ...rest }) {
	const ctl = useRouteOverlay(overlay);
	const handle = (event) => {
		onClick?.(event);
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		ctl.open(params);
	};
	return /* @__PURE__ */ jsx("a", {
		...rest,
		href: ctl.href(params),
		onClick: handle,
		"data-route-overlay": overlay.key,
		children
	});
}
//#endregion
export { RouteOverlayLink, RouteOverlays, useRouteOverlay };
