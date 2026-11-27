import { CalendarViewProps } from "./shared.js";
//#region src/ui/agenda.d.ts
export interface AgendaViewProps extends CalendarViewProps {
  /** Days listed from `date`. */
  readonly days?: number;
  /** Classes for the list's root element. */
  readonly className?: string;
}
/** A list of the coming days' events, one section per day with times, for small screens and quick scans. */
export declare function AgendaView(props: AgendaViewProps): import("react/jsx-runtime").JSX.Element;
//#endregion