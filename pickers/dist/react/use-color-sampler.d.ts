import { ColorSampler } from "../core/adapters.js";
import "../core/index.js";
//#region src/react/use-color-sampler.d.ts
/** What `useColorSampler` returns: whether sampling works here, the sample call, and the button's name. */
export interface ColorSamplerState {
  /** Whether the sampler can run here (false on the server and the first hydration pass). */
  readonly supported: boolean;
  /** Opens the sampler; resolves canonical hex, or null when cancelled. */
  readonly sample: () => Promise<string | null>;
  /** The accessible name of the sampler button. */
  readonly label: string;
}
/** Default accessible name of a sampler button. */
export declare const DEFAULT_SAMPLER_LABEL = "Pick a colour from the screen";
/** Wraps a sampler (default the browser EyeDropper) for a button (see file header). */
export declare function useColorSampler(sampler?: ColorSampler): ColorSamplerState;
//#endregion