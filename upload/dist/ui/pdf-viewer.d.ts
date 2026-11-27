//#region src/ui/pdf-viewer.d.ts
/** Props for {@link PdfViewer}. */
export interface PdfViewerProps {
  /** URL of the PDF. */
  readonly src: string;
  /** Shown in the header and used as the download name. @default "document.pdf" */
  readonly name?: string;
  /** Start page (the `#page=` open parameter Chrome, Edge and Firefox honour). */
  readonly page?: number;
  /** Hide the browser viewer's own toolbar (`#toolbar=0`). */
  readonly hideBrowserToolbar?: boolean;
  /** Extra classes for the root element. */
  readonly className?: string;
}
/** True when the browser says it renders PDFs inline (`navigator.pdfViewerEnabled`); unknown counts as yes. */
export declare function canRenderPdfInline(): boolean;
/** Builds the URL with PDF open parameters. */
export declare function pdfUrl(src: string, options?: {
  readonly page?: number;
  readonly hideBrowserToolbar?: boolean;
}): string;
/** An inline PDF with open and download actions. */
export declare function PdfViewer({ src, name, page, hideBrowserToolbar, className }: PdfViewerProps): import("react/jsx-runtime").JSX.Element;
//#endregion