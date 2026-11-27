"use client";
import { createGroupNamesStore } from "./group-names.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
//#region src/context.tsx
/**
* <TabsterProvider> — context that owns the shared wiring between
* <Tabster>, <TabsterOutliner>, <TabsterArrangeOverlay>, and the bound
* group-label chip. Avoids threading `api` / `namesStore` / `hostRef`
* through every consumer's props.
*
* Three pieces:
*
*   <TabsterProvider>      — context root, owns api + namesStore
*     <TabsterDockHost>    — positioned wrapper, registers hostRef
*       <Tabster />        — auto-publishes its api on ready
*       <TabsterArrangeOverlay active={…} />  — reads hostRef + api
*     </TabsterDockHost>
*     <TabsterOutliner mode={…} />            — reads api
*   </TabsterProvider>
*
* Every consumer still accepts explicit props as overrides — so
* standalone callers (no provider) keep working.
*/
const TabsterContext = /* @__PURE__ */ React.createContext(null);
/** Context root that shares one Tabster api, group-names store and dock-host ref with `<Tabster>`, `<TabsterOutliner>` and `<TabsterArrangeOverlay>` below it. */
function TabsterProvider({ children, namesStore: external, namesStoreOptions }) {
	const [created] = React.useState(() => createGroupNamesStore(namesStoreOptions));
	const namesStore = external ?? created;
	const hostRef = React.useRef(null);
	const [api, setApiState] = React.useState(null);
	const [version, setVersion] = React.useState(0);
	const setApi = React.useCallback((next) => {
		setApiState(next);
		setVersion((v) => v + 1);
	}, []);
	const value = React.useMemo(() => ({
		api,
		setApi,
		namesStore,
		hostRef,
		version
	}), [
		api,
		setApi,
		namesStore,
		version
	]);
	return /* @__PURE__ */ jsx(TabsterContext.Provider, {
		value,
		children
	});
}
/** Read the live context. Throws if used outside a provider. */
function useTabsterContext() {
	const ctx = React.useContext(TabsterContext);
	if (!ctx) throw new Error("[Tabster] useTabsterContext must be used inside <TabsterProvider>.");
	return ctx;
}
/** Same as `useTabsterContext` but returns null instead of throwing. */
function useOptionalTabsterContext() {
	return React.useContext(TabsterContext);
}
/**
* Positioned wrapper that registers itself as the provider's `hostRef`.
* `<TabsterArrangeOverlay>` positions its tiles relative to this element.
* Defaults to `relative min-w-0 flex-1` so callers can drop it inside
* any flex row without further classes.
*/
function TabsterDockHost({ children, className }) {
	const ctx = useTabsterContext();
	return /* @__PURE__ */ jsx("div", {
		ref: ctx.hostRef,
		className: cn("relative min-w-0 flex-1", className),
		children
	});
}
//#endregion
export { TabsterDockHost, TabsterProvider, useOptionalTabsterContext, useTabsterContext };
