//#region src/core/delay-group.ts
const defaultScheduler = { start(ms, fn) {
	const handle = setTimeout(fn, ms);
	return () => clearTimeout(handle);
} };
/** Creates a delay group: the first member opens after the provider's delay, the next ones at once while the group is warm. */
function createDelayGroup(options) {
	const initial = options.delay;
	const timeoutMs = options.timeoutMs ?? 400;
	const scheduler = options.scheduler ?? defaultScheduler;
	let currentId = null;
	let current = null;
	let warm = false;
	let cancelCooling = null;
	function cool() {
		cancelCooling?.();
		cancelCooling = null;
		current?.setInstantPhase(false);
		currentId = null;
		current = null;
		warm = false;
	}
	return {
		openDelay: () => warm ? 0 : initial.open,
		closeDelay: () => initial.close,
		isWarm: () => warm,
		opened(id, member) {
			const previousId = currentId;
			const previous = current;
			currentId = id;
			current = member;
			warm = true;
			if (previousId !== null && previousId !== id) {
				member.setInstantPhase(true);
				previous?.setInstantPhase(true);
				previous?.close();
			} else {
				member.setInstantPhase(false);
				previous?.setInstantPhase(false);
			}
		},
		closed(id, isStillOpen) {
			if (currentId !== id) return;
			current?.setInstantPhase(false);
			if (timeoutMs <= 0) {
				cool();
				return;
			}
			cancelCooling?.();
			cancelCooling = scheduler.start(timeoutMs, () => {
				cancelCooling = null;
				if (isStillOpen() || currentId !== null && currentId !== id) return;
				cool();
			});
		},
		forget(id) {
			if (currentId !== id) return;
			cool();
		}
	};
}
//#endregion
export { createDelayGroup };
