import { DAY_MS, addDays, addMonths, diffDays, isSameDay, startOfDay, startOfMonth, startOfWeek } from "./time.js";
//#region src/core/gantt.ts
/** The zoom levels a Gantt chart offers, from widest days to narrowest. */
const GANTT_ZOOMS = [
	"day",
	"week",
	"month"
];
/** Pixel width of one day at each zoom: wide enough to read a day label, narrow enough for a quarter on screen. */
const GANTT_DAY_WIDTH = {
	day: 36,
	week: 14,
	month: 4
};
/** The axis over all tasks (and today), aligned to whole units of the zoom. */
function ganttScale(tasks, options) {
	const { zoom, locale, weekStartsOn = 1 } = options;
	const today = startOfDay(options.today ?? /* @__PURE__ */ new Date());
	const pad = options.padDays ?? (zoom === "day" ? 3 : zoom === "week" ? 7 : 30);
	let min = today;
	let max = addDays(today, 1);
	for (const t of tasks) {
		if (t.start < min) min = startOfDay(t.start);
		if (t.end > max) max = startOfDay(t.end);
	}
	let start = addDays(min, -pad);
	let end = addDays(max, pad);
	if (zoom === "week") {
		start = startOfWeek(start, weekStartsOn);
		end = addDays(startOfWeek(end, weekStartsOn), 7);
	} else if (zoom === "month") {
		start = startOfMonth(start);
		end = addMonths(startOfMonth(end), 1);
	}
	const dayWidth = GANTT_DAY_WIDTH[zoom];
	const width = diffDays(start, end) * dayWidth;
	const x = (date) => diffDays(start, date) * dayWidth + (date.getTime() - startOfDay(date).getTime()) / DAY_MS * dayWidth;
	const dateAt = (px) => addDays(start, Math.round(px / dayWidth));
	const cell = (key, label, from, to, extra) => ({
		key,
		label,
		x: x(from),
		width: x(to) - x(from),
		...extra
	});
	const monthFmt = new Intl.DateTimeFormat(locale, {
		month: "short",
		year: "numeric"
	});
	const top = [];
	const bottom = [];
	if (zoom === "month") {
		for (let y = start.getFullYear(); y <= addDays(end, -1).getFullYear(); y++) {
			const from = new Date(Math.max(start.getTime(), new Date(y, 0, 1).getTime()));
			const to = new Date(Math.min(end.getTime(), new Date(y + 1, 0, 1).getTime()));
			top.push(cell(`y${y}`, String(y), from, to));
		}
		const shortMonth = new Intl.DateTimeFormat(locale, { month: "short" });
		for (let m = start; m < end; m = addMonths(m, 1)) bottom.push(cell(`m${m.getFullYear()}-${m.getMonth()}`, shortMonth.format(m), m, addMonths(m, 1), { today: m.getFullYear() === today.getFullYear() && m.getMonth() === today.getMonth() }));
	} else {
		for (let m = startOfMonth(start); m < end; m = addMonths(m, 1)) {
			const from = m < start ? start : m;
			const next = addMonths(m, 1);
			top.push(cell(`m${m.getFullYear()}-${m.getMonth()}`, monthFmt.format(m), from, next > end ? end : next));
		}
		if (zoom === "day") for (let d = start; d < end; d = addDays(d, 1)) bottom.push(cell(`d${d.getTime()}`, String(d.getDate()), d, addDays(d, 1), {
			weekend: d.getDay() === 0 || d.getDay() === 6,
			today: isSameDay(d, today)
		}));
		else {
			const dayMonth = new Intl.DateTimeFormat(locale, {
				day: "numeric",
				month: "short"
			});
			for (let d = start; d < end; d = addDays(d, 7)) bottom.push(cell(`w${d.getTime()}`, dayMonth.format(d), d, addDays(d, 7), { today: today >= d && today < addDays(d, 7) }));
		}
	}
	return {
		zoom,
		start,
		end,
		dayWidth,
		width,
		x,
		dateAt,
		top,
		bottom
	};
}
/** Parents span their children: start = earliest child start, end = latest child end, progress = duration-weighted. */
function rollupTasks(tasks) {
	const children = /* @__PURE__ */ new Map();
	for (const t of tasks) if (t.parentId) children.set(t.parentId, [...children.get(t.parentId) ?? [], t]);
	const memo = /* @__PURE__ */ new Map();
	const resolve = (t, seen) => {
		const cached = memo.get(t.id);
		if (cached) return cached;
		const kids = (children.get(t.id) ?? []).filter((k) => !seen.has(k.id));
		if (kids.length === 0) {
			memo.set(t.id, t);
			return t;
		}
		const next = new Set(seen).add(t.id);
		const resolved = kids.map((k) => resolve(k, next));
		const start = new Date(Math.min(...resolved.map((k) => k.start.getTime())));
		const end = new Date(Math.max(...resolved.map((k) => k.end.getTime())));
		const weight = resolved.reduce((sum, k) => sum + Math.max(1, diffDays(k.start, k.end)), 0);
		const done = resolved.reduce((sum, k) => sum + Math.max(1, diffDays(k.start, k.end)) * (k.progress ?? 0), 0);
		const out = {
			...t,
			start,
			end,
			progress: weight ? done / weight : 0
		};
		memo.set(t.id, out);
		return out;
	};
	return tasks.map((t) => resolve(t, /* @__PURE__ */ new Set([t.id])));
}
/** Depth-first rows in input order, skipping children of collapsed parents. */
function visibleRows(tasks, collapsed) {
	const ids = new Set(tasks.map((t) => t.id));
	const children = /* @__PURE__ */ new Map();
	const roots = [];
	for (const t of tasks) if (t.parentId && ids.has(t.parentId)) children.set(t.parentId, [...children.get(t.parentId) ?? [], t]);
	else roots.push(t);
	const rows = [];
	const visit = (t, depth, seen) => {
		const kids = (children.get(t.id) ?? []).filter((k) => !seen.has(k.id));
		rows.push({
			task: t,
			depth,
			hasChildren: kids.length > 0,
			index: rows.length
		});
		if (collapsed.has(t.id)) return;
		const next = new Set(seen).add(t.id);
		for (const k of kids) visit(k, depth + 1, next);
	};
	for (const r of roots) visit(r, 0, /* @__PURE__ */ new Set([r.id]));
	return rows;
}
/** Every finish-to-start link whose both ends exist. */
function dependencyLinks(tasks) {
	const byId = new Map(tasks.map((t) => [t.id, t]));
	const out = [];
	for (const t of tasks) for (const dep of t.dependencies ?? []) {
		const pred = byId.get(dep);
		if (pred) out.push({
			from: pred.id,
			to: t.id,
			violated: t.start.getTime() < pred.end.getTime()
		});
	}
	return out;
}
/**
* The SVG path of an arrow from the end of one bar to the start of another (row centres y1, y2).
* When the successor starts right of the predecessor's end it is a single elbow; otherwise the line
* steps out, drops to the gap between the rows, runs back and steps in.
*/
function dependencyPath(x1, y1, x2, y2, rowHeight, stub = 8) {
	if (x2 - x1 >= stub * 2) return `M${x1},${y1} H${x1 + stub} V${y2} H${x2}`;
	const midY = y2 > y1 ? y2 - rowHeight / 2 : y2 + rowHeight / 2;
	return `M${x1},${y1} H${x1 + stub} V${midY} H${x2 - stub} V${y2} H${x2}`;
}
/**
* Moves successors later so every finish-to-start link holds, cascading down the chain; tasks that
* already satisfy their links never move, and nothing is ever pulled earlier. Cycles are ignored.
*/
function autoSchedule(tasks) {
	const byId = new Map(tasks.map((t) => [t.id, t]));
	const state = /* @__PURE__ */ new Map();
	const visit = (id) => {
		const t = byId.get(id);
		if (!t) return void 0;
		if (state.get(id) === "done" || state.get(id) === "visiting") return byId.get(id);
		state.set(id, "visiting");
		let earliest = -Infinity;
		for (const dep of t.dependencies ?? []) {
			const pred = visit(dep);
			if (pred) earliest = Math.max(earliest, pred.end.getTime());
		}
		let next = t;
		if (earliest > t.start.getTime()) {
			const days = Math.max(1, diffDays(t.start, new Date(earliest)));
			next = {
				...t,
				start: addDays(t.start, days),
				end: addDays(t.end, days)
			};
			byId.set(id, next);
		}
		state.set(id, "done");
		return next;
	};
	for (const t of tasks) visit(t.id);
	return tasks.map((t) => byId.get(t.id) ?? t);
}
/** Ids of every task downstream of `id` through dependencies, for highlighting a chain. */
function successorsOf(tasks, id) {
	const out = /* @__PURE__ */ new Set();
	const queue = [id];
	while (queue.length) {
		const cur = queue.shift();
		for (const t of tasks) if (t.dependencies?.includes(cur ?? "") && !out.has(t.id)) {
			out.add(t.id);
			queue.push(t.id);
		}
	}
	return out;
}
/** The sibling group key of a task: its parent id, or ROOT_GROUP for top-level tasks. */
const ROOT_GROUP = "__root";
/** The sibling group a task reorders within: its parent id, or {@link ROOT_GROUP} for top-level tasks. */
function siblingGroup(task) {
	return task.parentId ?? "__root";
}
/**
* Rewrites the order of one sibling group (the tasks sharing `group`) to `orderedIds`, leaving every
* other task where it is: the group's slots in the array are refilled in the new order.
*/
function reorderSiblings(tasks, group, orderedIds) {
	const byId = new Map(tasks.map((t) => [t.id, t]));
	const queue = orderedIds.map((id) => byId.get(id)).filter((t) => t !== void 0 && siblingGroup(t) === group);
	let i = 0;
	return tasks.map((t) => siblingGroup(t) === group && i < queue.length ? queue[i++] : t);
}
//#endregion
export { GANTT_DAY_WIDTH, GANTT_ZOOMS, ROOT_GROUP, autoSchedule, dependencyLinks, dependencyPath, ganttScale, reorderSiblings, rollupTasks, siblingGroup, successorsOf, visibleRows };
