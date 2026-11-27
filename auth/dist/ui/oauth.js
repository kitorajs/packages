"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { KeyRound, Loader2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
//#region src/ui/oauth.tsx
/** Built-in provider marks, keyed by `OAuthProvider.icon` (or `id`). Pass `icons` to add or replace. */
const PROVIDER_ICONS = {
	google: /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 24 24",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ jsx("path", {
				fill: "#4285F4",
				d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#34A853",
				d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#FBBC05",
				d: "M5.84 14.09A6.6 6.6 0 0 1 5.49 12c0-.73.13-1.43.35-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#EA4335",
				d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
			})
		]
	}),
	github: /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 24 24",
		"aria-hidden": true,
		fill: "currentColor",
		children: /* @__PURE__ */ jsx("path", { d: "M12 .5A11.5 11.5 0 0 0 8.36 22.9c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" })
	}),
	microsoft: /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 24 24",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ jsx("path", {
				fill: "#F25022",
				d: "M2 2h9.5v9.5H2z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#7FBA00",
				d: "M12.5 2H22v9.5h-9.5z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#00A4EF",
				d: "M2 12.5h9.5V22H2z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#FFB900",
				d: "M12.5 12.5H22V22h-9.5z"
			})
		]
	}),
	apple: /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 24 24",
		"aria-hidden": true,
		fill: "currentColor",
		children: /* @__PURE__ */ jsx("path", { d: "M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.77-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-3-.79a4.43 4.43 0 0 0-3.76 2.28c-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23a9.1 9.1 0 0 0 1.25-2.58c-.03-.01-2.4-.92-2.42-3.65zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.1 1.76-.96 2.8 1.01.08 2.05-.52 2.68-1.28z" })
	}),
	gitlab: /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 24 24",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ jsx("path", {
				fill: "#E24329",
				d: "m12 21.4 3.9-11.9H8.1z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#FC6D26",
				d: "M12 21.4 8.1 9.5H2.6zM12 21.4l3.9-11.9h5.5z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#FCA326",
				d: "M2.6 9.5 1.4 13.1c-.1.3 0 .7.3.9L12 21.4zM21.4 9.5l1.2 3.6c.1.3 0 .7-.3.9L12 21.4z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#E24329",
				d: "M2.6 9.5h5.5L5.7 2.2c-.1-.4-.7-.4-.8 0zM21.4 9.5h-5.5l2.4-7.3c.1-.4.7-.4.8 0z"
			})
		]
	}),
	sso: /* @__PURE__ */ jsx(KeyRound, { "aria-hidden": true })
};
/** A common default set. */
const DEFAULT_PROVIDERS = [{
	id: "google",
	label: "Google"
}, {
	id: "github",
	label: "GitHub"
}];
/** A provider's mark from the icon map, falling back to the map's `sso` icon. */
function ProviderIcon({ provider, icons = PROVIDER_ICONS, className }) {
	const key = typeof provider === "string" ? provider : provider.icon ?? provider.id;
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "provider-icon",
		className: cn("inline-grid size-4 shrink-0 place-items-center [&>svg]:size-4", className),
		children: icons[key] ?? icons.sso
	});
}
/** Social and SSO sign-in buttons, one per provider; the pending one shows a spinner and the others are disabled. */
function OAuthButtons({ providers, onSelect, pending, layout, verb = "Continue with", icons, disabled, className, classNames, renderLabel }) {
	const mode = layout ?? (providers.length <= 2 ? "list" : "grid");
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "oauth-buttons",
		"data-layout": mode,
		className: cn(mode === "list" ? "grid gap-2" : mode === "grid" ? "grid grid-cols-2 gap-2" : "flex justify-center gap-2", className),
		children: providers.map((p) => {
			const busy = pending === p.id;
			return /* @__PURE__ */ jsxs(Button, {
				type: "button",
				variant: "outline",
				size: mode === "icons" ? "icon" : "default",
				className: cn(mode !== "icons" && "w-full", classNames?.button),
				disabled: disabled || Boolean(pending),
				"aria-busy": busy || void 0,
				"aria-label": mode === "icons" ? `${verb} ${p.label}` : void 0,
				"data-provider": p.id,
				"data-pending": busy ? "" : void 0,
				onClick: () => onSelect(p),
				children: [busy ? /* @__PURE__ */ jsx(Loader2, {
					className: "animate-spin",
					"aria-hidden": true
				}) : /* @__PURE__ */ jsx(ProviderIcon, {
					provider: p,
					icons,
					className: classNames?.icon
				}), renderLabel ? renderLabel(p, mode) : mode === "list" ? `${verb} ${p.label}` : mode === "grid" ? p.label : null]
			}, p.id);
		})
	});
}
//#endregion
export { DEFAULT_PROVIDERS, OAuthButtons, PROVIDER_ICONS, ProviderIcon };
