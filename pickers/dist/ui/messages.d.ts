//#region src/ui/messages.d.ts
/** English defaults; `{month}` / `{year}` are filled with `interpolate`. */
export declare const PICKERS_MESSAGES: import("@kitora/i18n/core").MessageNamespace<import("@kitora/i18n/core").CatalogShape<{
  save: "Save";
  cancel: "Cancel";
  colourPicker: "Colour picker";
  colour: "Colour";
  colourFormat: "Colour format";
  hue: "Hue";
  saturation: "Saturation";
  lightness: "Lightness";
  red: "Red";
  green: "Green";
  blue: "Blue";
  hex: "Hex";
  opacity: "Opacity";
  opacityPercent: "Opacity percent";
  swatches: "Swatches";
  /** Number field stepper buttons. */
  increase: "Increase";
  decrease: "Decrease";
  /** `EmojiPicker`: the trigger's and the popover's name (the chat kit's reaction wording, kept as the default). */
  addReaction: "Add reaction";
  /** `EmojiPicker`: the name of a grid section that has no heading of its own (a flat list, search results). */
  emoji: "Emoji";
  /** `EmojiPicker`: the search box's placeholder and name. */
  searchEmoji: "Search emoji";
  /** `EmojiPicker`: announced and shown when a search finds nothing. */
  noEmojiFound: "No emoji found";
  /** `EmojiPicker`: the name of the category bar. */
  emojiCategories: "Emoji categories";
  /** `EmojiPicker`: the preview's text while no emoji is hovered or focused. */
  pickAnEmoji: "Pick an emoji";
  /** `EmojiPicker`: the heading (and category name) of the recently used emoji. */
  recentlyUsed: "Recently used";
  /** `EmojiPicker`: the name of the skin-tone radio group. */
  skinTone: "Skin tone";
  /** `EmojiPicker`: the six skin-tone radios, default to dark. */
  skinToneDefault: "Default";
  skinToneLight: "Light";
  skinToneMediumLight: "Medium-light";
  skinToneMedium: "Medium";
  skinToneMediumDark: "Medium-dark";
  skinToneDark: "Dark";
  parseToday: "today|now|t";
  parseTomorrow: "tomorrow|tmrw|tmr";
  parseYesterday: "yesterday";
  parseNext: "next|coming";
  parseLast: "last|previous|prev|past";
  parseThis: "this|current";
  parseIn: "in|within";
  parseAgo: "ago|before";
  parseFromNow: "from now|later|after";
  parseOpenFrom: "from|since|starting";
  parseOpenUntil: "until|till|through|thru|up to";
  parseRangeJoin: "to|until|till|through|thru";
  parseRangeStart: "from|between";
  parseFiller: "the|of|on";
  parseAt: "at|@";
  parseNoon: "noon|midday";
  parseMidnight: "midnight";
  parseAm: "am|a.m.|a";
  parsePm: "pm|p.m.|p";
  parseOne: "a|an|one";
  parseUnitDay: "day|days|d";
  parseUnitWeek: "week|weeks|wk|wks|w";
  parseUnitMonth: "month|months|mo|mos";
  parseUnitQuarter: "quarter|quarters|qtr|qtrs";
  parseUnitYear: "year|years|yr|yrs|y";
  parseWeekPrefix: "w|week|wk|cw";
  parseQuarterPrefix: "q";
  parseOrdinal: "st|nd|rd|th";
  parseWeekdays: "sunday sun|monday mon|tuesday tue tues|wednesday wed weds|thursday thu thur thurs|friday fri|saturday sat";
  parseMonths: "january jan|february feb|march mar|april apr|may|june jun|july jul|august aug|september sep sept|october oct|november nov|december dec";
  previousMonth: "Previous month";
  nextMonth: "Next month";
  previousYear: "Previous year";
  nextYear: "Next year";
  previousYears: "Previous years";
  nextYears: "Next years";
  years: "Years";
  /** Name of the caption button that drills up to the month grid. */
  chooseMonthCaption: "{month}, choose month";
  /** Name of the year caption button that drills up to the year grid. */
  chooseYearCaption: "{year}, choose year";
  today: "Today";
  chooseDate: "Choose date";
  clearDate: "Clear date";
  openCalendar: "Open calendar";
  openRangeCalendar: "Open range calendar";
  presets: "Presets";
  time: "Time";
  times: "Times";
  chooseTime: "Choose time";
  clearTime: "Clear time";
  openTimeList: "Open time list";
  dateTime: "Date and time";
  chooseDateTime: "Choose date and time";
  /** Time panels: the columns, the presets, the two ends of a range. */
  hours: "Hours";
  minutes: "Minutes";
  seconds: "Seconds";
  timePresets: "Time presets";
  timePresetNow: "Now";
  timePresetNoon: "Noon";
  timePresetEndOfDay: "End of day";
  pickTime: "Pick a time";
  timeRange: "Time range";
  dateTimeRange: "Date and time range";
  startTime: "Start time";
  endTime: "End time";
  /** A time range's length in the footer: hours and minutes. */
  durationHours: "{count} h";
  durationMinutes: "{count} min";
  /** Time zones: the zone row in the surface, the field's zone badge, the second-zone hint ("9:00 AM New York = 7:30 PM Kolkata"). */
  timeZone: "Time zone";
  timeZoneLocked: "Times in {zone}";
  timeZoneInField: "Time zone: {zone}";
  zoneHint: "{time} {zone} = {otherTime} {otherZone}";
  /** Why a typed time breaks a rule (`min` / `max` time, `isTimeDisabled`, a range's length). */
  errorTimeOutOfRange: "Outside the allowed times";
  errorTimeDisabled: "That time is not available";
  clear: "Clear";
  pickMonth: "Pick a month";
  chooseMonth: "Choose month";
  pickYear: "Pick a year";
  chooseYear: "Choose year";
  pickWeek: "Pick a week";
  chooseWeek: "Choose week";
  pickQuarter: "Pick a quarter";
  chooseQuarter: "Choose quarter";
  pickDates: "Pick dates";
  pickRange: "Pick a range";
  dateRange: "Date range";
  /** The two typed fields of a range, named after the range's label. */
  rangeStartField: "{label} start";
  rangeEndField: "{label} end";
  /** A range footer's summary while only the first click is in. */
  pickStartDay: "Pick a start day";
  pickStart: "Pick the first";
  rangeDay: "{count} day";
  rangeDays: "{count} days";
  rangeAtLeast: "at least {count}";
  /** Ranges and presets: the built-in preset labels (by preset id, see `PRESET_MESSAGE_KEYS`). */
  presetToday: "Today";
  presetYesterday: "Yesterday";
  presetTomorrow: "Tomorrow";
  presetInAWeek: "In a week";
  presetLast7: "Last 7 days";
  presetLast30: "Last 30 days";
  presetThisWeek: "This week";
  presetLastWeek: "Last week";
  presetNextWeek: "Next week";
  presetLast4Weeks: "Last 4 weeks";
  presetLast12Weeks: "Last 12 weeks";
  presetThisMonth: "This month";
  presetLastMonth: "Last month";
  presetNextMonth: "Next month";
  presetLast3Months: "Last 3 months";
  presetLast6Months: "Last 6 months";
  presetLast12Months: "Last 12 months";
  presetYearToDate: "Year to date";
  presetThisQuarter: "This quarter";
  presetLastQuarter: "Last quarter";
  presetNextQuarter: "Next quarter";
  presetLast4Quarters: "Last 4 quarters";
  presetThisYear: "This year";
  presetLastYear: "Last year";
  presetNextYear: "Next year";
  presetLast3Years: "Last 3 years";
  presetLast5Years: "Last 5 years";
  /** The compare row (`DatePicker.Compare`): the switch, the two kinds, the compare range ("vs Oct 2 – 31, 2026"). */
  compare: "Compare";
  comparePreviousPeriod: "Previous period";
  comparePreviousYear: "Previous year";
  compareRange: "vs {range}";
  compareKind: "Compare with";
  /** A range's length in nights (`lengthUnit="nights"`). */
  rangeNight: "{count} night";
  rangeNights: "{count} nights";
  /** An open-ended range (`openEnded`) in words, and the surface's buttons that open one end. */
  openFrom: "From {date}";
  openUntil: "Until {date}";
  openStart: "No start";
  openEnd: "No end";
  /** What the announcer says after a commit. */
  selectedValue: "{value} selected";
  cleared: "Cleared";
  apply: "Apply";
  /** The bottom sheet's close button when it has no Apply / Cancel footer. */
  done: "Done";
  /** The button at the end of the sheet's month scroller that adds months below. */
  laterMonths: "Later months";
  /** Week numbers: the column's short header, its accessible name, and each row's name. */
  weekNumberShort: "Wk";
  weekNumberColumn: "Week number";
  weekNumberLabel: "Week {week}";
  /** The label of a calendar-system switcher (a host's; the systems' own names come from `Intl.DisplayNames`). */
  calendarSystem: "Calendar";
  /** The touch field's name in a sheet surface: `{label}` is the field's name, `{value}` its value or placeholder. */
  touchField: "{label}: {value}";
  /** A quarter cell's text and its accessible name. */
  quarterShort: "Q{quarter}";
  quarterLong: "Q{quarter} {year}";
  segmentYear: "Year";
  segmentQuarter: "Quarter";
  segmentWeek: "Week";
  segmentMonth: "Month";
  segmentDay: "Day";
  segmentHour: "Hour";
  segmentMinute: "Minute";
  segmentSecond: "Second";
  segmentDayPeriod: "AM/PM";
  empty: "Empty";
  /** The key that sets a field to today (T); + and − step a day, or a period in period modes. */
  todayKey: "t";
  /** Why a typed or parsed value was refused or breaks a rule (`DateFieldError`). `{expected}` is one of the `expect…` keys. */
  errorInvalid: "Not a date this field understands";
  errorIncomplete: "Incomplete: add the rest";
  errorWrongKind: "Enter {expected}";
  errorOutOfRange: "Outside the allowed dates";
  errorDisabled: "That date is not available";
  /** A typed value on a blocked day whose rule gives a reason. */
  errorDisabledReason: "Not available: {reason}";
  /** Rules and day data: why a day is blocked when its rule gives no reason. `{date}` is the bound. */
  reasonBeforeMin: "Before the earliest date, {date}";
  reasonAfterMax: "After the latest date, {date}";
  reasonPast: "Past dates are not available";
  reasonFuture: "Future dates are not available";
  reasonUnavailable: "Not available";
  /** Spoken when a click or Enter lands on a blocked day or period. */
  pickRefused: "{date} cannot be picked: {reason}";
  dayDataLoading: "Loading…";
  dayDataError: "Could not load the calendar's data";
  retry: "Retry";
  /** The slot picker: its groups, buttons, empty and loading lines. */
  slotPicker: "Pick a time";
  slotDuration: "Meeting length";
  /** A duration chip: hours and minutes together ("1 h 30 min"). */
  slotDurationHoursMinutes: "{hours} h {minutes} min";
  slotTimes: "Available times";
  /** A day-part group's list name: `{part}` is Morning, Afternoon or Evening. */
  slotPartTimes: "{part} times";
  slotMorning: "Morning";
  slotAfternoon: "Afternoon";
  slotEvening: "Evening";
  /** A slot's seats left (`capacity`), shown and read with its time. */
  slotSeatsLeft: "{count} left";
  slotWithSeats: "{time}, {count} left";
  /** Why a day without times is blocked in the calendar. */
  slotNoTimes: "No times on this day";
  slotPickDay: "Pick a day to see times.";
  slotNoneLeft: "No times left on this day.";
  slotNoneThisMonth: "No times this month.";
  slotNoneThisWeek: "No times this week.";
  slotNoneAhead: "No times in the coming months.";
  slotNextAvailable: "Next available";
  slotLoading: "Loading availability…";
  slotLoadError: "Could not load the times";
  slotSelected: "{time} selected";
  /** The 12 / 24-hour switch (`hourCycle="toggle"`). */
  slotClock: "Clock";
  slotHour12: "12 h";
  slotHour24: "24 h";
  previousWeek: "Previous week";
  nextWeek: "Next week";
  /** A zoned picker with `disambiguation="reject"`: the typed wall time does not exist in the zone, or happens twice. `{zone}` is the zone's city. */
  errorSkippedTime: "This time does not exist in {zone} (the clocks skip it)";
  errorRepeatedTime: "This time happens twice in {zone}: pick one from the list";
  expectDate: "a single date";
  expectDates: "dates separated by semicolons";
  expectRange: "a range, like 1 dec to 5 dec";
  expectWeek: "a week, like 2026-W46";
  expectMonth: "a month";
  expectQuarter: "a quarter, like Q3";
  expectYear: "a year";
  /** The text field's preview line: what Enter will commit. */
  parsedPreview: "{value} · Enter to use";
  /** The text field's hint while focused and unedited: `{formats}` lists today in the accepted formats. */
  formatsHint: "Try {formats}";
  /** Natural-language examples appended to the hint when natural language is on. */
  naturalExamplesDay: "today, next fri, in 2 weeks, 15 dec";
  naturalExamplesRange: "last 30 days, this month, 15 dec to 3 jan";
  naturalExamplesPeriod: "this {unit}, next {unit}";
  unitWeek: "week";
  unitMonth: "month";
  unitQuarter: "quarter";
  unitYear: "year";
}>>;
/** The resolved `pickers` strings for the nearest `I18nProvider` (English without one). */
export type PickersMessages = ReturnType<typeof usePickersMessages>;
/** The `pickers` catalog for the current locale; components fall back to it when a prop is unset. */
export declare function usePickersMessages(): import("@kitora/i18n/core").CatalogShape<{
  save: "Save";
  cancel: "Cancel";
  colourPicker: "Colour picker";
  colour: "Colour";
  colourFormat: "Colour format";
  hue: "Hue";
  saturation: "Saturation";
  lightness: "Lightness";
  red: "Red";
  green: "Green";
  blue: "Blue";
  hex: "Hex";
  opacity: "Opacity";
  opacityPercent: "Opacity percent";
  swatches: "Swatches";
  /** Number field stepper buttons. */
  increase: "Increase";
  decrease: "Decrease";
  /** `EmojiPicker`: the trigger's and the popover's name (the chat kit's reaction wording, kept as the default). */
  addReaction: "Add reaction";
  /** `EmojiPicker`: the name of a grid section that has no heading of its own (a flat list, search results). */
  emoji: "Emoji";
  /** `EmojiPicker`: the search box's placeholder and name. */
  searchEmoji: "Search emoji";
  /** `EmojiPicker`: announced and shown when a search finds nothing. */
  noEmojiFound: "No emoji found";
  /** `EmojiPicker`: the name of the category bar. */
  emojiCategories: "Emoji categories";
  /** `EmojiPicker`: the preview's text while no emoji is hovered or focused. */
  pickAnEmoji: "Pick an emoji";
  /** `EmojiPicker`: the heading (and category name) of the recently used emoji. */
  recentlyUsed: "Recently used";
  /** `EmojiPicker`: the name of the skin-tone radio group. */
  skinTone: "Skin tone";
  /** `EmojiPicker`: the six skin-tone radios, default to dark. */
  skinToneDefault: "Default";
  skinToneLight: "Light";
  skinToneMediumLight: "Medium-light";
  skinToneMedium: "Medium";
  skinToneMediumDark: "Medium-dark";
  skinToneDark: "Dark";
  parseToday: "today|now|t";
  parseTomorrow: "tomorrow|tmrw|tmr";
  parseYesterday: "yesterday";
  parseNext: "next|coming";
  parseLast: "last|previous|prev|past";
  parseThis: "this|current";
  parseIn: "in|within";
  parseAgo: "ago|before";
  parseFromNow: "from now|later|after";
  parseOpenFrom: "from|since|starting";
  parseOpenUntil: "until|till|through|thru|up to";
  parseRangeJoin: "to|until|till|through|thru";
  parseRangeStart: "from|between";
  parseFiller: "the|of|on";
  parseAt: "at|@";
  parseNoon: "noon|midday";
  parseMidnight: "midnight";
  parseAm: "am|a.m.|a";
  parsePm: "pm|p.m.|p";
  parseOne: "a|an|one";
  parseUnitDay: "day|days|d";
  parseUnitWeek: "week|weeks|wk|wks|w";
  parseUnitMonth: "month|months|mo|mos";
  parseUnitQuarter: "quarter|quarters|qtr|qtrs";
  parseUnitYear: "year|years|yr|yrs|y";
  parseWeekPrefix: "w|week|wk|cw";
  parseQuarterPrefix: "q";
  parseOrdinal: "st|nd|rd|th";
  parseWeekdays: "sunday sun|monday mon|tuesday tue tues|wednesday wed weds|thursday thu thur thurs|friday fri|saturday sat";
  parseMonths: "january jan|february feb|march mar|april apr|may|june jun|july jul|august aug|september sep sept|october oct|november nov|december dec";
  previousMonth: "Previous month";
  nextMonth: "Next month";
  previousYear: "Previous year";
  nextYear: "Next year";
  previousYears: "Previous years";
  nextYears: "Next years";
  years: "Years";
  /** Name of the caption button that drills up to the month grid. */
  chooseMonthCaption: "{month}, choose month";
  /** Name of the year caption button that drills up to the year grid. */
  chooseYearCaption: "{year}, choose year";
  today: "Today";
  chooseDate: "Choose date";
  clearDate: "Clear date";
  openCalendar: "Open calendar";
  openRangeCalendar: "Open range calendar";
  presets: "Presets";
  time: "Time";
  times: "Times";
  chooseTime: "Choose time";
  clearTime: "Clear time";
  openTimeList: "Open time list";
  dateTime: "Date and time";
  chooseDateTime: "Choose date and time";
  /** Time panels: the columns, the presets, the two ends of a range. */
  hours: "Hours";
  minutes: "Minutes";
  seconds: "Seconds";
  timePresets: "Time presets";
  timePresetNow: "Now";
  timePresetNoon: "Noon";
  timePresetEndOfDay: "End of day";
  pickTime: "Pick a time";
  timeRange: "Time range";
  dateTimeRange: "Date and time range";
  startTime: "Start time";
  endTime: "End time";
  /** A time range's length in the footer: hours and minutes. */
  durationHours: "{count} h";
  durationMinutes: "{count} min";
  /** Time zones: the zone row in the surface, the field's zone badge, the second-zone hint ("9:00 AM New York = 7:30 PM Kolkata"). */
  timeZone: "Time zone";
  timeZoneLocked: "Times in {zone}";
  timeZoneInField: "Time zone: {zone}";
  zoneHint: "{time} {zone} = {otherTime} {otherZone}";
  /** Why a typed time breaks a rule (`min` / `max` time, `isTimeDisabled`, a range's length). */
  errorTimeOutOfRange: "Outside the allowed times";
  errorTimeDisabled: "That time is not available";
  clear: "Clear";
  pickMonth: "Pick a month";
  chooseMonth: "Choose month";
  pickYear: "Pick a year";
  chooseYear: "Choose year";
  pickWeek: "Pick a week";
  chooseWeek: "Choose week";
  pickQuarter: "Pick a quarter";
  chooseQuarter: "Choose quarter";
  pickDates: "Pick dates";
  pickRange: "Pick a range";
  dateRange: "Date range";
  /** The two typed fields of a range, named after the range's label. */
  rangeStartField: "{label} start";
  rangeEndField: "{label} end";
  /** A range footer's summary while only the first click is in. */
  pickStartDay: "Pick a start day";
  pickStart: "Pick the first";
  rangeDay: "{count} day";
  rangeDays: "{count} days";
  rangeAtLeast: "at least {count}";
  /** Ranges and presets: the built-in preset labels (by preset id, see `PRESET_MESSAGE_KEYS`). */
  presetToday: "Today";
  presetYesterday: "Yesterday";
  presetTomorrow: "Tomorrow";
  presetInAWeek: "In a week";
  presetLast7: "Last 7 days";
  presetLast30: "Last 30 days";
  presetThisWeek: "This week";
  presetLastWeek: "Last week";
  presetNextWeek: "Next week";
  presetLast4Weeks: "Last 4 weeks";
  presetLast12Weeks: "Last 12 weeks";
  presetThisMonth: "This month";
  presetLastMonth: "Last month";
  presetNextMonth: "Next month";
  presetLast3Months: "Last 3 months";
  presetLast6Months: "Last 6 months";
  presetLast12Months: "Last 12 months";
  presetYearToDate: "Year to date";
  presetThisQuarter: "This quarter";
  presetLastQuarter: "Last quarter";
  presetNextQuarter: "Next quarter";
  presetLast4Quarters: "Last 4 quarters";
  presetThisYear: "This year";
  presetLastYear: "Last year";
  presetNextYear: "Next year";
  presetLast3Years: "Last 3 years";
  presetLast5Years: "Last 5 years";
  /** The compare row (`DatePicker.Compare`): the switch, the two kinds, the compare range ("vs Oct 2 – 31, 2026"). */
  compare: "Compare";
  comparePreviousPeriod: "Previous period";
  comparePreviousYear: "Previous year";
  compareRange: "vs {range}";
  compareKind: "Compare with";
  /** A range's length in nights (`lengthUnit="nights"`). */
  rangeNight: "{count} night";
  rangeNights: "{count} nights";
  /** An open-ended range (`openEnded`) in words, and the surface's buttons that open one end. */
  openFrom: "From {date}";
  openUntil: "Until {date}";
  openStart: "No start";
  openEnd: "No end";
  /** What the announcer says after a commit. */
  selectedValue: "{value} selected";
  cleared: "Cleared";
  apply: "Apply";
  /** The bottom sheet's close button when it has no Apply / Cancel footer. */
  done: "Done";
  /** The button at the end of the sheet's month scroller that adds months below. */
  laterMonths: "Later months";
  /** Week numbers: the column's short header, its accessible name, and each row's name. */
  weekNumberShort: "Wk";
  weekNumberColumn: "Week number";
  weekNumberLabel: "Week {week}";
  /** The label of a calendar-system switcher (a host's; the systems' own names come from `Intl.DisplayNames`). */
  calendarSystem: "Calendar";
  /** The touch field's name in a sheet surface: `{label}` is the field's name, `{value}` its value or placeholder. */
  touchField: "{label}: {value}";
  /** A quarter cell's text and its accessible name. */
  quarterShort: "Q{quarter}";
  quarterLong: "Q{quarter} {year}";
  segmentYear: "Year";
  segmentQuarter: "Quarter";
  segmentWeek: "Week";
  segmentMonth: "Month";
  segmentDay: "Day";
  segmentHour: "Hour";
  segmentMinute: "Minute";
  segmentSecond: "Second";
  segmentDayPeriod: "AM/PM";
  empty: "Empty";
  /** The key that sets a field to today (T); + and − step a day, or a period in period modes. */
  todayKey: "t";
  /** Why a typed or parsed value was refused or breaks a rule (`DateFieldError`). `{expected}` is one of the `expect…` keys. */
  errorInvalid: "Not a date this field understands";
  errorIncomplete: "Incomplete: add the rest";
  errorWrongKind: "Enter {expected}";
  errorOutOfRange: "Outside the allowed dates";
  errorDisabled: "That date is not available";
  /** A typed value on a blocked day whose rule gives a reason. */
  errorDisabledReason: "Not available: {reason}";
  /** Rules and day data: why a day is blocked when its rule gives no reason. `{date}` is the bound. */
  reasonBeforeMin: "Before the earliest date, {date}";
  reasonAfterMax: "After the latest date, {date}";
  reasonPast: "Past dates are not available";
  reasonFuture: "Future dates are not available";
  reasonUnavailable: "Not available";
  /** Spoken when a click or Enter lands on a blocked day or period. */
  pickRefused: "{date} cannot be picked: {reason}";
  dayDataLoading: "Loading…";
  dayDataError: "Could not load the calendar's data";
  retry: "Retry";
  /** The slot picker: its groups, buttons, empty and loading lines. */
  slotPicker: "Pick a time";
  slotDuration: "Meeting length";
  /** A duration chip: hours and minutes together ("1 h 30 min"). */
  slotDurationHoursMinutes: "{hours} h {minutes} min";
  slotTimes: "Available times";
  /** A day-part group's list name: `{part}` is Morning, Afternoon or Evening. */
  slotPartTimes: "{part} times";
  slotMorning: "Morning";
  slotAfternoon: "Afternoon";
  slotEvening: "Evening";
  /** A slot's seats left (`capacity`), shown and read with its time. */
  slotSeatsLeft: "{count} left";
  slotWithSeats: "{time}, {count} left";
  /** Why a day without times is blocked in the calendar. */
  slotNoTimes: "No times on this day";
  slotPickDay: "Pick a day to see times.";
  slotNoneLeft: "No times left on this day.";
  slotNoneThisMonth: "No times this month.";
  slotNoneThisWeek: "No times this week.";
  slotNoneAhead: "No times in the coming months.";
  slotNextAvailable: "Next available";
  slotLoading: "Loading availability…";
  slotLoadError: "Could not load the times";
  slotSelected: "{time} selected";
  /** The 12 / 24-hour switch (`hourCycle="toggle"`). */
  slotClock: "Clock";
  slotHour12: "12 h";
  slotHour24: "24 h";
  previousWeek: "Previous week";
  nextWeek: "Next week";
  /** A zoned picker with `disambiguation="reject"`: the typed wall time does not exist in the zone, or happens twice. `{zone}` is the zone's city. */
  errorSkippedTime: "This time does not exist in {zone} (the clocks skip it)";
  errorRepeatedTime: "This time happens twice in {zone}: pick one from the list";
  expectDate: "a single date";
  expectDates: "dates separated by semicolons";
  expectRange: "a range, like 1 dec to 5 dec";
  expectWeek: "a week, like 2026-W46";
  expectMonth: "a month";
  expectQuarter: "a quarter, like Q3";
  expectYear: "a year";
  /** The text field's preview line: what Enter will commit. */
  parsedPreview: "{value} · Enter to use";
  /** The text field's hint while focused and unedited: `{formats}` lists today in the accepted formats. */
  formatsHint: "Try {formats}";
  /** Natural-language examples appended to the hint when natural language is on. */
  naturalExamplesDay: "today, next fri, in 2 weeks, 15 dec";
  naturalExamplesRange: "last 30 days, this month, 15 dec to 3 jan";
  naturalExamplesPeriod: "this {unit}, next {unit}";
  unitWeek: "week";
  unitMonth: "month";
  unitQuarter: "quarter";
  unitYear: "year";
}>;
/** The catalog key of each built-in preset id (`core/range.ts` lists), so the presets column translates them. */
export declare const PRESET_MESSAGE_KEYS: {
  readonly today: "presetToday";
  readonly yesterday: "presetYesterday";
  readonly tomorrow: "presetTomorrow";
  readonly "in-a-week": "presetInAWeek";
  readonly "last-7": "presetLast7";
  readonly "last-30": "presetLast30";
  readonly "this-week": "presetThisWeek";
  readonly "last-week": "presetLastWeek";
  readonly "next-week": "presetNextWeek";
  readonly "last-4-weeks": "presetLast4Weeks";
  readonly "last-12-weeks": "presetLast12Weeks";
  readonly "this-month": "presetThisMonth";
  readonly "last-month": "presetLastMonth";
  readonly "next-month": "presetNextMonth";
  readonly "last-3-months": "presetLast3Months";
  readonly "last-6-months": "presetLast6Months";
  readonly "last-12-months": "presetLast12Months";
  readonly "year-to-date": "presetYearToDate";
  readonly "this-quarter": "presetThisQuarter";
  readonly "last-quarter": "presetLastQuarter";
  readonly "next-quarter": "presetNextQuarter";
  readonly "last-4-quarters": "presetLast4Quarters";
  readonly "this-year": "presetThisYear";
  readonly "last-year": "presetLastYear";
  readonly "next-year": "presetNextYear";
  readonly "last-3-years": "presetLast3Years";
  readonly "last-5-years": "presetLast5Years";
};
//#endregion