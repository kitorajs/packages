"use client";
import { KEYMAP_LAYERS } from "../core/vocabulary.js";
import { compileWhen } from "../core/when.js";
import { withModifier } from "../core/a11y.js";
import { useKeyboard } from "../react/provider.js";
import { useKeyboardValue } from "../react/hooks.js";
import { ProviderKbd, useDisplayPlatform } from "./kbd.js";
import { KeyRecorder } from "./key-recorder.js";
import { addBinding, addModifier, buildEditorRows, changeWhen, checkKeymapImport, exportKeymapText, filterRows, findConflicts, isCharacterRow, rebind, removeBinding, resetCommand } from "./editor-model.js";
import { CharacterKeysSwitch } from "./a11y.js";
import { ICONS } from "./icons.js";
import { useId, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kitora/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@kitora/ui/table";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/shortcuts-editor.tsx
const SOURCE_LABEL = {
	default: "Default",
	plugin: "Plugin",
	user: "User"
};
/** The source filter's choices: every source, then each layer. */
const SOURCE_ITEMS = [{
	value: "all",
	label: "All sources"
}, ...KEYMAP_LAYERS.map((layer) => ({
	value: layer,
	label: SOURCE_LABEL[layer]
}))];
const CONTROL = "h-7 rounded-md border bg-background px-2 text-[12px] focus-visible:outline-2 focus-visible:outline-ring";
const TOOL_BUTTON = "inline-flex h-7 items-center gap-1.5 rounded-md border bg-background px-2 text-[12px] font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-pressed:border-primary/50 aria-pressed:bg-primary/10 aria-pressed:text-foreground";
const ICON_BUTTON = "inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";
/** The full shortcuts editor over the provider's engine. */
function ShortcutsEditor({ className, exportFileName = "keybindings.json" }) {
	const keyboard = useKeyboard();
	const platform = useDisplayPlatform();
	const rows = useKeyboardValue(buildEditorRows, KEYMAP_KINDS);
	const characterKeys = useKeyboardValue((engine) => engine.characterKeys(), SETTINGS_KINDS);
	const [text, setText] = useState("");
	const [keysMode, setKeysMode] = useState(false);
	const [recordedSearch, setRecordedSearch] = useState("");
	const [source, setSource] = useState("all");
	const [modifiedOnly, setModifiedOnly] = useState(false);
	const [selected, setSelected] = useState(0);
	const [editing, setEditing] = useState(null);
	const [importOpen, setImportOpen] = useState(false);
	const [notice, setNotice] = useState(null);
	const tableRef = useRef(null);
	const searchId = useId();
	const visible = useMemo(() => filterRows(rows, {
		text: keysMode ? "" : text,
		keys: keysMode ? recordedSearch : null,
		source,
		modifiedOnly
	}, platform), [
		rows,
		text,
		keysMode,
		recordedSearch,
		source,
		modifiedOnly,
		platform
	]);
	const current = Math.min(selected, Math.max(0, visible.length - 1));
	const apply = (next, message) => {
		keyboard.keymap.importUser(next);
		setNotice(message);
	};
	const user = () => keyboard.keymap.exportUser();
	const focusRow = (index) => {
		setSelected(index);
		requestAnimationFrame(() => tableRef.current?.querySelector(`[data-row-index="${index}"]`)?.focus());
	};
	const onRowKeyDown = (event, index, row) => {
		if (event.target !== event.currentTarget) return;
		const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
		if (event.key === "ArrowDown" && plain) {
			event.preventDefault();
			focusRow(Math.min(visible.length - 1, index + 1));
		} else if (event.key === "ArrowUp" && plain) {
			event.preventDefault();
			focusRow(Math.max(0, index - 1));
		} else if (event.key === "Home" && plain) {
			event.preventDefault();
			focusRow(0);
		} else if (event.key === "End" && plain) {
			event.preventDefault();
			focusRow(visible.length - 1);
		} else if (event.key === "Enter" && plain) {
			event.preventDefault();
			setEditing({
				rowKey: row.key,
				mode: "rebind"
			});
		} else if ((event.key === "Delete" || event.key === "Backspace") && plain && row.rule) {
			event.preventDefault();
			apply(removeBinding(user(), row), `Removed ${row.keyText ?? ""} from “${row.title}”`);
		}
	};
	const finishEdit = (index) => {
		setEditing(null);
		focusRow(index);
	};
	const exportFile = () => {
		const blob = new Blob([exportKeymapText(keyboard)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = exportFileName;
		link.click();
		URL.revokeObjectURL(url);
		setNotice(`Exported ${keyboard.keymap.exportUser().length} user rules`);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-2 text-[13px]", className),
		"data-kb-editor": "",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-1.5",
				children: [
					/* @__PURE__ */ jsx("div", {
						className: "relative min-w-56 flex-1",
						children: keysMode ? /* @__PURE__ */ jsx(KeyRecorder, {
							value: recordedSearch,
							onChange: setRecordedSearch,
							label: "Search by keys",
							placeholder: "Press the keys to search…",
							captureAll: true,
							autoFocus: true,
							className: "w-full"
						}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
							className: "pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-muted-foreground",
							children: ICONS.search
						}), /* @__PURE__ */ jsx("input", {
							id: searchId,
							type: "search",
							value: text,
							onChange: (event) => setText(event.target.value),
							placeholder: "Search commands, keys or when…",
							"aria-label": "Search keybindings",
							className: cn(CONTROL, "w-full pl-7"),
							"data-kb-editor-search": ""
						})] })
					}),
					/* @__PURE__ */ jsx(IconName, {
						label: "Search by pressing keys",
						children: /* @__PURE__ */ jsxs("button", {
							type: "button",
							className: TOOL_BUTTON,
							"aria-pressed": keysMode,
							onClick: () => {
								setKeysMode((value) => !value);
								setRecordedSearch("");
							},
							children: [ICONS.keyboard, "Record keys"]
						})
					}),
					keysMode && recordedSearch ? /* @__PURE__ */ jsx("button", {
						type: "button",
						className: TOOL_BUTTON,
						onClick: () => setRecordedSearch(""),
						children: "Clear keys"
					}) : null,
					/* @__PURE__ */ jsxs(Select, {
						items: SOURCE_ITEMS,
						value: source,
						onValueChange: (next) => next !== null && setSource(toSource(next)),
						children: [/* @__PURE__ */ jsx(SelectTrigger, {
							size: "sm",
							"aria-label": "Source",
							className: "text-[12px]",
							children: /* @__PURE__ */ jsx(SelectValue, {})
						}), /* @__PURE__ */ jsx(SelectContent, {
							alignItemWithTrigger: false,
							className: "text-[12px]",
							children: SOURCE_ITEMS.map((item) => /* @__PURE__ */ jsx(SelectItem, {
								value: item.value,
								children: item.label
							}, item.value))
						})]
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: TOOL_BUTTON,
						"aria-pressed": modifiedOnly,
						onClick: () => setModifiedOnly((value) => !value),
						children: "Modified only"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "ml-auto text-[12px] text-muted-foreground tabular-nums",
						"aria-live": "polite",
						children: /* @__PURE__ */ jsxs("bdi", { children: [
							visible.length,
							" of ",
							rows.length
						] })
					}),
					/* @__PURE__ */ jsx(CharacterKeysSwitch, {}),
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						className: TOOL_BUTTON,
						"aria-expanded": importOpen,
						onClick: () => setImportOpen((value) => !value),
						children: [ICONS.upload, "Import"]
					}),
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						className: TOOL_BUTTON,
						onClick: exportFile,
						"data-kb-export": "",
						children: [ICONS.download, "Export"]
					})
				]
			}),
			importOpen ? /* @__PURE__ */ jsx(ImportPanel, {
				onClose: () => setImportOpen(false),
				onImported: (count) => {
					setImportOpen(false);
					setNotice(`Imported ${count} user rules`);
				}
			}) : null,
			notice ? /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2 text-[12px] text-muted-foreground",
				role: "status",
				children: [/* @__PURE__ */ jsx("span", {
					"data-kb-editor-notice": "",
					children: notice
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					className: ICON_BUTTON,
					"aria-label": "Dismiss",
					onClick: () => setNotice(null),
					children: ICONS.close
				})]
			}) : null,
			/* @__PURE__ */ jsx("div", {
				className: "overflow-hidden rounded-md border",
				children: /* @__PURE__ */ jsxs(Table, {
					className: "text-[13px]",
					children: [/* @__PURE__ */ jsx(TableHeader, {
						className: "bg-muted/40",
						children: /* @__PURE__ */ jsxs(TableRow, {
							className: "hover:bg-transparent",
							children: [
								/* @__PURE__ */ jsx(TableHead, {
									className: "h-7 w-[34%] px-2 text-[12px] text-muted-foreground",
									children: "Command"
								}),
								/* @__PURE__ */ jsx(TableHead, {
									className: "h-7 w-[22%] px-2 text-[12px] text-muted-foreground",
									children: "Keybinding"
								}),
								/* @__PURE__ */ jsx(TableHead, {
									className: "h-7 px-2 text-[12px] text-muted-foreground",
									children: "When"
								}),
								/* @__PURE__ */ jsx(TableHead, {
									className: "h-7 w-24 px-2 text-[12px] text-muted-foreground",
									children: "Source"
								}),
								/* @__PURE__ */ jsx(TableHead, {
									className: "h-7 w-36 px-2 text-right text-[12px] text-muted-foreground",
									children: /* @__PURE__ */ jsx("span", {
										className: "sr-only",
										children: "Actions"
									})
								})
							]
						})
					}), /* @__PURE__ */ jsxs(TableBody, {
						ref: tableRef,
						children: [visible.length === 0 ? /* @__PURE__ */ jsx(TableRow, {
							className: "hover:bg-transparent",
							children: /* @__PURE__ */ jsx(TableCell, {
								colSpan: 5,
								className: "py-6 text-center text-muted-foreground",
								children: "No keybindings match."
							})
						}) : null, visible.map((row, index) => {
							const isEditing = editing?.rowKey === row.key;
							return /* @__PURE__ */ jsx(EditorRowView, {
								row,
								index,
								selected: index === current,
								editing: isEditing ? editing.mode : null,
								characterKeys,
								onSelect: () => setSelected(index),
								onKeyDown: (event) => onRowKeyDown(event, index, row),
								onEdit: (mode) => setEditing({
									rowKey: row.key,
									mode
								}),
								onRemove: () => apply(removeBinding(user(), row), `Removed ${row.keyText ?? ""} from “${row.title}”`),
								onReset: () => apply(resetCommand(user(), row.commandId), `Reset “${row.title}” to its defaults`),
								onAddModifier: () => apply(addModifier(user(), row), `Bound ${withModifier(row.keyText ?? "")} to “${row.title}”`),
								onCancel: () => finishEdit(index),
								onSaveKeys: (mode, keys) => {
									apply(mode === "add" ? addBinding(user(), row.commandId, keys, row.when === "(function)" ? null : row.when) : rebind(user(), row, keys), `Bound ${keys} to “${row.title}”`);
									finishEdit(index);
								},
								onSaveWhen: (when) => {
									apply(changeWhen(user(), row, when), `Changed when of “${row.title}”`);
									finishEdit(index);
								}
							}, row.key);
						})]
					})]
				})
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-[11px] text-muted-foreground",
				children: "↑ ↓ move · Enter or double-click records a new key · Delete removes · edits are saved to your user keymap."
			})
		]
	});
}
const KEYMAP_KINDS = ["keymap", "commands"];
const SETTINGS_KINDS = ["settings"];
function toSource(value) {
	return KEYMAP_LAYERS.find((layer) => layer === value) ?? "all";
}
function EditorRowView({ row, index, selected, editing, characterKeys, onSelect, onKeyDown, onEdit, onRemove, onReset, onAddModifier, onCancel, onSaveKeys, onSaveWhen }) {
	const character = isCharacterRow(row);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(TableRow, {
		tabIndex: selected ? 0 : -1,
		"data-row-index": index,
		"data-command": row.commandId,
		"aria-selected": selected,
		onFocus: onSelect,
		onClick: onSelect,
		onDoubleClick: () => onEdit("rebind"),
		onKeyDown,
		className: cn("group h-7 outline-none focus-visible:bg-primary/10 focus-visible:shadow-[inset_2px_0_0] focus-visible:shadow-primary", selected && "bg-muted/40"),
		children: [
			/* @__PURE__ */ jsx(TableCell, {
				className: "max-w-0 px-2 py-1",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex min-w-0 items-baseline gap-2 overflow-hidden whitespace-nowrap",
					children: [/* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "font-medium",
						children: row.title
					}), /* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "font-mono text-[11px] text-muted-foreground",
						children: row.commandId
					})]
				})
			}),
			/* @__PURE__ */ jsx(TableCell, {
				className: "px-2 py-1",
				children: row.keyText ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ jsx("span", {
						className: cn(character && !characterKeys && "line-through opacity-50"),
						children: /* @__PURE__ */ jsx(ProviderKbd, { binding: row.keyText })
					}), character && !characterKeys ? /* @__PURE__ */ jsx(IconName, {
						label: "Single-key shortcuts are off; add a modifier to keep this one",
						hint: true,
						children: /* @__PURE__ */ jsx("span", {
							"data-kb-character-off": "",
							className: "text-[11px] text-muted-foreground",
							children: "off"
						})
					}) : null]
				}) : /* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground",
					children: "—"
				})
			}),
			/* @__PURE__ */ jsx(TableCell, {
				className: "max-w-0 px-2 py-1 font-mono text-[11px] text-muted-foreground",
				onDoubleClick: (event) => {
					if (!row.rule || row.when === "(function)") return;
					event.stopPropagation();
					onEdit("when");
				},
				children: /* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					className: "block",
					children: row.when ?? ""
				})
			}),
			/* @__PURE__ */ jsx(TableCell, {
				className: "px-2 py-1",
				children: row.source ? /* @__PURE__ */ jsx(SourceBadge, {
					layer: row.source,
					name: row.sourceName
				}) : null
			}),
			/* @__PURE__ */ jsx(TableCell, {
				className: "px-1 py-0.5 text-right",
				children: /* @__PURE__ */ jsxs("div", {
					className: cn("inline-flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100", selected && "opacity-100"),
					children: [
						/* @__PURE__ */ jsx(IconName, {
							label: "Change keybinding (Enter)",
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								tabIndex: -1,
								className: ICON_BUTTON,
								"aria-label": `Change keybinding of ${row.title}`,
								onClick: () => onEdit("rebind"),
								children: ICONS.edit
							})
						}),
						/* @__PURE__ */ jsx(IconName, {
							label: "Add keybinding",
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								tabIndex: -1,
								className: ICON_BUTTON,
								"aria-label": `Add keybinding to ${row.title}`,
								onClick: () => onEdit("add"),
								children: ICONS.plus
							})
						}),
						character ? /* @__PURE__ */ jsx(IconName, {
							label: `Add Alt so it is not a single-key shortcut`,
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								tabIndex: -1,
								className: ICON_BUTTON,
								"aria-label": `Add Alt to the keybinding of ${row.title}`,
								onClick: onAddModifier,
								"data-kb-add-modifier": "",
								children: ICONS.modifier
							})
						}) : null,
						row.rule && row.when !== "(function)" ? /* @__PURE__ */ jsx(IconName, {
							label: "Change when expression",
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								tabIndex: -1,
								className: ICON_BUTTON,
								"aria-label": `Change when of ${row.title}`,
								onClick: () => onEdit("when"),
								children: ICONS.when
							})
						}) : null,
						row.rule ? /* @__PURE__ */ jsx(IconName, {
							label: "Remove keybinding (Delete)",
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								tabIndex: -1,
								className: ICON_BUTTON,
								"aria-label": `Remove keybinding of ${row.title}`,
								onClick: onRemove,
								children: ICONS.trash
							})
						}) : null,
						row.modified ? /* @__PURE__ */ jsx(IconName, {
							label: "Reset to default",
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								tabIndex: -1,
								className: ICON_BUTTON,
								"aria-label": `Reset ${row.title}`,
								onClick: onReset,
								children: ICONS.reset
							})
						}) : null
					]
				})
			})
		]
	}), editing ? /* @__PURE__ */ jsx(TableRow, {
		className: "bg-muted/30 hover:bg-muted/30",
		children: /* @__PURE__ */ jsx(TableCell, {
			colSpan: 5,
			className: "px-2 py-2 whitespace-normal",
			children: editing === "when" ? /* @__PURE__ */ jsx(WhenEditor, {
				row,
				onSave: onSaveWhen,
				onCancel
			}) : /* @__PURE__ */ jsx(KeysEditor, {
				row,
				mode: editing,
				onSave: (keys) => onSaveKeys(editing, keys),
				onCancel
			})
		})
	}) : null] });
}
function SourceBadge({ layer, name }) {
	return /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex h-[18px] items-center rounded border px-1.5 text-[11px]", layer === "user" ? "border-primary/40 bg-primary/10 text-foreground" : layer === "plugin" ? "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300" : "text-muted-foreground"),
		children: [SOURCE_LABEL[layer], name ? /* @__PURE__ */ jsxs("span", {
			className: "ml-1",
			children: ["· ", name]
		}) : null]
	});
}
function KeysEditor({ row, mode, onSave, onCancel }) {
	const keyboard = useKeyboard();
	const [keys, setKeys] = useState("");
	const conflicts = useMemo(() => keys === "" ? [] : findConflicts(keyboard, {
		keyText: keys,
		commandId: row.commandId,
		when: row.when === "(function)" ? null : row.when,
		replacing: mode === "rebind" ? row.rule : null
	}), [
		keyboard,
		keys,
		row,
		mode
	]);
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		"data-kb-key-editor": "",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center gap-1.5",
			children: [
				/* @__PURE__ */ jsxs("span", {
					className: "text-[12px] text-muted-foreground",
					children: [
						mode === "add" ? "Add a key for" : "New key for",
						" ",
						/* @__PURE__ */ jsx("span", {
							className: "font-medium text-foreground",
							children: row.title
						}),
						":"
					]
				}),
				/* @__PURE__ */ jsx(KeyRecorder, {
					value: keys,
					onChange: setKeys,
					onCommit: onSave,
					onCancel,
					label: `New keybinding for ${row.title}`,
					autoFocus: true,
					className: "w-56"
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: TOOL_BUTTON,
					disabled: keys === "",
					onClick: () => onSave(keys),
					children: "Save"
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: TOOL_BUTTON,
					onClick: () => setKeys(""),
					disabled: keys === "",
					children: "Clear"
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: TOOL_BUTTON,
					onClick: onCancel,
					children: "Cancel"
				})
			]
		}), conflicts.length > 0 ? /* @__PURE__ */ jsxs("div", {
			role: "alert",
			"data-kb-conflict": "",
			className: "flex items-start gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 text-[12px] text-amber-900 dark:text-amber-200",
			children: [/* @__PURE__ */ jsx("span", {
				className: "mt-0.5",
				children: ICONS.warning
			}), /* @__PURE__ */ jsxs("div", { children: [
				/* @__PURE__ */ jsx(ProviderKbd, { binding: keys }),
				" is already used by",
				" ",
				conflicts.map((conflict, index) => /* @__PURE__ */ jsxs("span", { children: [
					index > 0 ? ", " : "",
					/* @__PURE__ */ jsx("strong", {
						className: "font-semibold",
						children: conflict.title
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "opacity-80",
						children: [
							" ",
							"(",
							SOURCE_LABEL[conflict.rule.layer],
							conflict.kind === "prefix" ? `, ${conflict.rule.keyText} shares its first keys` : "",
							typeof conflict.rule.rule.when === "string" ? `, when ${conflict.rule.rule.when}` : "",
							")"
						]
					})
				] }, conflict.rule.uid)),
				". Saving makes this binding win for you."
			] })]
		}) : null]
	});
}
function WhenEditor({ row, onSave, onCancel }) {
	const [draft, setDraft] = useState(row.when ?? "");
	const error = useMemo(() => {
		if (draft.trim() === "") return null;
		try {
			compileWhen(draft);
			return null;
		} catch (caught) {
			return caught instanceof Error ? caught.message : String(caught);
		}
	}, [draft]);
	const save = () => {
		if (!error) onSave(draft);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center gap-1.5",
			children: [
				/* @__PURE__ */ jsxs("span", {
					className: "text-[12px] text-muted-foreground",
					children: [
						"When for ",
						/* @__PURE__ */ jsx("span", {
							className: "font-medium text-foreground",
							children: row.title
						}),
						":"
					]
				}),
				/* @__PURE__ */ jsx("input", {
					autoFocus: true,
					value: draft,
					"aria-label": `When expression for ${row.title}`,
					"aria-invalid": error ? true : void 0,
					onChange: (event) => setDraft(event.target.value),
					onKeyDown: (event) => {
						if (event.key === "Enter") save();
						if (event.key === "Escape") {
							event.stopPropagation();
							onCancel();
						}
					},
					placeholder: "listFocus && !inputFocus",
					className: cn(CONTROL, "w-80 font-mono", error && "border-destructive")
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: TOOL_BUTTON,
					disabled: error !== null,
					onClick: save,
					children: "Save"
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: TOOL_BUTTON,
					onClick: onCancel,
					children: "Cancel"
				})
			]
		}), error ? /* @__PURE__ */ jsx("p", {
			className: "text-[12px] text-destructive",
			children: error
		}) : /* @__PURE__ */ jsx("p", {
			className: "text-[11px] text-muted-foreground",
			children: "Operators: ! && || == != =~ in < > and parentheses. Empty = always."
		})]
	});
}
function ImportPanel({ onClose, onImported }) {
	const keyboard = useKeyboard();
	const [text, setText] = useState("");
	const [errors, setErrors] = useState([]);
	const apply = (source) => {
		const ids = new Set(keyboard.commands.list().map((entry) => entry.id));
		const check = checkKeymapImport(source, keyboard.platform, ids);
		setErrors(check.errors);
		if (check.errors.length > 0) return;
		keyboard.keymap.importUser(check.rules);
		onImported(check.rules.length);
	};
	return /* @__PURE__ */ jsxs("section", {
		"aria-label": "Import keymap",
		className: "flex flex-col gap-1.5 rounded-md border bg-muted/20 p-2",
		"data-kb-import": "",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1.5 text-[12px]",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "font-medium",
						children: "Import a user keymap"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "text-muted-foreground",
						children: "— replaces your user rules; nothing changes if any rule is invalid."
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: cn(ICON_BUTTON, "ml-auto"),
						"aria-label": "Close import",
						onClick: onClose,
						children: ICONS.close
					})
				]
			}),
			/* @__PURE__ */ jsx("textarea", {
				value: text,
				onChange: (event) => setText(event.target.value),
				"aria-label": "Keymap JSON",
				placeholder: "[{ \"key\": \"Mod+Shift+K\", \"command\": \"issue.archive\" }]",
				rows: 4,
				className: "rounded-md border bg-background p-2 font-mono text-[12px]"
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1.5",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					className: TOOL_BUTTON,
					onClick: () => apply(text),
					disabled: text.trim() === "",
					children: "Apply"
				}), /* @__PURE__ */ jsxs("label", {
					className: cn(TOOL_BUTTON, "cursor-pointer"),
					children: [
						ICONS.upload,
						"Choose file…",
						/* @__PURE__ */ jsx("input", {
							type: "file",
							accept: "application/json,.json",
							className: "sr-only",
							onChange: (event) => {
								const file = event.target.files?.[0];
								if (!file) return;
								file.text().then((content) => {
									setText(content);
									apply(content);
								}, (error) => setErrors([String(error)]));
							}
						})
					]
				})]
			}),
			errors.length > 0 ? /* @__PURE__ */ jsx(ErrorList, { errors }) : null
		]
	});
}
function ErrorList({ errors }) {
	return /* @__PURE__ */ jsx("ul", {
		role: "alert",
		"data-kb-import-errors": "",
		className: "list-disc rounded-md border border-destructive/40 bg-destructive/5 py-1 pr-2 pl-6 text-[12px] text-destructive",
		children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
	});
}
//#endregion
export { ShortcutsEditor };
