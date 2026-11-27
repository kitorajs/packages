//#region src/dom/hover.ts
/** Rest time before a peek opens, ms (Notion's and Arc's feel). */
const PEEK_ENTER_MS = 150;
/** Grace time before a peek closes after the pointer leaves, ms. */
const PEEK_LEAVE_MS = 300;
/** A hover intent calling `onChange` when the open state flips (tests drive it with fake timers). */
function createHoverIntent(onChange, options = {}) {
	const enterMs = options.enterMs ?? 150;
	const leaveMs = options.leaveMs ?? 300;
	let open = false;
	let pending = null;
	const cancel = () => {
		if (pending !== null) clearTimeout(pending);
		pending = null;
	};
	const flip = (next) => {
		cancel();
		if (next === open) return;
		open = next;
		onChange(next);
	};
	return {
		enter() {
			cancel();
			if (!open) pending = setTimeout(() => flip(true), enterMs);
		},
		leave() {
			cancel();
			if (open) pending = setTimeout(() => flip(false), leaveMs);
		},
		set: flip,
		dispose: cancel
	};
}
//#endregion
export { PEEK_ENTER_MS, PEEK_LEAVE_MS, createHoverIntent };
