"use client";
import { createAnnouncer } from "../dom/announce.js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/announcer.tsx
const LiveAnnouncerContext = /* @__PURE__ */ createContext(null);
/** Keeps the shared live regions mounted and provides one `announce` to everything inside. */
function LiveAnnouncer({ document: doc, onAnnounce, children }) {
	const handle = useRef(null);
	const latest = useRef(onAnnounce);
	latest.current = onAnnounce;
	const [last, setLast] = useState(null);
	useEffect(() => {
		const created = createAnnouncer(doc);
		handle.current = created;
		return () => {
			created.release();
			handle.current = null;
		};
	}, [doc]);
	const announce = useCallback((text, politeness = "polite") => {
		if (text.trim() === "") return;
		handle.current?.announce(text, { politeness });
		setLast(text);
		latest.current?.(text, politeness);
	}, []);
	const value = useMemo(() => ({
		announce,
		last
	}), [announce, last]);
	return /* @__PURE__ */ jsx(LiveAnnouncerContext.Provider, {
		value,
		children
	});
}
/** The nearest `LiveAnnouncer`'s value, or `null` outside one. */
function useLiveAnnouncerContext() {
	return useContext(LiveAnnouncerContext);
}
/** The nearest `LiveAnnouncer`; throws outside one (use `useAnnounce` where a provider is optional). */
function useLiveAnnouncer() {
	const v = useContext(LiveAnnouncerContext);
	if (!v) throw new Error("useLiveAnnouncer must be used inside <LiveAnnouncer>.");
	return v;
}
//#endregion
export { LiveAnnouncer, useLiveAnnouncer, useLiveAnnouncerContext };
