"use client";
import { cn } from "./utils.js";
import { useUIDefaults, withDefaults } from "./defaults.js";
import { IconName } from "./icon-name.js";
import { Input as Input$1 } from "./input.js";
import { useIsoLayoutEffect, useLabelableContext, useMergedRefs } from "@kitora/primitives/react";
import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/password-input.tsx
/** The default words per score, index = score. Pass `strengthLabels` to translate them. */
const PASSWORD_STRENGTH_LABELS = [
	"Too short",
	"Weak",
	"Fair",
	"Strong",
	"Excellent"
];
/**
* The default scorer: a length and character-variety heuristic (8 and 12 characters, mixed case, a digit, a symbol),
* enough for a hint under a sign-up field. It is not a policy; a real policy or a dictionary check plugs in through
* `scorePassword`.
*/
function scorePasswordStrength(pw) {
	let score = 0;
	if (pw.length >= 8) score += 1;
	if (pw.length >= 12) score += 1;
	if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
	if (/\d/.test(pw)) score += .5;
	if (/[^A-Za-z0-9]/.test(pw)) score += .5;
	const rounded = Math.min(4, Math.round(score));
	return {
		score: rounded,
		label: PASSWORD_STRENGTH_LABELS[rounded]
	};
}
/** The default Caps Lock warning; pass `capsLockLabel` to translate it. */
const CAPS_LOCK_LABEL = "Caps Lock is on";
/** The reveal toggle's default names (it is a toggle button, so the name says what a press does). Pass `labels` to translate them. */
const PASSWORD_INPUT_LABELS = {
	show: "Show password",
	hide: "Hide password"
};
const PasswordInputContext = /* @__PURE__ */ React.createContext(null);
function usePasswordInputContext(part) {
	const ctx = React.useContext(PasswordInputContext);
	if (!ctx) throw new Error(`${part} must be placed inside a PasswordInputRoot.`);
	return ctx;
}
/** Registers a message's id with the root while `active`, so the input announces it (`aria-describedby`). */
function useDescriptionId(ctx, active) {
	const id = React.useId();
	const { registerDescription } = ctx;
	useIsoLayoutEffect(() => active ? registerDescription(id) : void 0, [
		active,
		id,
		registerDescription
	]);
	return id;
}
/**
* For a part of your own under the input (a hint, a status line): returns an id to put on its element, registered with the
* surrounding `PasswordInputRoot` while `active`, so the input is described by it (`aria-describedby`). The Caps Lock hint,
* the strength words and `SecretInput`'s paste message use it.
*/
function usePasswordInputDescription(active) {
	return useDescriptionId(usePasswordInputContext("usePasswordInputDescription"), active);
}
/**
* The state holder and outer box of a password field: the reveal state (controlled or not), the Caps Lock state read from
* the input's key events, the text the meter scores and the ids the input is described by. Writes `data-revealed` and
* `data-caps-lock` for host styling.
*/
function PasswordInputRoot({ revealed: revealedProp, defaultRevealed = false, onRevealedChange, className, ...props }) {
	const [revealedState, setRevealedState] = React.useState(defaultRevealed);
	const revealed = revealedProp ?? revealedState;
	const [capsLock, setCapsLock] = React.useState(false);
	const [text, setText] = React.useState("");
	const [descriptionIds, setDescriptionIds] = React.useState([]);
	const setRevealed = React.useCallback((next) => {
		if (revealedProp === void 0) setRevealedState(next);
		onRevealedChange?.(next);
	}, [revealedProp, onRevealedChange]);
	const registerDescription = React.useCallback((id) => {
		setDescriptionIds((ids) => ids.includes(id) ? ids : [...ids, id]);
		return () => setDescriptionIds((ids) => ids.filter((x) => x !== id));
	}, []);
	const ctx = React.useMemo(() => ({
		revealed,
		setRevealed,
		capsLock,
		setCapsLock,
		text,
		setText,
		descriptionIds,
		registerDescription
	}), [
		revealed,
		setRevealed,
		capsLock,
		text,
		descriptionIds,
		registerDescription
	]);
	return /* @__PURE__ */ jsx(PasswordInputContext.Provider, {
		value: ctx,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "password-input",
			"data-revealed": revealed ? "" : void 0,
			"data-caps-lock": capsLock ? "" : void 0,
			className: cn("grid gap-1.5", className),
			...props
		})
	});
}
/**
* How a masked input hides its value while it is not revealed:
*
* - `password`: a `type="password"` input. Every browser masks it and a screen reader announces it as protected, but
*   browsers and password managers take any password input for a credential.
* - `text`: a `type="text"` input whose characters are drawn as discs by CSS (`-webkit-text-security`, and the standard
*   `text-security` where a browser has it), so no password manager sees a credential. A screen reader is not told the
*   value is protected and can read it aloud. Where the browser cannot mask a text input (see {@link supportsTextMasking})
*   the input falls back to `password` at run time, so the value never shows in clear while the eye is off.
*/
const MASKING_MODES = ["password", "text"];
/**
* Whether this browser can draw a text input's characters as discs (`-webkit-text-security` or `text-security`). False on
* the server and where `CSS.supports` is missing, so the `text` masking mode falls back to a password input there.
*/
function supportsTextMasking() {
	if (typeof CSS === "undefined" || typeof CSS.supports !== "function") return false;
	return CSS.supports("-webkit-text-security", "disc") || CSS.supports("text-security", "disc");
}
const noSubscription = () => () => {};
/** The masking the input really uses: `text` only where the browser can mask a text input; `password` while hydrating. */
function useEffectiveMasking(masking) {
	const canMaskText = React.useSyncExternalStore(noSubscription, supportsTextMasking, () => false);
	return masking === "text" && canMaskText ? "text" : "password";
}
/** The inline style that draws a text input's characters as discs (the vendor property and the standard one). */
const TEXT_MASK_STYLE = {
	WebkitTextSecurity: "disc",
	textSecurity: "disc"
};
/**
* What a text-masked input adds to its description for a screen reader (a CSS-masked text input is not announced as
* protected, so its characters can be read aloud). Pass `textMaskingHint` to translate it.
*/
const TEXT_MASKING_HINT = "Hidden on screen only. A screen reader can read this value aloud.";
/**
* The input, masked unless revealed, inside a positioning box whose `children` (the toggle) sit at the inline end. The value
* is controlled (`value` + `onChange`) or uncontrolled (`defaultValue`, the input keeps its own text); either way the root
* learns the text for the meter. Its `aria-describedby` joins a surrounding Field's messages, the caller's own ids and the
* mounted Caps Lock hint and strength text.
*/
function PasswordInputInput({ className, wrapperClassName, children, value, onChange, onKeyDown, onKeyUp, onCopy, onCut, onDragStart, style, masking = "password", textMaskingHint = TEXT_MASKING_HINT, ref, "aria-describedby": describedByProp, ...props }) {
	const ctx = usePasswordInputContext("PasswordInputInput");
	const { setText, setCapsLock } = ctx;
	const effective = useEffectiveMasking(masking);
	const cssMasked = effective === "text" && !ctx.revealed;
	const blockWhileMasked = (handler) => (e) => {
		if (cssMasked) e.preventDefault();
		handler?.(e);
	};
	const hintId = useDescriptionId(ctx, cssMasked);
	const inputRef = React.useRef(null);
	const mergedRef = useMergedRefs(ref, inputRef);
	const controlled = value !== void 0;
	useIsoLayoutEffect(() => {
		if (controlled) setText(typeof value === "string" ? value : String(value ?? ""));
		else setText(inputRef.current?.value ?? "");
	}, [
		controlled,
		value,
		setText
	]);
	const { messageIds } = useLabelableContext();
	const describedBy = [
		...messageIds,
		...describedByProp ? describedByProp.split(/\s+/) : [],
		...ctx.descriptionIds
	].filter((id, i, all) => id && all.indexOf(id) === i).join(" ");
	const trackCapsLock = (e) => setCapsLock(e.getModifierState("CapsLock"));
	return /* @__PURE__ */ jsxs("div", {
		className: cn("relative", wrapperClassName),
		children: [
			/* @__PURE__ */ jsx(Input$1, {
				ref: mergedRef,
				...props,
				...controlled ? { value } : null,
				type: ctx.revealed || effective === "text" ? "text" : "password",
				style: cssMasked ? {
					...style,
					...TEXT_MASK_STYLE
				} : style,
				"data-masking": masking === "text" ? effective : void 0,
				onCopy: blockWhileMasked(onCopy),
				onCut: blockWhileMasked(onCut),
				onDragStart: blockWhileMasked(onDragStart),
				"data-end-adornment": "",
				"aria-describedby": describedBy || void 0,
				onChange: (e) => {
					if (!controlled) setText(e.currentTarget.value);
					onChange?.(e);
				},
				onKeyDown: (e) => {
					trackCapsLock(e);
					onKeyDown?.(e);
				},
				onKeyUp: (e) => {
					trackCapsLock(e);
					onKeyUp?.(e);
				},
				className: cn("pe-9", className)
			}),
			children,
			cssMasked ? /* @__PURE__ */ jsx("span", {
				id: hintId,
				className: "sr-only",
				children: textMaskingHint
			}) : null
		]
	});
}
/** The show / hide toggle: a toggle button (`aria-pressed`) named for what a press does, placed at the input's inline end. */
function PasswordInputToggle({ labels, renderIcon, className, onClick, ...props }) {
	const { revealed, setRevealed } = usePasswordInputContext("PasswordInputToggle");
	const text = {
		...PASSWORD_INPUT_LABELS,
		...labels
	};
	return /* @__PURE__ */ jsx(IconName, {
		label: props["aria-label"] ?? (revealed ? text.hide : text.show),
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			"data-slot": "password-toggle",
			onClick: (e) => {
				onClick?.(e);
				if (!e.defaultPrevented) setRevealed(!revealed);
			},
			"aria-label": revealed ? text.hide : text.show,
			"aria-pressed": revealed,
			className: cn("absolute end-1.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", className),
			...props,
			children: renderIcon ? renderIcon(revealed) : revealed ? /* @__PURE__ */ jsx(EyeOff, { className: "size-3.5" }) : /* @__PURE__ */ jsx(Eye, { className: "size-3.5" })
		})
	});
}
/** A warning shown while Caps Lock is on (read from the input's key events, so it appears once the user types); announced with the input. Children default to {@link CAPS_LOCK_LABEL}. */
function PasswordInputCapsLockHint({ className, children = CAPS_LOCK_LABEL, ...props }) {
	const ctx = usePasswordInputContext("PasswordInputCapsLockHint");
	const id = useDescriptionId(ctx, ctx.capsLock);
	if (!ctx.capsLock) return null;
	return /* @__PURE__ */ jsx("p", {
		id,
		"data-slot": "password-caps-lock",
		role: "status",
		className: cn("text-[11.5px] text-amber-700 dark:text-amber-400", className),
		...props,
		children
	});
}
/**
* Four segments and the strength words, shown once the field has text. The segments are decoration (`aria-hidden`); the
* words are a polite live region and part of the input's description, so a screen reader hears the strength as it changes.
*/
function PasswordInputStrength({ scorePassword = scorePasswordStrength, strengthLabels, className, ...props }) {
	const ctx = usePasswordInputContext("PasswordInputStrength");
	const shown = ctx.text !== "";
	const id = useDescriptionId(ctx, shown);
	if (!shown) return null;
	const result = scorePassword(ctx.text);
	const score = Math.max(0, Math.min(4, Math.round(result.score)));
	const label = strengthLabels?.[score] ?? result.label ?? PASSWORD_STRENGTH_LABELS[score];
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "password-strength",
		"data-score": score,
		className: cn("flex items-center gap-2", className),
		...props,
		children: [/* @__PURE__ */ jsx("div", {
			"aria-hidden": "true",
			className: "flex flex-1 gap-1",
			children: [
				1,
				2,
				3,
				4
			].map((i) => /* @__PURE__ */ jsx("span", { className: cn("h-1 flex-1 rounded-full transition-colors motion-reduce:transition-none", i <= score ? score === 1 ? "bg-rose-500" : score === 2 ? "bg-amber-500" : score === 3 ? "bg-emerald-500" : "bg-emerald-600" : "bg-border") }, i))
		}), /* @__PURE__ */ jsx("span", {
			id,
			"aria-live": "polite",
			className: cn("font-mono text-[10px] uppercase tracking-wider", score <= 1 ? "text-rose-700 dark:text-rose-400" : score === 2 ? "text-amber-700 dark:text-amber-400" : "text-emerald-700 dark:text-emerald-400"),
			children: label
		})]
	});
}
/**
* A password input with a show / hide toggle, optional Caps Lock warning and optional strength
* meter: the preset composed from `PasswordInputRoot`, `PasswordInputInput`, `PasswordInputToggle`,
* `PasswordInputCapsLockHint` and `PasswordInputStrength` (compose them yourself to rearrange or restyle a
* part). The single implementation for every kit: the reveal state is controlled
* (`revealed` + `onRevealedChange`) or uncontrolled (`defaultRevealed`), and the value is
* controlled (`value` + `onChange`) or uncontrolled (`defaultValue`). `className` and `ref` go to the
* input. Root and parts carry `data-slot`, and the root `data-revealed` / `data-caps-lock`, for host styling.
*/
const PasswordInput = /* @__PURE__ */ React.forwardRef((inProps, ref) => {
	const d = useUIDefaults("passwordInput");
	const { showStrength, revealed, defaultRevealed = false, onRevealedChange, capsLockHint = false, capsLockLabel = CAPS_LOCK_LABEL, renderToggleIcon, scorePassword, strengthLabels, labels, ...props } = withDefaults(d, inProps);
	return /* @__PURE__ */ jsxs(PasswordInputRoot, {
		revealed,
		defaultRevealed,
		onRevealedChange,
		children: [
			/* @__PURE__ */ jsx(PasswordInputInput, {
				ref,
				...props,
				children: /* @__PURE__ */ jsx(PasswordInputToggle, {
					labels,
					renderIcon: renderToggleIcon
				})
			}),
			capsLockHint ? /* @__PURE__ */ jsx(PasswordInputCapsLockHint, { children: capsLockLabel }) : null,
			showStrength ? /* @__PURE__ */ jsx(PasswordInputStrength, {
				scorePassword,
				strengthLabels
			}) : null
		]
	});
});
if (process.env.NODE_ENV !== "production") PasswordInput.displayName = "PasswordInput";
//#endregion
export { CAPS_LOCK_LABEL, MASKING_MODES, PASSWORD_INPUT_LABELS, PASSWORD_STRENGTH_LABELS, PasswordInput, PasswordInputCapsLockHint, PasswordInputInput, PasswordInputRoot, PasswordInputStrength, PasswordInputToggle, TEXT_MASKING_HINT, scorePasswordStrength, supportsTextMasking, usePasswordInputDescription };
