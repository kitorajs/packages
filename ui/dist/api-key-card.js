"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { useUIDefaults, withDefaults } from "./defaults.js";
import { IconName } from "./icon-name.js";
import { useControlled } from "@kitora/primitives/react";
import * as React from "react";
import { Check, CircleAlert, Copy, Eye, EyeOff, RotateCw } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/api-key-card.tsx
/** How long the copied / failed icon and announcement stay before the button returns to idle. */
const COPY_RESET_MS = 1500;
/** The card's English strings, the defaults `labels` overrides. */
const API_KEY_CARD_LABELS = {
	created: (when) => `created ${when}`,
	used: (when) => `used ${when}`,
	reveal: "Reveal key",
	hide: "Hide key",
	copy: "Copy key",
	copied: "Copied",
	copyFailed: "Copy failed",
	rotate: "Rotate key",
	rotating: "Rotating key"
};
/**
* The masked form of a key: `showChars` characters kept on each side and dots between. A key too short to keep both ends is all dots.
* With `maskLength` the dots are always that many (a short key becomes exactly `maskLength` dots), so the mask says nothing about the length.
*/
function maskApiKey(value, showChars, maskLength) {
	const short = value.length <= showChars * 2 + 4;
	if (maskLength !== void 0) {
		const dots = "•".repeat(Math.max(0, maskLength));
		return short ? dots : `${value.slice(0, showChars)}${dots}${value.slice(-showChars)}`;
	}
	if (short) return "•".repeat(value.length);
	return `${value.slice(0, showChars)}${"•".repeat(value.length - showChars * 2)}${value.slice(-showChars)}`;
}
const ApiKeyCardContext = /* @__PURE__ */ React.createContext(null);
/** The state of the enclosing `ApiKeyCardRoot`, for a caller's own part (a custom copy button, a "copied" toast). */
function useApiKeyCard() {
	const context = React.useContext(ApiKeyCardContext);
	if (context === null) throw new Error("kitora: ApiKeyCard parts must be used inside <ApiKeyCardRoot>.");
	return context;
}
/** The card's surface and state. Its parts read the state from context. */
function ApiKeyCardRoot(inProps) {
	const d = useUIDefaults("apiKeyCard");
	const { value, showChars = 4, maskLength, revealed: revealedProp, defaultRevealed = false, onRevealedChange, canReveal = true, copyable = true, onCopy, onRotate, rotating = false, labels: labelsProp, className, children, ...props } = withDefaults(d, inProps);
	const labels = {
		...API_KEY_CARD_LABELS,
		...labelsProp
	};
	const [revealedState, setRevealedState] = useControlled({
		controlled: revealedProp,
		default: defaultRevealed,
		name: "APIKeyCard",
		state: "revealed"
	});
	const revealed = canReveal && revealedState;
	const setRevealed = (next) => {
		setRevealedState(next);
		onRevealedChange?.(next);
	};
	const [copyState, setCopyState] = React.useState("idle");
	const timer = React.useRef(void 0);
	React.useEffect(() => () => clearTimeout(timer.current), []);
	const settle = (next) => {
		clearTimeout(timer.current);
		setCopyState(next);
		timer.current = setTimeout(() => setCopyState("idle"), COPY_RESET_MS);
	};
	const copy = async () => {
		try {
			if (!navigator.clipboard) throw new Error("Clipboard unavailable");
			await navigator.clipboard.writeText(value);
			settle("copied");
			onCopy?.(value);
		} catch {
			settle("failed");
		}
	};
	const context = {
		value,
		shown: revealed ? value : maskApiKey(value, showChars, maskLength),
		revealed,
		setRevealed,
		canReveal,
		copyable,
		copyState,
		copy,
		rotating,
		onRotate,
		labels
	};
	const announcement = copyState === "copied" ? labels.copied : copyState === "failed" ? labels.copyFailed : rotating ? labels.rotating : "";
	return /* @__PURE__ */ jsx(ApiKeyCardContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsxs("div", {
			"data-slot": "api-key-card",
			"data-copy-state": copyState,
			"data-revealed": revealed || void 0,
			"data-rotating": rotating || void 0,
			className: cn("rounded-lg border border-border bg-card p-4", className),
			...props,
			children: [children, /* @__PURE__ */ jsx("span", {
				role: "status",
				"aria-live": "polite",
				"aria-atomic": "true",
				className: "sr-only",
				children: announcement
			})]
		})
	});
}
/** The name on the start side; the created / used meta (and any `children`, such as a status badge) on the end side. */
function ApiKeyCardHeader({ name, createdAt, lastUsed, className, children, ...props }) {
	const { labels } = useApiKeyCard();
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "api-key-card-header",
		className: cn("mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1", className),
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			"data-slot": "api-key-card-name",
			className: "text-sm font-semibold tracking-tight",
			children: name
		}), /* @__PURE__ */ jsxs("div", {
			"data-slot": "api-key-card-meta",
			className: "flex items-center gap-3 font-mono text-[10px] text-muted-foreground",
			children: [
				createdAt ? /* @__PURE__ */ jsx("span", { children: labels.created(createdAt) }) : null,
				lastUsed ? /* @__PURE__ */ jsx("span", { children: labels.used(lastUsed) }) : null,
				children
			]
		})]
	});
}
/** The row that holds the value and the actions. */
function ApiKeyCardField({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "api-key-card-field",
		className: cn("flex items-stretch gap-1.5", className),
		...props
	});
}
/** The key, masked or in full. */
function ApiKeyCardValue({ className, ...props }) {
	const { shown } = useApiKeyCard();
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "api-key-card-value",
		className: cn("min-w-0 flex-1 break-all rounded-md border border-border bg-muted/40 px-3 py-1.5 font-mono text-[12.5px] tracking-tight", className),
		...props,
		children: shown
	});
}
/**
* The buttons. With no `children` it draws reveal, copy and rotate as the root allows (`canReveal`, `copyable`, `onRotate`); with
* `children` it draws those instead, so a caller lists the stock buttons it wants next to its own (a revoke button, a status badge).
*/
function ApiKeyCardActions({ className, children, ...props }) {
	const { canReveal, copyable, onRotate } = useApiKeyCard();
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "api-key-card-actions",
		className: cn("flex items-stretch gap-1.5", className),
		...props,
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
			canReveal ? /* @__PURE__ */ jsx(ApiKeyCardRevealButton, {}) : null,
			copyable ? /* @__PURE__ */ jsx(ApiKeyCardCopyButton, {}) : null,
			onRotate ? /* @__PURE__ */ jsx(ApiKeyCardRotateButton, {}) : null
		] })
	});
}
/** Toggles the reveal state; its name says what a press does next ("Reveal key" / "Hide key"), so it carries no `aria-pressed`. */
function ApiKeyCardRevealButton(props) {
	const { revealed, setRevealed, labels } = useApiKeyCard();
	const label = props["aria-label"] ?? (revealed ? labels.hide : labels.reveal);
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(Button, {
			variant: "outline",
			size: "icon-sm",
			onClick: () => setRevealed(!revealed),
			...props,
			"aria-label": label,
			children: revealed ? /* @__PURE__ */ jsx(EyeOff, {}) : /* @__PURE__ */ jsx(Eye, {})
		})
	});
}
/** Copies the key; the icon shows the result (check, alert) for a moment while the live region announces it. */
function ApiKeyCardCopyButton(props) {
	const { copy, copyState, labels } = useApiKeyCard();
	const label = props["aria-label"] ?? labels.copy;
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(Button, {
			variant: "outline",
			size: "icon-sm",
			onClick: copy,
			"data-copy-state": copyState,
			...props,
			"aria-label": label,
			children: copyState === "copied" ? /* @__PURE__ */ jsx(Check, {}) : copyState === "failed" ? /* @__PURE__ */ jsx(CircleAlert, { className: "text-destructive" }) : /* @__PURE__ */ jsx(Copy, {})
		})
	});
}
/**
* Calls `onRotate`. While `rotating` it is the ui Button's `loading` state: activation blocked (`aria-disabled`), `aria-busy`, a spinner
* over the icon (static under reduced motion), and focus kept, so a keyboard user who pressed it is not dropped.
*/
function ApiKeyCardRotateButton(props) {
	const { onRotate, rotating, labels } = useApiKeyCard();
	const label = props["aria-label"] ?? labels.rotate;
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(Button, {
			variant: "outline",
			size: "icon-sm",
			onClick: onRotate,
			loading: rotating,
			...props,
			"aria-label": label,
			children: /* @__PURE__ */ jsx(RotateCw, {})
		})
	});
}
/** The preset: header, then the value and the stock buttons in one row. */
function APIKeyCard({ name, createdAt, lastUsed, children, ...props }) {
	return /* @__PURE__ */ jsxs(ApiKeyCardRoot, {
		...props,
		children: [
			/* @__PURE__ */ jsx(ApiKeyCardHeader, {
				name,
				createdAt,
				lastUsed
			}),
			/* @__PURE__ */ jsxs(ApiKeyCardField, { children: [/* @__PURE__ */ jsx(ApiKeyCardValue, {}), /* @__PURE__ */ jsx(ApiKeyCardActions, {})] }),
			children
		]
	});
}
//#endregion
export { APIKeyCard, API_KEY_CARD_LABELS, ApiKeyCardActions, ApiKeyCardCopyButton, ApiKeyCardField, ApiKeyCardHeader, ApiKeyCardRevealButton, ApiKeyCardRoot, ApiKeyCardRotateButton, ApiKeyCardValue, maskApiKey, useApiKeyCard };
