import { TourController } from "../react/tour.js";
import "../react/index.js";
import { TourMessages } from "./messages.js";
//#region src/ui/context.d.ts
/** What `<Tour.Root>` hands its parts: the tour controller and the resolved messages. */
export interface TourContextValue {
  readonly tour: TourController<unknown>;
  readonly messages: TourMessages;
}
/** Carries the tour and its messages from `<Tour.Root>` to the `Tour.*` parts; null outside a root. */
export declare const TourContext: import("react").Context<TourContextValue | null>;
/** Reads the nearest `<Tour.Root>`'s tour and messages; throws outside one. */
export declare function useTourContext(): TourContextValue;
//#endregion