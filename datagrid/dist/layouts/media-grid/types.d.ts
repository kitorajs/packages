import { LayoutCtx } from "../types.js";
import { ReactNode } from "react";
//#region src/layouts/media-grid/types.d.ts
/** Asset kinds the default thumb renderer can paint. */
export type MediaGridKind = 'image' | 'video' | 'audio' | 'pdf' | 'document' | 'archive' | 'code' | 'folder' | 'unknown';
/** Card aspect ratio shorthand. */
export type MediaGridAspect = 'square' | '4/3' | '16/9' | '3/4' | 'auto';
/** Responsive column count breakpoints (Tailwind-aware). */
export interface MediaGridColumns {
  default?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}
/** Per-card action descriptor — rendered in the hover overlay. */
export interface MediaGridAction<TRow> {
  /** Stable id. */
  id: string;
  /** Tooltip / aria-label. */
  label: string;
  /** Lucide icon component. */
  Icon: React.ComponentType<{
    size?: number;
    className?: string;
  }>;
  /** Click handler. */
  onClick: (row: TRow) => void;
  /** Hide the action for a given row. */
  hidden?: (row: TRow) => boolean;
}
/**
 * Props the layout factory accepts. Every renderer slot is optional —
 * defaults are exported below for composition.
 */
export interface MediaGridOptions<TRow> {
  /** Thumbnail source URL. Required for image / video thumbs. */
  thumbUrl?: (row: TRow) => string | undefined;
  /** Asset kind for default thumb fallback. */
  thumbKind?: (row: TRow) => MediaGridKind;
  /** Card title — defaults to first column value. */
  title?: (row: TRow) => ReactNode;
  /** Card subtitle — defaults to none. */
  subtitle?: (row: TRow) => ReactNode;
  /** Per-card hover actions (Preview / Open / etc). */
  actions?: (row: TRow) => MediaGridAction<TRow>[];
  /** Body click outside of select mode. Default: no-op. */
  onOpen?: (row: TRow) => void;
  /**
   * Card aspect ratio.
   * @default "square"
   */
  aspect?: MediaGridAspect;
  /** Responsive column counts. */
  columns?: MediaGridColumns;
  /** Enable drag-rectangle (rubber-band) selection. Default `true`. */
  enableRubberBand?: boolean;
  /** Enable long-press to enter select mode on touch. Default `true`. */
  enableLongPress?: boolean;
  /** Enable keyboard nav (arrows / space / ⌘A / Esc). Default `true`. */
  enableKeyboardNav?: boolean;
  /**
   * Enable drag-to-reorder (DnD kit). Requires the adapter to implement
   * `moveRow` (single) or `bulkMoveRows` (multi). Dragging a card
   * that's part of the selection moves the whole selection.
   * Default `true` when an adapter mutator exists, no-op otherwise.
   */
  enableDragReorder?: boolean;
  /** Override the entire card. Caller responsible for selection wiring. */
  Card?: React.ComponentType<MediaGridCardProps<TRow>>;
  /** Override the thumb. Default: image when `thumbUrl`, else kind-icon. */
  Thumb?: React.ComponentType<MediaGridThumbProps<TRow>>;
  /** Override the checkbox affordance. Default: circle check top-left. */
  Checkbox?: React.ComponentType<MediaGridCheckboxProps>;
  /** Override the action overlay. Default: bottom-right icon row. */
  ActionOverlay?: React.ComponentType<MediaGridActionOverlayProps<TRow>>;
  /** Override the meta (title + subtitle) below the thumb. */
  Meta?: React.ComponentType<MediaGridMetaProps<TRow>>;
  /** Slot rendered absolutely above the thumb (badges, hover-only chip). */
  thumbOverlay?: (row: TRow, selected: boolean) => ReactNode;
}
export interface MediaGridCardProps<TRow> {
  /** The card's row. */
  row: TRow;
  /** The row's id. */
  rowId: string;
  /** Whether the card is selected. */
  selected: boolean;
  /** Whether the grid is in select mode, where a click toggles instead of opening. */
  selectMode: boolean;
  /** The media grid's options, for the card's renderers and accessors. */
  options: MediaGridOptions<TRow>;
  /** The layout context: columns, actions and grid state. */
  ctx: LayoutCtx<TRow>;
  /** Called to toggle the card's selection, with the click or key event (Shift extends a range). */
  onToggle: (event?: React.MouseEvent | React.KeyboardEvent) => void;
  /** Called to open the card. */
  onOpen: () => void;
}
export interface MediaGridThumbProps<TRow> {
  /** The card's row. */
  row: TRow;
  /** The asset kind, which picks the fallback icon. */
  kind: MediaGridKind;
  /** URL of the image or video; the kind's icon shows without one. */
  src?: string;
  /** The thumb's aspect ratio. */
  aspect: MediaGridAspect;
}
export interface MediaGridCheckboxProps {
  /** Whether the card is selected. */
  checked: boolean;
  /** Accessible name, e.g. "Select sunset.jpg"; an icon-only checkbox has no text of its own. */
  label: string;
  /** True while card is hovered or selected — caller controls visibility. */
  visible: boolean;
  /** Called when the check is clicked, with the new state and the click event. */
  onChange: (next: boolean, event?: React.MouseEvent) => void;
}
export interface MediaGridActionOverlayProps<TRow> {
  /** The card's row. */
  row: TRow;
  /** The actions to show, minus those whose `hidden` returns true for the row. */
  actions: MediaGridAction<TRow>[];
  /** Hidden while in select mode so clicks land on the card. */
  hidden: boolean;
}
export interface MediaGridMetaProps<TRow> {
  /** The card's row. */
  row: TRow;
  /** The title line; nothing shows when both lines are empty. */
  title: ReactNode;
  /** The subtitle line. */
  subtitle: ReactNode;
}
//#endregion