import { AspectPreset, CropArea, CropView } from "../core/crop.js";
import { CropExportOptions } from "../dom/canvas.js";
import { Ref } from "react";
//#region src/ui/image-cropper.d.ts
/** Imperative handle: export the crop. */
export interface ImageCropperHandle {
  /** The crop as an image. `width` defaults to the crop's size in source pixels (capped at 4096). */
  toBlob(options?: CropExportOptions): Promise<Blob>;
  /** The crop in source pixels, for a server to reproduce. */
  area(): CropArea | undefined;
  reset(): void;
}
/** Props for {@link ImageCropper}. */
export interface ImageCropperProps {
  /** URL of the image to crop. */
  readonly src: string;
  /**
   * Aspect choices shown; the default is {@link ASPECT_PRESETS}. Pass one to lock it (the picker hides).
   * @default [{ id: "original", label: "Original", ratio: undefined }, { id: "1:1", label: "1:1", ratio: 1 }, { id: "4:3", label: "4:3", ratio: 4 / 3 }, { id: "3:2", label: "3:2", ratio: 3 / 2 }, { id: "16:9", label: "16:9", ratio: 16 / 9 }, { id: "4:5", label: "4:5", ratio: 4 / 5 }, { id: "9:16", label: "9:16", ratio: 9 / 16 }]
   */
  readonly aspects?: readonly AspectPreset[];
  /** Controlled preset id; omit for uncontrolled (`defaultAspect`). */
  readonly aspect?: string;
  /** Starting preset id; default the first. */
  readonly defaultAspect?: string;
  /** Every preset change (picker or `aspect` host). */
  readonly onAspectChange?: (aspectId: string) => void;
  /** `round` masks the frame as a circle (avatars); the export stays square. @default "rect" */
  readonly shape?: "rect" | "round";
  /** Stage height in px. @default 320 */
  readonly height?: number;
  /** Hide the toolbar under the stage. */
  readonly hideControls?: boolean;
  /** Fires as the crop changes. */
  readonly onChange?: (area: CropArea, view: CropView) => void;
  /** Receives the handle that exports the crop. */
  readonly ref?: Ref<ImageCropperHandle>;
  /** Extra classes for the root element. */
  readonly className?: string;
  /** Extra classes for the root, the stage and the toolbar. @default {} */
  readonly classNames?: {
    readonly root?: string;
    readonly stage?: string;
    readonly controls?: string;
  };
  /** Accessible name. @default "Crop image" */
  readonly label?: string;
}
/** Crops, zooms and rotates an image under a fixed frame. */
export declare function ImageCropper({ src, aspects, aspect, defaultAspect, onAspectChange, shape, height, hideControls, onChange, ref, className, classNames, label }: ImageCropperProps): import("react/jsx-runtime").JSX.Element;
//#endregion