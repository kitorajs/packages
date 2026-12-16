"use client";
import { errorMessage } from "../../core/errors.js";
import { relativeTime } from "../../core/format.js";
import { useAccountAdapter, useAuthKit } from "../../react/context.js";
import { useNow } from "../../react/use-cooldown.js";
import { AuthMessage } from "../parts.js";
import { ProviderIcon } from "../oauth.js";
import { InlineConfirm } from "./confirm.js";
import { useCallback, useEffect, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { SettingsSection } from "@kitora/shell";
//#region src/ui/settings/connections.tsx
/** Labels for the providers the fake returns; pass `providers` for your own. */
const CONNECTION_PROVIDERS = [
	{
		id: "google",
		label: "Google"
	},
	{
		id: "github",
		label: "GitHub"
	},
	{
		id: "microsoft",
		label: "Microsoft"
	},
	{
		id: "apple",
		label: "Apple"
	},
	{
		id: "gitlab",
		label: "GitLab"
	}
];
/** Settings section listing linked sign-in providers, each with Connect or Disconnect; a refused disconnect shows its error on the row. */
function ConnectedAccounts({ adapter, providers = CONNECTION_PROVIDERS, className }) {
	const api = useAccountAdapter(adapter);
	const { messages } = useAuthKit();
	const now = useNow(6e4);
	const [rows, setRows] = useState([]);
	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(null);
	const [error, setError] = useState(null);
	const load = useCallback(async () => {
		const result = await api.listConnections();
		setLoading(false);
		if (result.ok) setRows(result.value);
	}, [api]);
	useEffect(() => {
		load();
	}, [load]);
	const act = async (provider, connect) => {
		setBusy(provider);
		setError(null);
		const result = connect ? await api.connect({ provider }) : await api.disconnect({ provider });
		setBusy(null);
		if (!result.ok) return setError({
			provider,
			error: result.error
		});
		await load();
	};
	const label = (id) => providers.find((p) => p.id === id)?.label ?? id;
	return /* @__PURE__ */ jsxs(SettingsSection.Root, {
		className,
		"aria-busy": loading || void 0,
		children: [/* @__PURE__ */ jsx(SettingsSection.Header, { children: /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(SettingsSection.Title, { children: "Connected accounts" }), /* @__PURE__ */ jsx(SettingsSection.Description, { children: "Sign in with these instead of a password." })] }) }), /* @__PURE__ */ jsx("ul", {
			className: "divide-y",
			children: rows.map((c) => {
				const connected = Boolean(c.handle);
				return /* @__PURE__ */ jsxs("li", {
					"data-slot": "connection-row",
					"data-connected": connected ? "" : void 0,
					className: "grid gap-2 px-4 py-2.5",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "grid size-8 shrink-0 place-items-center rounded-md border bg-background",
								children: /* @__PURE__ */ jsx(ProviderIcon, { provider: c.provider })
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ jsx("div", {
									className: "font-medium",
									children: label(c.provider)
								}), /* @__PURE__ */ jsx(TruncatedText, {
									render: /* @__PURE__ */ jsx("div", {}),
									className: "text-[12px] text-muted-foreground",
									children: connected ? `${c.handle}${c.connectedAt ? ` · connected ${relativeTime(c.connectedAt, now)}` : ""}` : "Not connected"
								})]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "ml-auto shrink-0",
								children: connected ? /* @__PURE__ */ jsx(InlineConfirm, {
									question: "Disconnect?",
									confirmLabel: "Disconnect",
									pending: busy === c.provider,
									disabled: busy !== null,
									onConfirm: () => act(c.provider, false),
									children: "Disconnect"
								}) : /* @__PURE__ */ jsx(Button, {
									type: "button",
									size: "sm",
									variant: "outline",
									disabled: busy !== null,
									"aria-busy": busy === c.provider || void 0,
									onClick: () => act(c.provider, true),
									children: busy === c.provider ? "Connecting…" : "Connect"
								})
							})
						]
					}), error?.provider === c.provider ? /* @__PURE__ */ jsx(AuthMessage, { children: errorMessage(error.error, messages) }) : null]
				}, c.provider);
			})
		})]
	});
}
//#endregion
export { CONNECTION_PROVIDERS, ConnectedAccounts };
