import { composedContains } from "./tabbable.js";
import { matchesFocusVisible } from "./focus-visible.js";
//#region src/dom/focus-intent.ts
/** Creates the focus intent for one popup, following the rules at the top of this file. */
function createFocusIntent(options) {
	let blocked = false;
	let blockedTrigger = null;
	let timer = null;
	function clearTimer() {
		if (timer !== null) clearTimeout(timer);
		timer = null;
	}
	return {
		attach(trigger) {
			const win = trigger.ownerDocument.defaultView;
			const onWindowBlur = () => {
				if (!options.isOpen() && trigger.ownerDocument.activeElement === trigger) {
					blocked = true;
					blockedTrigger = trigger;
				}
			};
			const onFocus = (event) => {
				if (blocked) {
					if (blockedTrigger === trigger) return;
					blocked = false;
					blockedTrigger = null;
				}
				if (!matchesFocusVisible(trigger)) return;
				const delay = options.delay();
				const fromOther = options.isOtherTrigger?.(event.relatedTarget) ?? false;
				if (options.isOpen() && fromOther || delay === 0 || delay === void 0) {
					options.open(event, trigger);
					return;
				}
				clearTimer();
				timer = setTimeout(() => {
					timer = null;
					if (blocked) return;
					options.open(event, trigger);
				}, delay);
			};
			const onBlur = (event) => {
				blocked = false;
				blockedTrigger = null;
				clearTimer();
				const related = event.relatedTarget;
				setTimeout(() => {
					const active = trigger.ownerDocument.activeElement;
					if (!related && active === trigger) return;
					const floating = options.floating();
					if (floating && composedContains(floating, active) || composedContains(trigger, active)) return;
					if (options.isOtherTrigger?.(related ?? active)) return;
					if (options.isOpen()) options.close(event, trigger);
				}, 0);
			};
			const onMouseLeave = () => {
				blocked = false;
				blockedTrigger = null;
			};
			win?.addEventListener("blur", onWindowBlur);
			trigger.addEventListener("focus", onFocus);
			trigger.addEventListener("blur", onBlur);
			trigger.addEventListener("mouseleave", onMouseLeave);
			return () => {
				win?.removeEventListener("blur", onWindowBlur);
				trigger.removeEventListener("focus", onFocus);
				trigger.removeEventListener("blur", onBlur);
				trigger.removeEventListener("mouseleave", onMouseLeave);
				clearTimer();
			};
		},
		block(trigger) {
			blocked = true;
			blockedTrigger = trigger;
		},
		dispose: clearTimer
	};
}
//#endregion
export { createFocusIntent };
