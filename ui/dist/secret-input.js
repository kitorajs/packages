"use client";
import { cn } from "./utils.js";
import { useUIDefaults, withDefaults } from "./defaults.js";
import { IconName } from "./icon-name.js";
import { MASKING_MODES, PasswordInputInput, PasswordInputRoot, PasswordInputToggle, TEXT_MASKING_HINT, supportsTextMasking, usePasswordInputDescription } from "./password-input.js";
import { useControlled } from "@kitora/primitives/react";
import * as React from "react";
import { ClipboardPaste } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/secret-input.tsx
/**
* The attributes that tell the browser and password managers that a masked input is not a credential, so none of them
* offers to fill or save it, or opens a pop-up over it when text is pasted. Each manager reads its own hint:
*
* - `autoComplete: 'off'`: the standard token; the browsers' own managers (Chrome, Edge, Safari, Firefox) and most extensions.
* - `data-1p-ignore`: 1Password.
* - `data-lpignore`: LastPass.
* - `data-bwignore`: Bitwarden.
* - `data-form-type: 'other'`: Dashlane (its field classifier: "other" is neither a login nor a sign-up field).
*
* Spread it on any input that takes a secret which is not the user's own password (a token, a key, a backup code).
*/
const NOT_A_CREDENTIAL_ATTRS = {
	autoComplete: "off",
	"data-1p-ignore": "",
	"data-lpignore": "true",
	"data-bwignore": "",
	"data-form-type": "other"
};
/** A secret is typed exactly: no spell check (and no red squiggles over a token), no autocorrect, no capitalisation. */
const VERBATIM_INPUT_ATTRS = {
	spellCheck: false,
	autoCorrect: "off",
	autoCapitalize: "off"
};
/** Every word the secret input shows or announces (English defaults). Pass any subset through `labels`. */
const SECRET_INPUT_LABELS = {
	/** The eye's name while the value is masked (a toggle button is named for what a press does). */
	show: "Show value",
	/** The eye's name while the value is shown. */
	hide: "Hide value",
	/** The paste button's name. */
	paste: "Paste from clipboard",
	/** Said in place when the browser refuses to let the page read the clipboard. */
	pasteRefused: "The browser did not allow reading the clipboard. Paste with Ctrl+V (⌘V on a Mac) instead.",
	/** Said in place when the clipboard holds no text. */
	pasteEmpty: "The clipboard holds no text to paste.",
	/** Part of the input's description while the `text` masking hides the value: a screen reader is not told it is protected. */
	maskingHint: TEXT_MASKING_HINT
};
/** The default reader: the async Clipboard API. Rejects when the API is missing (an insecure origin, SSR) or the browser refuses. */
const readClipboardText = async () => {
	if (typeof navigator === "undefined" || !navigator.clipboard?.readText) throw new Error("@kitora/ui: the Clipboard API cannot read here");
	return navigator.clipboard.readText();
};
/**
* A masked input for a secret that is not a login password: an API token, an app secret, a signing key. Masked with the
* show / hide eye (the password input's own parts), never presented to password managers as a credential
* ({@link NOT_A_CREDENTIAL_ATTRS}), typed verbatim ({@link VERBATIM_INPUT_ATTRS}), with no strength meter, and an optional
* paste button. For the user's own login password use `PasswordInput`. `className` and `ref` go to the input; the
* caller's attributes win over the defaults.
*/
const SecretInput = /* @__PURE__ */ React.forwardRef((inProps, ref) => {
	const d = useUIDefaults("secretInput");
	const { value: valueProp, defaultValue, onValueChange, onChange, masking = "password", pasteButton = false, readClipboard = readClipboardText, revealed, defaultRevealed = false, onRevealedChange, renderToggleIcon, labels, messageClassName, className, disabled, readOnly, ...props } = withDefaults(d, inProps);
	const text = {
		...SECRET_INPUT_LABELS,
		...labels
	};
	const [value, setValue] = useControlled({
		controlled: valueProp,
		default: defaultValue ?? "",
		name: "SecretInput"
	});
	const [paste, setPaste] = React.useState("idle");
	const inputRef = React.useRef(null);
	const setRefs = React.useCallback((node) => {
		inputRef.current = node;
		if (typeof ref === "function") ref(node);
		else if (ref) ref.current = node;
	}, [ref]);
	const change = (next) => {
		setValue(next);
		setPaste("idle");
		onValueChange?.(next);
	};
	const pasteFromClipboard = async () => {
		let read;
		try {
			read = await readClipboard();
		} catch {
			setPaste("refused");
			return;
		}
		const trimmed = read.trim();
		if (trimmed === "") {
			setPaste("empty");
			return;
		}
		change(trimmed);
		inputRef.current?.focus();
	};
	return /* @__PURE__ */ jsxs(PasswordInputRoot, {
		revealed,
		defaultRevealed,
		onRevealedChange,
		"data-slot": "secret-input",
		children: [/* @__PURE__ */ jsxs(PasswordInputInput, {
			ref: setRefs,
			...NOT_A_CREDENTIAL_ATTRS,
			...VERBATIM_INPUT_ATTRS,
			...props,
			disabled,
			readOnly,
			masking,
			textMaskingHint: text.maskingHint,
			value,
			onChange: (e) => {
				change(e.currentTarget.value);
				onChange?.(e);
			},
			className: cn(pasteButton && "pe-16", className),
			children: [pasteButton ? /* @__PURE__ */ jsx(IconName, {
				label: text.paste,
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					"data-slot": "secret-paste",
					"aria-label": text.paste,
					disabled: disabled || readOnly,
					onClick: () => void pasteFromClipboard(),
					className: "absolute end-8 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
					children: /* @__PURE__ */ jsx(ClipboardPaste, {
						className: "size-3.5",
						"aria-hidden": "true"
					})
				})
			}) : null, /* @__PURE__ */ jsx(PasswordInputToggle, {
				labels: {
					show: text.show,
					hide: text.hide
				},
				renderIcon: renderToggleIcon
			})]
		}), /* @__PURE__ */ jsx(SecretPasteMessage, {
			state: paste,
			labels: text,
			className: messageClassName
		})]
	});
});
if (process.env.NODE_ENV !== "production") SecretInput.displayName = "SecretInput";
/** The paste button's result, said under the input (a polite status) and part of the input's description while shown. */
function SecretPasteMessage({ state, labels, className }) {
	const id = usePasswordInputDescription(state !== "idle");
	return /* @__PURE__ */ jsx("p", {
		id,
		role: "status",
		"data-slot": "secret-paste-message",
		"data-state": state,
		hidden: state === "idle",
		className: cn("text-[11.5px] text-amber-700 dark:text-amber-400", className),
		children: state === "refused" ? labels.pasteRefused : state === "empty" ? labels.pasteEmpty : null
	});
}
//#endregion
export { MASKING_MODES, NOT_A_CREDENTIAL_ATTRS, SECRET_INPUT_LABELS, SecretInput, VERBATIM_INPUT_ATTRS, readClipboardText, supportsTextMasking };
