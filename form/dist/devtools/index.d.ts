import { InspectableForm, RECORD_KEYS, RecordKey, RenderStat, TIMELINE_LIMIT, TimelineLine, countRenders, previewValue, recordDiff, timelineLine } from "./model.js";
import { DevtoolsTab, FormDevtoolsProps } from "./panel.js";
//#region src/devtools/index.d.ts
/** The form inspector (state, events, validation trace, render counts, model JSON). Renders nothing in production. */
export declare function FormDevtools(props: FormDevtoolsProps): import("react/jsx-runtime").JSX.Element | null;
/** True when this build includes the inspector (a development build). */
export declare const FORM_DEVTOOLS_ENABLED: boolean;
//#endregion
export { type DevtoolsTab, type FormDevtoolsProps, type InspectableForm, RECORD_KEYS, type RecordKey, type RenderStat, TIMELINE_LIMIT, type TimelineLine, countRenders, previewValue, recordDiff, timelineLine };