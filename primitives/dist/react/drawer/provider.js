"use client";
import { createDrawerProviderStore } from "../../core/drawer-provider.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/drawer/provider.tsx
const DrawerProviderContext = /* @__PURE__ */ React.createContext(null);
/** The nearest provider's store, or `null` outside one (the parts then render inactive and nothing registers). */
function useDrawerProviderStore() {
	return React.useContext(DrawerProviderContext);
}
const noSubscribe = () => () => {};
const inactive = () => false;
/** Whether any drawer under `store` is open; `false` without one. */
function useDrawerProviderActive(store) {
	return React.useSyncExternalStore(store ? store.subscribe : noSubscribe, store ? store.active : inactive, inactive);
}
/** Provides a shared context for coordinating global drawer UI: indent and background effects while any drawer is open. Renders no element. */
function DrawerProvider(props) {
	const { store: storeProp, children } = props;
	const [own] = React.useState(createDrawerProviderStore);
	return /* @__PURE__ */ jsx(DrawerProviderContext, {
		value: storeProp ?? own,
		children
	});
}
if (process.env.NODE_ENV !== "production") DrawerProvider.displayName = "DrawerProvider";
//#endregion
export { DrawerProvider, DrawerProviderContext, useDrawerProviderActive, useDrawerProviderStore };
