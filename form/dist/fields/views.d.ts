import { FieldView } from "../react/hooks.js";
import "../react/index.js";
//#region src/fields/views.d.ts
/** Default separator of {@link views.commaList}: the wire format the rebuilds store (`"pos,web"`). */
export declare const COMMA_LIST_SEPARATOR = ",";
/**
 * A `string[]` control (multi-select, checkbox group) over a separator-joined
 * string. Empty / non-string stored values read as `[]`; blanks are dropped on
 * read so `"a,,b"` and `"a, b"` both show `["a", "b"]`.
 */
declare function commaList(separator?: string): FieldView;
/**
 * A choice control (radio, segmented, select) whose option values are string
 * keys over stored values of any type: `choice({ yes: true, no: false })` shows
 * `"yes"` for a stored `true` and writes `true` when "yes" is picked. A stored
 * value with no key reads as `""` (nothing selected); an unknown key writes nothing.
 */
declare function choice(map: Readonly<Record<string, unknown>>): FieldView;
/**
 * A switch / checkbox over a non-boolean value: on while the stored value is
 * non-empty (not `off`, null, undefined, `""` or `[]`). Turning it off writes
 * `off`; turning it on keeps a non-empty previous value, else writes `on`.
 */
declare function nonEmpty(off: unknown, on?: unknown): FieldView;
/** The opt-in view helpers: `view={views.commaList()}`. */
export declare const views: {
  readonly commaList: typeof commaList;
  readonly choice: typeof choice;
  readonly nonEmpty: typeof nonEmpty;
};
//#endregion
export {};