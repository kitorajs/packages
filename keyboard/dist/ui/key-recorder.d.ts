//#region src/ui/key-recorder.d.ts
export interface KeyRecorderProps {
  /** The recorded binding (`Mod+K Mod+S`), `""` before the first press. */
  readonly value: string;
  /** Called on each recorded chord, with the new binding (a full binding starts over with the new chord). */
  readonly onChange: (value: string) => void;
  /** Enter, or the field lost focus with a value when `commitOnBlur`. */
  readonly onCommit?: (value: string) => void;
  /** Called when Escape is pressed (unless `captureAll`). */
  readonly onCancel?: () => void;
  /**
   * Chords per binding (VS Code's limit).
   * @default 2
   */
  readonly maxChords?: number;
  /**
   * Shown while the field is empty.
   * @default "Press keys…"
   */
  readonly placeholder?: string;
  /** Accessible name. */
  readonly label: string;
  /** Whether the field takes focus on mount. */
  readonly autoFocus?: boolean;
  /** Extra classes for the field. */
  readonly className?: string;
  /**
   * Whether Enter and Escape are recorded like any key (no commit), for the editor's search-by-keys field.
   * @default false
   */
  readonly captureAll?: boolean;
}
/** A field that records key presses as a binding while focused; keyboard dispatch is paused while it has focus. */
export declare function KeyRecorder({ value, onChange, onCommit, onCancel, maxChords, placeholder, label, autoFocus, className, captureAll }: KeyRecorderProps): import("react/jsx-runtime").JSX.Element;
//#endregion