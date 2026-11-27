import { createToastStore } from "../core/toast.js";
import { openUndoWindow } from "../core/undo.js";
import { flushOnPageHide } from "../dom/unload.js";
//#region src/react/toaster.ts
/** How long an undoable toast stays up by default, ms: long enough to reach for Undo. */
const UNDO_WINDOW_MS = 6e3;
/** How long the "Restored" confirmation stays up, ms. */
const UNDONE_TOAST_MS = 2500;
/** Creates a toaster with its own store; scope it to a subtree with `<ToastProvider>`. The app-wide one is `toast`. */
function createToaster(options = {}) {
	const store = createToastStore(options);
	const typed = (type) => (title, opts) => store.add({
		...opts,
		title,
		type
	});
	const undoable = ({ title, run, commit, undo, undoLabel = "Undo", undoneTitle = "Restored", duration = UNDO_WINDOW_MS, ...rest }) => {
		run?.();
		const win = openUndoWindow({
			commit,
			undo
		});
		const unbind = typeof window === "undefined" ? () => {} : flushOnPageHide(window, win);
		return store.add({
			...rest,
			title,
			duration,
			dedupeKey: false,
			action: {
				label: undoLabel,
				onClick: () => {
					unbind();
					if (win.undo() && undoneTitle !== false) store.add({
						title: undoneTitle,
						type: "success",
						duration: UNDONE_TOAST_MS
					});
				}
			},
			onDismiss: () => {
				unbind();
				win.flush();
			}
		});
	};
	const base = (title, opts) => store.add({
		...opts,
		title
	});
	const custom = (render, { title = "", ...opts } = {}) => store.add({
		...opts,
		title,
		render
	});
	return Object.assign(base, {
		store,
		success: typed("success"),
		info: typed("info"),
		warning: typed("warning"),
		error: typed("error"),
		loading: typed("loading"),
		message: store.add,
		custom,
		promise: (p, messages, opts) => store.promise(p, messages, opts),
		update: store.update,
		dismiss: (id) => store.dismiss(id, "programmatic"),
		undoable
	});
}
/**
* The app-wide toaster behind the bare `toast()` import and a bare
* `<Toaster />`. One per JS realm, like every imperative toast library: it is
* the convenience path, and `createToaster()` plus `<ToastProvider>` is the
* escape hatch for apps that want their own instance (tests, iframes, panels).
*/
const toast = createToaster();
//#endregion
export { UNDONE_TOAST_MS, UNDO_WINDOW_MS, createToaster, toast };
