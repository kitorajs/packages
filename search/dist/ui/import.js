"use client";
import { paginate } from "../core/search.js";
import { toCsv } from "../core/import.js";
import { IMPORT_STEPS, useImportWizard } from "../react/use-import.js";
import { MiniSelect } from "./parts.js";
import { AlertIcon, ArrowRightIcon, FileIcon, TrashIcon, UploadIcon } from "./icons.js";
import { ResultsPagination } from "./results.js";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import { CheckIcon } from "@kitora/collections";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { Checkbox } from "@kitora/ui/checkbox";
import { Textarea } from "@kitora/ui/textarea";
import { TruncatedText } from "@kitora/ui/truncate";
import { IconName } from "@kitora/ui/icon-name";
import { useDomDnd, useDroppableRef } from "@kitora/dnd";
import { attachNativeBridge, nativeDragOf, nativeTarget } from "@kitora/dnd/html5";
import { FileTrigger } from "@kitora/upload/ui";
//#region src/ui/import.tsx
const IGNORE = "__ignore__";
/** Review-grid input width per field type, so emails and names stay readable while numbers stay narrow. */
const CELL_WIDTH = {
	email: "min-w-48",
	text: "min-w-32",
	number: "min-w-16",
	date: "min-w-24",
	boolean: "min-w-14",
	select: "min-w-24"
};
/** The drop zone's id on its own engine (one engine per `ImportSource`). */
const DROP_ZONE_ID = "import-source";
/**
* Step 1: drop or pick a .csv / .tsv / .txt file, or paste the rows. The OS file drop runs on the dnd
* kit's html5 bridge (the browser's native drag becomes an engine drag; the zone accepts files only
* and carries `data-dnd-native="accept"` while one hovers it).
*/
function ImportSource({ onLoad, sample, maxBytes = 5242880, className }) {
	const [paste, setPaste] = useState("");
	const [error, setError] = useState(null);
	const pasteId = useId();
	const readFile = (file) => {
		if (!file) return;
		if (file.size > maxBytes) {
			setError(`${file.name} is ${(file.size / 1024 / 1024).toFixed(1)} MB; the limit is ${(maxBytes / 1024 / 1024).toFixed(0)} MB.`);
			return;
		}
		if (!/\.(csv|tsv|txt)$/i.test(file.name) && !file.type.startsWith("text/")) {
			setError(`${file.name} is not a CSV or text file.`);
			return;
		}
		setError(null);
		file.text().then((text) => onLoad(text, file.name));
	};
	const readLatest = useRef(readFile);
	readLatest.current = readFile;
	const dnd = useDomDnd({ onMove(_op, source) {
		readLatest.current(nativeDragOf(source)?.payload()?.files[0]);
	} });
	const bridgeRef = useCallback((el) => {
		if (!el || !dnd) return void 0;
		const bridge = attachNativeBridge(dnd, { data: (drag) => drag });
		return () => bridge.destroy();
	}, [dnd]);
	const zoneRef = useDroppableRef(dnd, {
		id: DROP_ZONE_ID,
		kind: "container",
		...nativeTarget({ kinds: ["files"] })
	});
	return /* @__PURE__ */ jsxs("div", {
		ref: bridgeRef,
		className: cn("grid gap-3 text-[13px] md:grid-cols-2", className),
		children: [/* @__PURE__ */ jsxs("div", {
			ref: zoneRef,
			"data-import-drop": "",
			className: "flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/20 p-4 text-center transition-colors data-[dnd-native=accept]:border-primary data-[dnd-native=accept]:bg-primary/5",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "grid size-8 place-items-center rounded-full bg-background text-muted-foreground ring-1 ring-border",
					children: /* @__PURE__ */ jsx(UploadIcon, { className: "size-4" })
				}),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "font-medium",
					children: "Drop a CSV file here"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-[12px] text-muted-foreground",
					children: ".csv, .tsv or .txt · comma, semicolon, tab or pipe"
				})] }),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ jsx(FileTrigger, {
						accept: ".csv,.tsv,.txt,text/csv,text/plain",
						multiple: false,
						onSelect: (accepted, rejected) => readFile(accepted[0] ?? rejected[0]?.file),
						children: /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "xs",
							variant: "outline",
							children: "Choose file"
						})
					}), sample ? /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "xs",
						variant: "ghost",
						onClick: () => onLoad(sample, "sample.csv"),
						children: "Use sample data"
					}) : null]
				}),
				error ? /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "text-[12px] text-destructive",
					children: error
				}) : null
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-1.5",
			children: [
				/* @__PURE__ */ jsx("label", {
					htmlFor: pasteId,
					className: "text-[12px] font-medium",
					children: "Or paste rows"
				}),
				/* @__PURE__ */ jsx(Textarea, {
					id: pasteId,
					value: paste,
					onChange: (e) => setPaste(e.target.value),
					placeholder: "name,email,plan\nAda Lovelace,ada@example.com,Pro",
					spellCheck: false,
					className: "min-h-32 flex-1 resize-y p-2 font-mono text-[12px] md:text-[12px]"
				}),
				/* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsxs(Button, {
					type: "button",
					size: "xs",
					disabled: !paste.trim(),
					onClick: () => onLoad(paste, void 0),
					children: ["Continue ", /* @__PURE__ */ jsx(ArrowRightIcon, {})]
				}) })
			]
		})]
	});
}
/** Step 2: one row per source column with its sample values and the field it feeds. */
function ColumnMapper({ table, fields, mapping, autoMapped = [], onChange, problems = [], className }) {
	const options = [{
		value: IGNORE,
		label: "Don’t import"
	}, ...fields.map((f) => ({
		value: f.id,
		label: `${f.label}${f.required ? " *" : ""}`
	}))];
	const mappedCount = mapping.filter(Boolean).length;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("text-[13px]", className),
		children: [/* @__PURE__ */ jsx("div", {
			className: "overflow-x-auto rounded-lg border",
			children: /* @__PURE__ */ jsxs("table", {
				className: "w-full min-w-[520px]",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "bg-muted/40 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							className: "px-2.5 py-1.5 font-medium",
							children: "Column in file"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "px-2.5 py-1.5 font-medium",
							children: "Sample values"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "w-6",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "px-2.5 py-1.5 font-medium",
							children: "Imports into"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", { children: table.headers.map((header, column) => {
					const samples = table.rows.slice(0, 3).map((row) => row[column] ?? "").filter(Boolean);
					const target = mapping[column] ?? null;
					return /* @__PURE__ */ jsxs("tr", {
						className: "border-t",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "px-2.5 py-1 font-medium",
								children: header
							}),
							/* @__PURE__ */ jsx("td", {
								className: "max-w-56 px-2.5 py-1 text-muted-foreground",
								children: samples.length ? /* @__PURE__ */ jsx(TruncatedText, {
									render: /* @__PURE__ */ jsx("div", {}),
									children: samples.join(" · ")
								}) : /* @__PURE__ */ jsx("span", {
									className: "italic",
									children: "empty"
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "text-muted-foreground",
								children: /* @__PURE__ */ jsx(ArrowRightIcon, { className: "size-3.5" })
							}),
							/* @__PURE__ */ jsx("td", {
								className: "px-2.5 py-1",
								children: /* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ jsx(MiniSelect, {
										label: `Field for ${header}`,
										value: target ?? IGNORE,
										options,
										onChange: (v) => onChange(column, v === IGNORE ? null : v),
										className: cn("w-44", !target && "text-muted-foreground")
									}), target && autoMapped[column] === target ? /* @__PURE__ */ jsx("span", {
										className: "rounded bg-emerald-500/10 px-1.5 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-400",
										children: "auto"
									}) : null]
								})
							})
						]
					}, `${column}:${header}`);
				}) })]
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]",
			children: [/* @__PURE__ */ jsx("span", {
				className: "text-muted-foreground tabular-nums",
				children: /* @__PURE__ */ jsxs("bdi", { children: [
					mappedCount,
					" of ",
					table.headers.length,
					" columns mapped · ",
					table.rows.length.toLocaleString(),
					" rows"
				] })
			}), problems.map((problem) => /* @__PURE__ */ jsxs("span", {
				role: "alert",
				className: "inline-flex items-center gap-1 text-amber-700 dark:text-amber-400",
				children: [/* @__PURE__ */ jsx(AlertIcon, { className: "size-3.5" }), problem]
			}, problem))]
		})]
	});
}
/** Step 3: every mapped cell is an input; bad cells are red with their message on hover and in the row's Issues cell. */
function ReviewGrid({ rows, fields, issueAt, onEdit, onRemove, pageSize: initialSize = 25, className }) {
	const [onlyIssues, setOnlyIssues] = useState(false);
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(initialSize);
	const rowIssues = (index) => fields.flatMap((f) => {
		const message = issueAt.get(`${index}:${f.id}`);
		return message ? [`${f.label}: ${message}`] : [];
	});
	const indexed = useMemo(() => rows.map((row, index) => ({
		row,
		index
	})), [rows]);
	const badRows = indexed.filter(({ index }) => fields.some((f) => issueAt.has(`${index}:${f.id}`)));
	const list = onlyIssues ? badRows : indexed;
	const current = paginate(list, page, pageSize);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("text-[13px]", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-2 flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ jsxs("span", {
						className: cn("inline-flex h-6 items-center gap-1 rounded-md px-2 text-[12px] font-medium tabular-nums", badRows.length ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"),
						children: [badRows.length ? /* @__PURE__ */ jsx(AlertIcon, { className: "size-3.5" }) : /* @__PURE__ */ jsx(CheckIcon, { className: "size-3.5" }), badRows.length ? `${badRows.length} row${badRows.length === 1 ? "" : "s"} with issues` : "All rows valid"]
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "text-[12px] text-muted-foreground tabular-nums",
						children: [(rows.length - badRows.length).toLocaleString(), " ready"]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "ml-auto inline-flex cursor-pointer items-center gap-1.5 text-[12px]",
						children: [/* @__PURE__ */ jsx(Checkbox, {
							checked: onlyIssues,
							onCheckedChange: (checked) => {
								setOnlyIssues(checked === true);
								setPage(1);
							},
							className: "size-3.5"
						}), "Only rows with issues"]
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "overflow-x-auto rounded-lg border",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full border-collapse",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "bg-muted/40 text-left text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								className: "w-12 px-2 py-1.5 text-right font-medium",
								children: "Line"
							}),
							fields.map((f) => /* @__PURE__ */ jsxs("th", {
								className: "px-1 py-1.5 font-medium whitespace-nowrap",
								children: [f.label, f.required ? /* @__PURE__ */ jsx("span", {
									className: "text-destructive",
									children: " *"
								}) : null]
							}, f.id)),
							/* @__PURE__ */ jsx("th", {
								className: "px-2 py-1.5 font-medium",
								children: "Issues"
							}),
							onRemove ? /* @__PURE__ */ jsx("th", {
								className: "w-8",
								"aria-label": "Actions"
							}) : null
						] })
					}), /* @__PURE__ */ jsxs("tbody", { children: [current.items.map(({ row, index }) => {
						const issues = rowIssues(index);
						return /* @__PURE__ */ jsxs("tr", {
							className: cn("border-t", issues.length > 0 && "bg-destructive/[0.03]"),
							children: [
								/* @__PURE__ */ jsx("td", {
									className: "px-2 text-right text-[12px] text-muted-foreground tabular-nums",
									children: row.line
								}),
								fields.map((f) => {
									const message = issueAt.get(`${index}:${f.id}`);
									return /* @__PURE__ */ jsx("td", {
										className: "p-0.5",
										children: /* @__PURE__ */ jsx(IconName, {
											label: message,
											hint: true,
											children: /* @__PURE__ */ jsx("input", {
												"aria-label": `${f.label}, line ${row.line}`,
												"aria-invalid": message ? true : void 0,
												value: row.values[f.id] ?? "",
												onChange: (e) => onEdit(index, f.id, e.target.value),
												className: cn("h-7 w-full rounded px-1.5 text-[13px] outline-none hover:bg-muted/60 focus:bg-background focus:ring-2 focus:ring-ring/40", CELL_WIDTH[f.type], f.type === "number" && "text-right tabular-nums", message && "bg-destructive/10 text-destructive ring-1 ring-destructive/40 hover:bg-destructive/15")
											})
										})
									}, f.id);
								}),
								/* @__PURE__ */ jsx(IconName, {
									label: issues.join("\n"),
									hint: true,
									children: /* @__PURE__ */ jsx("td", {
										className: "px-2 text-[12px] text-destructive",
										children: /* @__PURE__ */ jsxs("div", {
											className: "flex w-56 items-center gap-1",
											children: [/* @__PURE__ */ jsx("span", {
												className: "min-w-0 truncate",
												children: issues[0] ?? /* @__PURE__ */ jsx("span", {
													className: "text-emerald-700 dark:text-emerald-400",
													children: "✓"
												})
											}), issues.length > 1 ? /* @__PURE__ */ jsxs("span", {
												className: "shrink-0 text-muted-foreground",
												children: ["+", issues.length - 1]
											}) : null]
										})
									})
								}),
								onRemove ? /* @__PURE__ */ jsx("td", {
									className: "px-0.5",
									children: /* @__PURE__ */ jsx(Button, {
										type: "button",
										variant: "ghost",
										size: "icon-xs",
										"aria-label": `Remove line ${row.line}`,
										onClick: () => onRemove(index),
										className: "text-muted-foreground hover:text-destructive",
										children: /* @__PURE__ */ jsx(TrashIcon, { className: "size-3.5" })
									})
								}) : null
							]
						}, row.line);
					}), current.items.length === 0 ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
						colSpan: fields.length + 3,
						className: "px-2 py-6 text-center text-muted-foreground",
						children: onlyIssues ? "No rows with issues left." : "No rows."
					}) }) : null] })]
				})
			}),
			current.pageCount > 1 || list.length > 10 ? /* @__PURE__ */ jsx(ResultsPagination, {
				className: "mt-2",
				page: current,
				onPage: setPage,
				onPageSize: (s) => {
					setPageSize(s);
					setPage(1);
				},
				pageSizes: [
					10,
					25,
					50,
					100
				],
				noun: "rows"
			}) : null
		]
	});
}
/** Step 4: what was imported, what was skipped, and the skipped rows as a CSV download. */
function ImportSummary({ result, fields, onRestart, className }) {
	const skippedCsv = useMemo(() => result.skipped.length ? toCsv(fields.map((f) => f.label), result.skipped.map((row) => fields.map((f) => row.values[f.id] ?? ""))) : "", [result.skipped, fields]);
	const href = skippedCsv ? `data:text/csv;charset=utf-8,${encodeURIComponent(skippedCsv)}` : void 0;
	const stats = [
		{
			label: "Imported",
			value: result.records.length,
			tone: "text-emerald-700 dark:text-emerald-400"
		},
		{
			label: "Skipped (issues)",
			value: result.skipped.length,
			tone: result.skipped.length ? "text-destructive" : "text-muted-foreground"
		},
		{
			label: "Removed by you",
			value: result.removed,
			tone: "text-muted-foreground"
		}
	];
	return /* @__PURE__ */ jsxs("div", {
		className: cn("text-[13px]", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ jsx("span", {
					className: "grid size-7 place-items-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
					children: /* @__PURE__ */ jsx(CheckIcon, { className: "size-4" })
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "font-semibold",
					children: "Import complete"
				}), /* @__PURE__ */ jsxs("p", {
					className: "text-[12px] text-muted-foreground",
					children: [
						result.records.length.toLocaleString(),
						" record",
						result.records.length === 1 ? "" : "s",
						" added."
					]
				})] })]
			}),
			/* @__PURE__ */ jsx("dl", {
				className: "mt-3 grid grid-cols-3 gap-2",
				children: stats.map((stat) => /* @__PURE__ */ jsxs("div", {
					className: "rounded-lg border px-3 py-2",
					children: [/* @__PURE__ */ jsx("dt", {
						className: "text-[11px] text-muted-foreground",
						children: stat.label
					}), /* @__PURE__ */ jsx("dd", {
						className: cn("text-lg font-semibold tabular-nums", stat.tone),
						children: stat.value.toLocaleString()
					})]
				}, stat.label))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex items-center gap-1.5",
				children: [href ? /* @__PURE__ */ jsx(Button, {
					size: "xs",
					variant: "outline",
					asChild: true,
					children: /* @__PURE__ */ jsxs("a", {
						href,
						download: "skipped-rows.csv",
						children: [/* @__PURE__ */ jsx(FileIcon, {}), " Download skipped rows"]
					})
				}) : null, onRestart ? /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "xs",
					variant: "ghost",
					onClick: onRestart,
					children: "Import another file"
				}) : null]
			})
		]
	});
}
const STEP_LABELS = {
	upload: "Upload",
	map: "Map columns",
	review: "Review",
	done: "Done"
};
/** The numbered step strip across the top of the wizard. */
function ImportSteps({ step, className }) {
	const at = IMPORT_STEPS.indexOf(step);
	return /* @__PURE__ */ jsx("ol", {
		className: cn("flex items-center gap-1 text-[12px]", className),
		children: IMPORT_STEPS.map((s, i) => /* @__PURE__ */ jsxs("li", {
			className: "flex items-center gap-1",
			"aria-current": i === at ? "step" : void 0,
			children: [
				/* @__PURE__ */ jsx("span", {
					className: cn("grid size-5 place-items-center rounded-full text-[11px] font-medium tabular-nums", i < at ? "bg-primary text-primary-foreground" : i === at ? "bg-primary/15 text-primary ring-1 ring-primary" : "bg-muted text-muted-foreground"),
					children: i < at ? /* @__PURE__ */ jsx(CheckIcon, { className: "size-3" }) : i + 1
				}),
				/* @__PURE__ */ jsx("span", {
					className: cn(i === at ? "font-medium" : "text-muted-foreground"),
					children: STEP_LABELS[s]
				}),
				i < IMPORT_STEPS.length - 1 ? /* @__PURE__ */ jsx("span", {
					className: "mx-1 h-px w-6 bg-border",
					"aria-hidden": "true"
				}) : null
			]
		}, s))
	});
}
function WizardBody({ fields, onImport, sample, wizard, className }) {
	const issueRows = new Set(wizard.issues.map((i) => i.row)).size;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-3 text-[13px]", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsx(ImportSteps, { step: wizard.step }), wizard.fileName ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-1 text-[12px] text-muted-foreground",
					children: [/* @__PURE__ */ jsx(FileIcon, { className: "size-3.5" }), wizard.fileName]
				}) : null]
			}),
			wizard.step === "upload" ? /* @__PURE__ */ jsx(ImportSource, {
				onLoad: wizard.load,
				sample
			}) : null,
			wizard.step === "map" && wizard.table ? /* @__PURE__ */ jsx(ColumnMapper, {
				table: wizard.table,
				fields,
				mapping: wizard.mapping,
				autoMapped: wizard.autoMapped,
				onChange: wizard.setColumn,
				problems: wizard.mappingProblems
			}) : null,
			wizard.step === "review" ? /* @__PURE__ */ jsx(ReviewGrid, {
				rows: wizard.rows,
				fields,
				issueAt: wizard.issueAt,
				onEdit: wizard.editCell,
				onRemove: wizard.removeRow
			}) : null,
			wizard.step === "done" && wizard.result ? /* @__PURE__ */ jsx(ImportSummary, {
				result: wizard.result,
				fields,
				onRestart: wizard.reset
			}) : null,
			wizard.step === "map" || wizard.step === "review" ? /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1.5 border-t pt-3",
				children: [/* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					variant: "ghost",
					onClick: wizard.back,
					children: "Back"
				}), /* @__PURE__ */ jsxs("div", {
					className: "ml-auto flex items-center gap-2",
					children: [wizard.step === "review" && issueRows > 0 ? /* @__PURE__ */ jsxs("span", {
						className: "text-[12px] text-muted-foreground tabular-nums",
						children: [
							issueRows,
							" row",
							issueRows === 1 ? "" : "s",
							" with issues will be skipped"
						]
					}) : null, wizard.step === "map" ? /* @__PURE__ */ jsxs(Button, {
						type: "button",
						size: "sm",
						disabled: wizard.mappingProblems.length > 0,
						onClick: wizard.review,
						children: ["Review rows ", /* @__PURE__ */ jsx(ArrowRightIcon, {})]
					}) : /* @__PURE__ */ jsxs(Button, {
						type: "button",
						size: "sm",
						disabled: wizard.rows.length === issueRows,
						onClick: () => onImport?.(wizard.finish()),
						children: [
							"Import ",
							(wizard.rows.length - issueRows).toLocaleString(),
							" rows"
						]
					})]
				})]
			}) : null
		]
	});
}
function OwnWizard(props) {
	const wizard = useImportWizard(props.fields);
	return /* @__PURE__ */ jsx(WizardBody, {
		...props,
		wizard
	});
}
/** The whole flow: upload or paste → map columns → review and fix → summary. */
function ImportWizard({ wizard, ...props }) {
	return wizard ? /* @__PURE__ */ jsx(WizardBody, {
		...props,
		wizard
	}) : /* @__PURE__ */ jsx(OwnWizard, { ...props });
}
//#endregion
export { ColumnMapper, ImportSource, ImportSteps, ImportSummary, ImportWizard, ReviewGrid };
