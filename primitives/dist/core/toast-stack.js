//#region src/core/toast-stack.ts
/** Pixels each older toast peeks out behind the front one while collapsed. */
const TOAST_STACK_PEEK_PX = 10;
/** Gap between toasts while expanded. */
const TOAST_STACK_GAP_PX = 8;
/** How much smaller each older toast is drawn while collapsed (5% per step). */
const TOAST_STACK_SCALE_STEP = .05;
/** Older toasts that peek out while collapsed; the rest are hidden but stay mounted. */
const TOAST_STACK_VISIBLE = 3;
/** Lays out one group's stack: one slot per toast, newest first, collapsed or expanded. */
function toastStackLayout({ heights, expanded, gap = 8, peek = 10, visible = 3 }) {
	const n = heights.length;
	if (n === 0) return {
		slots: [],
		height: 0
	};
	const front = heights[0] ?? 0;
	if (expanded) {
		let offset = 0;
		return {
			slots: heights.map((h, i) => {
				const slot = {
					offset,
					scale: 1,
					opacity: 1,
					height: void 0,
					zIndex: n - i,
					hidden: false
				};
				offset += h + gap;
				return slot;
			}),
			height: offset - gap
		};
	}
	return {
		slots: heights.map((_, i) => {
			const hidden = i >= visible;
			const step = Math.min(i, visible);
			return {
				offset: step * peek,
				scale: 1 - step * TOAST_STACK_SCALE_STEP,
				opacity: hidden ? 0 : 1,
				height: i === 0 ? void 0 : front,
				zIndex: n - i,
				hidden
			};
		}),
		height: front + (Math.min(n, visible) - 1) * peek
	};
}
//#endregion
export { TOAST_STACK_GAP_PX, TOAST_STACK_PEEK_PX, TOAST_STACK_SCALE_STEP, TOAST_STACK_VISIBLE, toastStackLayout };
