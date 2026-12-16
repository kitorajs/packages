"use client";
import { errorMessage } from "../../core/errors.js";
import { relativeTime } from "../../core/format.js";
import { useAccountAdapter, useAuthKit } from "../../react/context.js";
import { useNow } from "../../react/use-cooldown.js";
import { AuthMessage } from "../parts.js";
import { InlineConfirm } from "./confirm.js";
import { useCallback, useEffect, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Laptop, Monitor, Smartphone, Tablet } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { SettingsSection } from "@kitora/shell";
//#region src/ui/settings/sessions.tsx
/** Loads the sessions once and exposes revoke actions; the list updates optimistically after each. */
function useSessionList(adapter) {
	const api = useAccountAdapter(adapter);
	const { messages } = useAuthKit();
	const [sessions, setSessions] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [revoking, setRevoking] = useState(null);
	const reload = useCallback(async () => {
		setLoading(true);
		const result = await api.listSessions();
		setLoading(false);
		if (result.ok) setSessions(result.value);
		else setError(result.error);
	}, [api]);
	useEffect(() => {
		reload();
	}, [reload]);
	const revoke = async (id) => {
		setRevoking(id);
		const result = await api.revokeSession({ id });
		setRevoking(null);
		if (result.ok) setSessions((s) => s.filter((x) => x.id !== id));
		else setError(result.error);
	};
	const revokeOthers = async () => {
		setRevoking("others");
		const result = await api.revokeOtherSessions();
		setRevoking(null);
		if (result.ok) setSessions((s) => s.filter((x) => x.current));
		else setError(result.error);
	};
	return {
		sessions,
		loading,
		error: error ? errorMessage(error, messages) : null,
		revoking,
		revoke,
		revokeOthers,
		reload
	};
}
const DEVICE_ICON = {
	desktop: Monitor,
	mobile: Smartphone,
	tablet: Tablet,
	unknown: Laptop
};
/** A session row's `<li>`; marked `data-current` for the session this page runs in. */
function Root({ session, className, ...props }) {
	return /* @__PURE__ */ jsx("li", {
		"data-slot": "session-row",
		"data-current": session.current ? "" : void 0,
		className: cn("flex items-center gap-3 px-4 py-2.5", className),
		...props
	});
}
/** A session row's device icon: desktop, phone, tablet or unknown. */
function Icon({ session, className }) {
	const I = DEVICE_ICON[session.device];
	return /* @__PURE__ */ jsx("span", {
		className: cn("grid size-8 shrink-0 place-items-center rounded-md border bg-muted/40 text-muted-foreground", className),
		children: /* @__PURE__ */ jsx(I, {
			className: "size-4",
			"aria-hidden": true
		})
	});
}
/** A session row's title: browser on OS, with a "This device" badge for the current session. */
function Title({ session, className }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center gap-1.5 font-medium", className),
		children: [
			session.browser,
			" on ",
			session.os,
			session.current ? /* @__PURE__ */ jsx("span", {
				className: "rounded-full bg-primary/10 px-1.5 py-px text-[10.5px] font-medium text-primary",
				children: "This device"
			}) : null
		]
	});
}
/** A session row's muted line: location, IP and when it was last active. */
function Meta({ session, now, className }) {
	const parts = [
		session.location,
		session.ip,
		session.current ? "Active now" : `Last active ${relativeTime(session.lastActiveAt, now)}`
	].filter(Boolean);
	return /* @__PURE__ */ jsx(TruncatedText, {
		render: /* @__PURE__ */ jsx("div", {}),
		className: cn("text-[12px] text-muted-foreground tabular-nums", className),
		children: parts.join(" · ")
	});
}
/** A session row's right-aligned action slot, for the revoke button. */
function Actions({ className, children }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("ml-auto flex shrink-0 items-center", className),
		children
	});
}
/** One session row's parts: `<SessionRow.Root session>` with Icon, Title, Meta, Actions. */
const SessionRow = {
	Root,
	Icon,
	Title,
	Meta,
	Actions
};
/** Settings section listing signed-in devices, each with Sign out, plus "Sign out of all other sessions". */
function SessionsList({ adapter, className, classNames, renderRow }) {
	const list = useSessionList(adapter);
	const now = useNow();
	const others = list.sessions.filter((s) => !s.current).length;
	return /* @__PURE__ */ jsxs(SettingsSection.Root, {
		className,
		"aria-busy": list.loading || void 0,
		children: [
			/* @__PURE__ */ jsxs(SettingsSection.Header, { children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(SettingsSection.Title, { children: "Sessions" }), /* @__PURE__ */ jsx(SettingsSection.Description, { children: "Devices signed in to your account. Sign out any you don't recognise." })] }), others > 0 ? /* @__PURE__ */ jsx(InlineConfirm, {
				question: `Sign out ${others} other ${others === 1 ? "session" : "sessions"}?`,
				confirmLabel: "Sign out",
				pending: list.revoking === "others",
				onConfirm: list.revokeOthers,
				children: "Sign out all others"
			}) : null] }),
			list.error ? /* @__PURE__ */ jsx(AuthMessage, {
				className: "m-3",
				children: list.error
			}) : null,
			/* @__PURE__ */ jsx("ul", {
				"data-slot": "sessions-list",
				className: cn("divide-y", classNames?.list),
				children: list.loading && list.sessions.length === 0 ? Array.from({ length: 3 }, (_, i) => /* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-3 px-4 py-2.5",
					children: [/* @__PURE__ */ jsx("span", { className: "size-8 animate-pulse rounded-md bg-muted" }), /* @__PURE__ */ jsx("span", { className: "h-3 w-48 animate-pulse rounded bg-muted" })]
				}, i)) : list.sessions.map((s) => renderRow ? /* @__PURE__ */ jsx("li", { children: renderRow(s, () => list.revoke(s.id)) }, s.id) : /* @__PURE__ */ jsxs(SessionRow.Root, {
					session: s,
					className: classNames?.row,
					children: [
						/* @__PURE__ */ jsx(SessionRow.Icon, { session: s }),
						/* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx(SessionRow.Title, { session: s }), /* @__PURE__ */ jsx(SessionRow.Meta, {
								session: s,
								now
							})]
						}),
						s.current ? null : /* @__PURE__ */ jsx(SessionRow.Actions, { children: /* @__PURE__ */ jsx(InlineConfirm, {
							question: "Sign out?",
							confirmLabel: "Revoke",
							pending: list.revoking === s.id,
							onConfirm: () => list.revoke(s.id),
							children: "Revoke"
						}) })
					]
				}, s.id))
			})
		]
	});
}
//#endregion
export { SessionRow, SessionsList, useSessionList };
