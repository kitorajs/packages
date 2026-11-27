import { Occurrence } from "../core/model.js";
import "../core/index.js";
import { CalendarViewProps } from "./shared.js";
//#region src/ui/month.d.ts
export interface MonthViewProps extends CalendarViewProps {
  /** Lanes shown per day before "+N more". */
  readonly maxLanes?: number;
  /** Always six weeks (steady height) or only the weeks the month touches. */
  readonly fixedWeeks?: boolean;
  /** "+N more" clicked; defaults to `onDayClick`. */
  readonly onShowMore?: (day: Date, occurrences: readonly Occurrence[]) => void;
  /** Classes for the grid's root element; the same as `classNames.root`. */
  readonly className?: string;
}
/** The month view: a grid of weeks with all-day and timed events as bars in lanes, "+N more" overflow, and drag to move or create. */
export declare function MonthView(props: MonthViewProps): import("react/jsx-runtime").JSX.Element;
//#endregion