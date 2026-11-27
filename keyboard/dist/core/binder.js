import "./vocabulary.js";
//#region src/core/binder.ts
/** The default command id: the palette's open / close key. */
const PALETTE_TOGGLE_COMMAND = "palette.toggle";
/**
* A binder over `keyboard`. Each `bind` registers the command and its key
* until disposed. The rule fires whatever overlay is on top (`ANY_OVERLAY`),
* because the component's own surface (the open palette) is usually that
* overlay and the same key must close it; its keys pass the smart input
* policy, so Mod+K works from the palette's search field.
*/
function keyBinder(keyboard, options = {}) {
	const id = options.id ?? "palette.toggle";
	return { bind(key, run, info) {
		const unregister = keyboard.commands.add(id, options.category === void 0 ? {
			title: info.title,
			run
		} : {
			title: info.title,
			category: options.category,
			run
		});
		const handle = keyboard.keymap.add(options.layer ?? "default", [{
			key,
			command: id,
			overlay: "*"
		}]);
		return () => {
			handle.dispose();
			unregister();
		};
	} };
}
//#endregion
export { PALETTE_TOGGLE_COMMAND, keyBinder };
