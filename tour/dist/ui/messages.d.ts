//#region src/ui/messages.d.ts
/** Every text the styled tour, checklist, hotspot and what's-new parts render; override any of them per instance. */
export interface TourMessages {
  readonly next: string;
  readonly back: string;
  readonly done: string;
  readonly skip: string;
  readonly close: string;
  readonly gotIt: string;
  readonly progress: (current: number, total: number) => string;
  readonly checklistTitle: string;
  readonly checklistDone: string;
  readonly dismiss: string;
  readonly whatsNew: string;
  readonly markAllRead: string;
  readonly nothingNew: string;
  readonly openHotspot: string;
  readonly tourName: string;
  readonly expandChecklist: string;
  readonly collapseChecklist: string;
  readonly checklistProgress: string;
  readonly optional: string;
  readonly newBadge: string;
  /** The stepper's default accessible name; matches feedback's `DEFAULT_STEPPER_LABEL` (pass `aria-label` to `Stepper.Root` to change it). */
  readonly stepperLabel: string;
}
/** The built-in English texts. */
export declare const DEFAULT_TOUR_MESSAGES: TourMessages;
/** The built-in texts with `partial`'s overrides on top. */
export declare function resolveMessages(partial?: Partial<TourMessages>): TourMessages;
//#endregion