import { Scheme } from "../core/theme.js";
import { ThemeExporter } from "../core/export.js";
import { BrandPreset } from "../core/presets.js";
import { ThemeDesignerOptions, ThemeDesignerState } from "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/designer.d.ts
/** The designer state from the nearest `ThemeDesigner.Root`. */
export declare function useDesigner(): ThemeDesignerState;
/** The designer's root: runs {@link useThemeDesigner} with its options and shares the state with every part inside it. */
declare function Root({ children, className, ...options }: ThemeDesignerOptions & {
  /** The designer parts, in any layout. */
  readonly children: ReactNode;
  /** Classes for the root element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A label above a control, the designer's field rhythm. */
declare function Field({ label, labelId, hint, children, className }: {
  /** The field's label, also the group's accessible name. */
  readonly label: string;
  /** An id for the label element, so a control can point `aria-labelledby` at it. */
  readonly labelId?: string;
  /** A short note at the end of the label row (the current value). */
  readonly hint?: ReactNode;
  /** The control under the label. */
  readonly children: ReactNode;
  /** Classes for the field's root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ThemeDesignerBrandFieldProps {
  /**
   * The quick-pick brands, {@link BRAND_PRESETS} unless given; `[]` hides the row.
   * @default [{ id: "cobalt", label: "Cobalt", color: { l: 0.5, c: 0.17, h: 268 } }, { id: "emerald", label: "Emerald", color: { l: 0.47, c: 0.16, h: 162 } }, { id: "blue", label: "Blue", color: { l: 0.55, c: 0.18, h: 250 } }, { id: "indigo", label: "Indigo", color: { l: 0.5, c: 0.18, h: 270 } }, { id: "violet", label: "Violet", color: { l: 0.55, c: 0.22, h: 290 } }, { id: "pink", label: "Pink", color: { l: 0.62, c: 0.2, h: 340 } }, { id: "rose", label: "Rose", color: { l: 0.6, c: 0.21, h: 12 } }, { id: "orange", label: "Orange", color: { l: 0.65, c: 0.18, h: 50 } }, { id: "amber", label: "Amber", color: { l: 0.7, c: 0.18, h: 75 } }, { id: "lime", label: "Lime", color: { l: 0.7, c: 0.18, h: 130 } }, { id: "cyan", label: "Cyan", color: { l: 0.62, c: 0.14, h: 210 } }, { id: "slate", label: "Slate", color: { l: 0.4, c: 0.03, h: 260 } }]
   */
  readonly presets?: readonly BrandPreset[];
  /** Classes for the field's root. */
  readonly className?: string;
  /** Draws one preset; default a round swatch button. Call `select` to apply it. */
  readonly renderPreset?: (preset: BrandPreset, state: {
    readonly selected: boolean;
    readonly select: () => void;
  }) => ReactNode;
}
/** The brand colour field: a colour input plus a row of preset swatches. */
declare function BrandField({ presets, className, renderPreset }: ThemeDesignerBrandFieldProps): import("react/jsx-runtime").JSX.Element;
/** The base radius slider, with the value in rem and px and a corner preview. */
declare function RadiusField({ className }: {
  /** Classes for the field's root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The density toggle: compact or comfortable. */
declare function DensityField({ className }: {
  /** Classes for the field's root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The greys' tint: cool (Kitora's), tinted with the brand hue, or pure neutral. */
declare function NeutralField({ className }: {
  /** Classes for the field's root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The text contrast target the generator meets: AA (4.5:1) or AAA (7:1). */
declare function ContrastField({ className }: {
  /** Classes for the field's root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Which scheme the preview shows: the page's, light or dark. */
declare function SchemeField({ className }: {
  /** Classes for the field's root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A button that puts the config back to its starting value. */
declare function Reset({ className }: {
  /** Classes for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The children (default: {@link ThemeSampler}) inside a ThemeScope carrying the designed theme. */
declare function Preview({ children, className, scheme }: {
  /** What to show in the designed theme; a {@link ThemeSampler} when omitted. */
  readonly children?: ReactNode;
  /** Classes for the preview's scope element. */
  readonly className?: string;
  /** Pins the preview to a scheme; omit to follow the designer's preview scheme. */
  readonly scheme?: Scheme;
}): import("react/jsx-runtime").JSX.Element;
/** The generated brand ramp, with the step nearest the brand colour marked. */
declare function Scale({ className }: {
  /** Classes for the ramp's list. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Every colour token of one scheme of the designed theme. */
declare function Tokens({ scheme, className }: {
  /** Which scheme's tokens to show. @default "light" */
  readonly scheme?: Scheme;
  /** Classes for the grid root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Contrast audit of both schemes plus every adjustment the generator made. */
declare function Report({ className }: {
  /** Classes for the report's root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ThemeDesignerExportProps {
  /** Classes for the export's root. */
  readonly className?: string;
  /** Classes for the toolbar (format, Copy, Download) and the output block. */
  readonly classNames?: {
    readonly toolbar?: string;
    readonly output?: string;
  };
  /** Formats offered here; default the Root's `exporters`. */
  readonly exporters?: readonly ThemeExporter[];
  /** The selected exporter id, controlled; omit for the first exporter. */
  readonly format?: string;
  /** The starting exporter id when uncontrolled; the first exporter when omitted. */
  readonly defaultFormat?: string;
  /** Called when the user picks a format, with the exporter id. */
  readonly onFormatChange?: (id: string) => void;
}
/** One tab per exporter: the generated text, Copy and Download (through the Root's `actions`). */
declare function Export({ className, classNames, exporters, format, defaultFormat, onFormatChange }: ThemeDesignerExportProps): import("react/jsx-runtime").JSX.Element | null;
/** The Panel's views, in tab order. */
export declare const DESIGNER_SECTIONS: readonly ["preview", "scale", "contrast", "export"];
/** One of {@link DESIGNER_SECTIONS}: a view of the Panel. */
export type DesignerSection = (typeof DESIGNER_SECTIONS)[number];
/** Class names for each region the {@link ThemeDesigner} Panel places. */
export interface ThemeDesignerPanelClassNames {
  readonly controls?: string;
  readonly main?: string;
  readonly tabs?: string;
  readonly preview?: string;
  readonly scale?: string;
  readonly report?: string;
  readonly export?: string;
}
export interface ThemeDesignerPanelProps extends ThemeDesignerOptions {
  /** Replaces the sampler inside the preview. */
  readonly preview?: ReactNode;
  /** Classes for the Panel's root grid. */
  readonly className?: string;
  /** Classes for each region the Panel places. */
  readonly classNames?: ThemeDesignerPanelClassNames;
  /** The open view, controlled; omit for uncontrolled starting at `defaultSection`. */
  readonly section?: DesignerSection;
  /** The starting view when uncontrolled. @default "preview" */
  readonly defaultSection?: DesignerSection;
  /** Called when the user opens another view, with its id. */
  readonly onSectionChange?: (section: DesignerSection) => void;
}
/** The ready-made designer, built only from the parts above. `preview` replaces the sampler. */
declare function Panel({ preview, className, classNames, section: sectionProp, defaultSection, onSectionChange, ...options }: ThemeDesignerPanelProps): import("react/jsx-runtime").JSX.Element;
/** The theme designer: `ThemeDesigner.Root` + parts, or `ThemeDesigner.Panel` ready-made. */
export declare const ThemeDesigner: {
  Root: typeof Root;
  Field: typeof Field;
  BrandField: typeof BrandField;
  RadiusField: typeof RadiusField;
  DensityField: typeof DensityField;
  NeutralField: typeof NeutralField;
  ContrastField: typeof ContrastField;
  SchemeField: typeof SchemeField;
  Reset: typeof Reset;
  Preview: typeof Preview;
  Scale: typeof Scale;
  Tokens: typeof Tokens;
  Report: typeof Report;
  Export: typeof Export;
  Panel: typeof Panel;
};
//#endregion
export {};