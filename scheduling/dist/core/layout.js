import { DAY_MINUTES, addDays, diffDays, diffMinutes, minuteOfDay, startOfDay } from "./time.js";
//#region src/core/layout.ts
/** Does this occurrence belong in the all-day row rather than the time grid? */
function isAllDayLike(o) {
	return o.allDay || diffMinutes(o.start, o.end) >= 1440;
}
/** Clips timed occurrences to `day`; crossing midnight yields one segment per day. */
function segmentsForDay(occurrences, day) {
	const dayStart = startOfDay(day);
	const dayEnd = addDays(dayStart, 1);
	const out = [];
	for (const o of occurrences) {
		if (isAllDayLike(o)) continue;
		const zeroLength = o.start.getTime() === o.end.getTime();
		if (!(o.start < dayEnd && (o.end > dayStart || zeroLength && o.start >= dayStart))) continue;
		const before = o.start < dayStart;
		const after = o.end > dayEnd;
		out.push({
			occurrence: o,
			startMinute: before ? 0 : minuteOfDay(o.start),
			endMinute: after ? DAY_MINUTES : diffMinutes(dayStart, o.end),
			continuesBefore: before,
			continuesAfter: after
		});
	}
	return out;
}
/**
* Places overlapping segments side by side: clusters of transitively overlapping segments share a
* column count, each segment takes the first free column, then stretches right over columns that
* stay free for its whole duration. `minMinutes` is the shortest height a segment is drawn at, so
* a 5-minute event that renders 20 minutes tall still pushes its neighbours aside.
*/
function layoutDay(segments, minMinutes = 20) {
	const sorted = [...segments].toSorted((a, b) => a.startMinute - b.startMinute || b.endMinute - b.startMinute - (a.endMinute - a.startMinute));
	const visualEnd = (s) => Math.max(s.endMinute, s.startMinute + minMinutes);
	const out = [];
	let cluster = [];
	let columnsEnd = [];
	let clusterEnd = -1;
	const flush = () => {
		const columns = columnsEnd.length;
		for (const { seg, column } of cluster) {
			let span = 1;
			for (let c = column + 1; c < columns; c++) {
				if (cluster.some((o) => o.column === c && o.seg.startMinute < visualEnd(seg) && seg.startMinute < visualEnd(o.seg))) break;
				span++;
			}
			out.push({
				...seg,
				column,
				columns,
				span
			});
		}
		cluster = [];
		columnsEnd = [];
	};
	for (const seg of sorted) {
		if (seg.startMinute >= clusterEnd) {
			flush();
			clusterEnd = -1;
		}
		let column = columnsEnd.findIndex((end) => end <= seg.startMinute);
		if (column < 0) {
			column = columnsEnd.length;
			columnsEnd.push(0);
		}
		columnsEnd[column] = visualEnd(seg);
		cluster.push({
			seg,
			column
		});
		clusterEnd = Math.max(clusterEnd, visualEnd(seg));
	}
	flush();
	return out;
}
/**
* Packs occurrences over a row of `days` into lanes: earlier and longer bars first, each in the
* lowest lane free for its whole span. `include` picks which occurrences the row shows.
*/
function layoutRow(occurrences, days, include = () => true) {
	if (days.length === 0) return {
		bars: [],
		lanes: 0
	};
	const rowStart = startOfDay(days[0]);
	const rowEnd = addDays(startOfDay(days[days.length - 1]), 1);
	const candidates = [];
	for (const o of occurrences) {
		if (!include(o)) continue;
		if (!(o.start < rowEnd && (o.end > rowStart || o.start >= rowStart))) continue;
		const lastMoment = o.end > o.start ? /* @__PURE__ */ new Date(o.end.getTime() - 1) : o.start;
		const startIndex = Math.max(0, diffDays(rowStart, o.start));
		const endIndex = Math.min(days.length - 1, diffDays(rowStart, lastMoment));
		candidates.push({
			occurrence: o,
			startIndex,
			endIndex,
			continuesBefore: o.start < rowStart,
			continuesAfter: o.end > rowEnd
		});
	}
	const ordered = candidates.toSorted((a, b) => a.startIndex - b.startIndex || b.endIndex - b.startIndex - (a.endIndex - a.startIndex) || Number(b.occurrence.allDay) - Number(a.occurrence.allDay) || a.occurrence.start.getTime() - b.occurrence.start.getTime());
	const laneEnds = [];
	return {
		bars: ordered.map((c) => {
			let lane = laneEnds.findIndex((end) => end < c.startIndex);
			if (lane < 0) {
				lane = laneEnds.length;
				laneEnds.push(-1);
			}
			laneEnds[lane] = c.endIndex;
			return {
				...c,
				lane
			};
		}),
		lanes: laneEnds.length
	};
}
/** Packs occurrences on one continuous axis into lanes (the resource timeline's rows). */
function layoutTrack(occurrences, axisStart, axisEnd) {
	const total = diffMinutes(axisStart, axisEnd);
	const items = occurrences.filter((o) => o.start < axisEnd && o.end > axisStart).map((o) => ({
		occurrence: o,
		startMinute: Math.max(0, diffMinutes(axisStart, o.start)),
		endMinute: Math.min(total, diffMinutes(axisStart, o.end))
	})).toSorted((a, b) => a.startMinute - b.startMinute || b.endMinute - a.endMinute);
	const laneEnds = [];
	return {
		bars: items.map((item) => {
			let lane = laneEnds.findIndex((end) => end <= item.startMinute);
			if (lane < 0) {
				lane = laneEnds.length;
				laneEnds.push(0);
			}
			laneEnds[lane] = item.endMinute;
			return {
				...item,
				lane
			};
		}),
		lanes: Math.max(1, laneEnds.length)
	};
}
//#endregion
export { isAllDayLike, layoutDay, layoutRow, layoutTrack, segmentsForDay };
