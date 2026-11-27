//#region src/core/lock-counter.ts
/** Creates a lock counter at 0 holders. */
function createLockCounter() {
	let held = 0;
	return {
		acquire: () => {
			held += 1;
			let released = false;
			return {
				first: held === 1,
				release: () => {
					if (released) return false;
					released = true;
					held -= 1;
					return held === 0;
				}
			};
		},
		count: () => held
	};
}
//#endregion
export { createLockCounter };
