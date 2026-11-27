import { Attachment } from "../core/types.js";
import { AttachmentRules, SlashCommand } from "../core/composer.js";
import { SendInput } from "../core/store.js";
import { AttachmentAdapter } from "../dom/index.js";
import { FileDrop } from "./use-file-drop.js";
import { ChangeEvent, ClipboardEvent, KeyboardEvent, RefCallback } from "react";
//#region src/react/use-composer.d.ts
/** Tallest the textarea grows before it scrolls, px. */
export declare const COMPOSER_MAX_HEIGHT_PX = 220;
/** The commands, file rules, draft state and submit behaviour {@link useComposer} runs with. */
export interface UseComposerOptions {
  /** The commands the `/` menu offers; none when unset. */
  readonly commands?: readonly SlashCommand[];
  /**
   * Runs when a message starting with a known `/command` is sent. Return true when handled
   * (the text is cleared and nothing is sent); false sends the text as a normal message.
   */
  readonly onCommand?: (command: SlashCommand, argument: string) => boolean;
  /** Turns file intake off when false; default true. */
  readonly allowFiles?: boolean;
  /** The size, count and type limits for attached files. */
  readonly attachmentRules?: AttachmentRules;
  /** How a File becomes an Attachment (upload, object URL, …); default `objectUrlAttachments`. */
  readonly attachmentAdapter?: AttachmentAdapter;
  /** Called when a file is refused (too big, wrong type, too many) or the adapter throws. */
  readonly onReject?: (reason: string) => void;
  /** Controlled draft, for hosts that keep drafts per conversation. */
  readonly value?: string;
  /** The draft text it starts with when uncontrolled; empty when unset. */
  readonly defaultValue?: string;
  /** Called when the draft text changes, with the new text. */
  readonly onValueChange?: (value: string) => void;
  /** Controlled attachments. */
  readonly files?: readonly Attachment[];
  /** The attachments it starts with when uncontrolled; none when unset. */
  readonly defaultFiles?: readonly Attachment[];
  /** Called when files are added or removed, with the new list. */
  readonly onFilesChange?: (files: readonly Attachment[]) => void;
  /** What Send does; default `store.send(input)`. */
  readonly onSubmit?: (input: SendInput) => void;
  /** Tallest the textarea grows, px; default COMPOSER_MAX_HEIGHT_PX. */
  readonly maxHeightPx?: number;
}
/** The `/` command menu's state: whether it is open, the matching commands, the active one, and the ids and actions that drive it. */
export interface ComposerMenu {
  readonly open: boolean;
  readonly matches: readonly SlashCommand[];
  readonly activeIndex: number;
  readonly listId: string;
  readonly optionId: (index: number) => string;
  readonly setActive: (index: number) => void;
  readonly pick: (command: SlashCommand) => void;
  readonly close: () => void;
}
/** The composer's draft, files, slash menu and send / stop actions, with the props to spread on the textarea, file input and drop zone. */
export interface ComposerController {
  readonly text: string;
  readonly setText: (text: string) => void;
  readonly files: readonly Attachment[];
  readonly addFiles: (list: FileList | readonly File[]) => Promise<void>;
  readonly removeFile: (id: string) => void;
  readonly allowFiles: boolean;
  readonly attachmentRules: AttachmentRules | undefined;
  readonly streaming: boolean;
  readonly canSend: boolean;
  /** The textarea once mounted: the slash menu's roving binding takes its keys there. */
  readonly inputElement: HTMLTextAreaElement | null;
  readonly submit: () => void;
  readonly stop: () => void;
  readonly openFilePicker: () => void;
  readonly menu: ComposerMenu;
  /** Spread on the textarea (or any element that edits the draft). */
  readonly inputProps: {
    readonly ref: RefCallback<HTMLTextAreaElement>;
    readonly value: string;
    readonly onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
    readonly onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
    readonly onPaste: (e: ClipboardEvent<HTMLTextAreaElement>) => void;
    readonly onSelect: (e: {
      readonly currentTarget: HTMLTextAreaElement;
    }) => void;
    readonly role: "combobox" | undefined;
    readonly "aria-autocomplete": "list" | undefined;
    readonly "aria-expanded": boolean | undefined;
    readonly "aria-controls": string | undefined;
  };
  /** OS file drops: `bridgeRef` on a stable ancestor, `zoneRef` on the box. */
  readonly fileDrop: FileDrop;
  /** Spread on a hidden `<input type="file">` (the upload kit's picker: out of the tab order, hidden from assistive tech, reset after each pick). */
  readonly fileInputProps: {
    readonly ref: RefCallback<HTMLInputElement>;
    readonly type: "file";
    readonly multiple: true;
    readonly hidden: true;
    readonly tabIndex: -1;
    readonly "aria-hidden": true;
    readonly accept: string | undefined;
    readonly onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  };
}
/** The composer's logic for the nearest chat: draft text, slash commands, attachments, Enter to send, Stop while streaming. The styled `Composer` parts run on it. */
export declare function useComposer(options?: UseComposerOptions): ComposerController;
//#endregion