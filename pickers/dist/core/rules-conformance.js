//#region src/core/rules-conformance.ts
/** The fixed "today" of every case that reads it (a Friday). */
const CONFORMANCE_TODAY = "2026-11-13";
const WEEKENDS = {
	weekdays: [0, 6],
	reason: "Closed on weekends"
};
const HOLIDAYS = {
	dates: [
		"2026-12-24",
		{
			date: "2026-12-25",
			reason: "Christmas Day"
		},
		{
			date: "2026-12-26",
			reason: "Boxing Day"
		}
	],
	reason: "Holiday"
};
const BREAK = {
	ranges: [{
		start: "2026-08-03",
		end: "2026-08-14"
	}, {
		start: "2026-12-28",
		end: "2026-12-31",
		reason: "Year-end freeze"
	}],
	reason: "Summer break"
};
/** The table (see the file header). */
const DATE_RULE_CONFORMANCE = [
	{
		name: "no rules: every day is open",
		set: {},
		iso: "2026-11-14",
		expect: null
	},
	{
		name: "min is inclusive",
		set: { min: "2026-11-10" },
		iso: "2026-11-10",
		expect: null
	},
	{
		name: "a day before min",
		set: { min: "2026-11-10" },
		iso: "2026-11-09",
		expect: { code: "before-min" }
	},
	{
		name: "max is inclusive",
		set: { max: "2026-11-30" },
		iso: "2026-11-30",
		expect: null
	},
	{
		name: "a day after max",
		set: { max: "2026-11-30" },
		iso: "2026-12-01",
		expect: { code: "after-max" }
	},
	{
		name: "disablePast keeps today",
		set: {
			disablePast: true,
			today: CONFORMANCE_TODAY
		},
		iso: CONFORMANCE_TODAY,
		expect: null
	},
	{
		name: "disablePast blocks yesterday",
		set: {
			disablePast: true,
			today: CONFORMANCE_TODAY
		},
		iso: "2026-11-12",
		expect: { code: "past" }
	},
	{
		name: "disableFuture keeps today",
		set: {
			disableFuture: true,
			today: CONFORMANCE_TODAY
		},
		iso: CONFORMANCE_TODAY,
		expect: null
	},
	{
		name: "disableFuture blocks tomorrow",
		set: {
			disableFuture: true,
			today: CONFORMANCE_TODAY
		},
		iso: "2026-11-14",
		expect: { code: "future" }
	},
	{
		name: "weekdays: Saturday with the rule's reason",
		set: { rules: [WEEKENDS] },
		iso: "2026-11-14",
		expect: {
			code: "rule",
			reason: "Closed on weekends"
		}
	},
	{
		name: "weekdays: Sunday with the rule's reason",
		set: { rules: [WEEKENDS] },
		iso: "2026-11-15",
		expect: {
			code: "rule",
			reason: "Closed on weekends"
		}
	},
	{
		name: "weekdays: a Monday is open",
		set: { rules: [WEEKENDS] },
		iso: "2026-11-16",
		expect: null
	},
	{
		name: "dates: a listed day takes the rule's reason",
		set: { rules: [HOLIDAYS] },
		iso: "2026-12-24",
		expect: {
			code: "rule",
			reason: "Holiday"
		}
	},
	{
		name: "dates: a day's own reason wins",
		set: { rules: [HOLIDAYS] },
		iso: "2026-12-25",
		expect: {
			code: "rule",
			reason: "Christmas Day"
		}
	},
	{
		name: "dates: an unlisted day is open",
		set: { rules: [HOLIDAYS] },
		iso: "2026-12-23",
		expect: null
	},
	{
		name: "dates: no reason anywhere blocks without one",
		set: { rules: [{ dates: ["2026-07-04"] }] },
		iso: "2026-07-04",
		expect: { code: "rule" }
	},
	{
		name: "ranges: both ends are included",
		set: { rules: [BREAK] },
		iso: "2026-08-03",
		expect: {
			code: "rule",
			reason: "Summer break"
		}
	},
	{
		name: "ranges: the last day is included",
		set: { rules: [BREAK] },
		iso: "2026-08-14",
		expect: {
			code: "rule",
			reason: "Summer break"
		}
	},
	{
		name: "ranges: the day after is open",
		set: { rules: [BREAK] },
		iso: "2026-08-15",
		expect: null
	},
	{
		name: "ranges: a span's own reason wins",
		set: { rules: [BREAK] },
		iso: "2026-12-30",
		expect: {
			code: "rule",
			reason: "Year-end freeze"
		}
	},
	{
		name: "before: strictly before",
		set: { rules: [{
			before: "2026-03-01",
			reason: "Bookings open 1 March"
		}] },
		iso: "2026-02-28",
		expect: {
			code: "rule",
			reason: "Bookings open 1 March"
		}
	},
	{
		name: "before: the day itself is open",
		set: { rules: [{ before: "2026-03-01" }] },
		iso: "2026-03-01",
		expect: null
	},
	{
		name: "after: strictly after",
		set: { rules: [{
			after: "2026-10-31",
			reason: "Season ends"
		}] },
		iso: "2026-11-01",
		expect: {
			code: "rule",
			reason: "Season ends"
		}
	},
	{
		name: "after: the day itself is open",
		set: { rules: [{ after: "2026-10-31" }] },
		iso: "2026-10-31",
		expect: null
	},
	{
		name: "order: min before a rule",
		set: {
			min: "2026-11-20",
			rules: [WEEKENDS]
		},
		iso: "2026-11-14",
		expect: { code: "before-min" }
	},
	{
		name: "order: max before disableFuture",
		set: {
			max: "2026-11-13",
			disableFuture: true,
			today: "2026-11-10"
		},
		iso: "2026-11-14",
		expect: { code: "after-max" }
	},
	{
		name: "order: disablePast before a rule",
		set: {
			disablePast: true,
			today: CONFORMANCE_TODAY,
			rules: [WEEKENDS]
		},
		iso: "2026-11-08",
		expect: { code: "past" }
	},
	{
		name: "order: the first matching rule wins",
		set: { rules: [HOLIDAYS, WEEKENDS] },
		iso: "2026-12-26",
		expect: {
			code: "rule",
			reason: "Boxing Day"
		}
	},
	{
		name: "order: rules in their order (weekends listed first)",
		set: { rules: [WEEKENDS, HOLIDAYS] },
		iso: "2026-12-26",
		expect: {
			code: "rule",
			reason: "Closed on weekends"
		}
	},
	{
		name: "every rule kind together: an open weekday",
		set: {
			min: "2026-01-01",
			max: "2026-12-31",
			disablePast: true,
			today: CONFORMANCE_TODAY,
			rules: [
				WEEKENDS,
				HOLIDAYS,
				BREAK
			]
		},
		iso: "2026-12-22",
		expect: null
	}
];
//#endregion
export { CONFORMANCE_TODAY, DATE_RULE_CONFORMANCE };
