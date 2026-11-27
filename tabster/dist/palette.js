//#region src/palette.ts
/** The six group colors (`dot` and `chip` Tailwind classes) that {@link paletteFor} picks from. */
const TABSTER_GROUP_PALETTE = [
	{
		dot: "bg-emerald-500",
		chip: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 ring-emerald-500/30"
	},
	{
		dot: "bg-sky-500",
		chip: "bg-sky-500/15 text-sky-800 dark:text-sky-300 ring-sky-500/30"
	},
	{
		dot: "bg-violet-500",
		chip: "bg-violet-500/15 text-violet-800 dark:text-violet-300 ring-violet-500/30"
	},
	{
		dot: "bg-amber-500",
		chip: "bg-amber-500/15 text-amber-800 dark:text-amber-300 ring-amber-500/30"
	},
	{
		dot: "bg-rose-500",
		chip: "bg-rose-500/15 text-rose-800 dark:text-rose-300 ring-rose-500/30"
	},
	{
		dot: "bg-cyan-500",
		chip: "bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 ring-cyan-500/30"
	}
];
/** The palette entry for a group id: a stable hash, so the same id always gets the same color. */
function paletteFor(id) {
	let h = 0;
	for (let i = 0; i < id.length; i++) h = h * 31 + id.charCodeAt(i) | 0;
	return TABSTER_GROUP_PALETTE[Math.abs(h) % TABSTER_GROUP_PALETTE.length];
}
//#endregion
export { TABSTER_GROUP_PALETTE, paletteFor };
