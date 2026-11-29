import { PLURAL_CATEGORIES, PLURAL_PARAM, defineMessages, formatMessage, interpolate, pluralSelector, renderTemplate } from "@kitora/i18n/core";
//#region src/core/messages.ts
/**
* The English catalog — the source of every key. Grouped by the layer that
* renders the text; the key prefix names that layer (`rule.*`, `array.*` are
* core issues; `fieldArray.*`, `wizard.*` the React primitives; the rest the
* styled fields). Keep keys stable: they are a public API for translators.
*/
const EN_MESSAGES = {
	required: "This field is required",
	"rule.minLength": {
		one: "Must be at least {n} character",
		other: "Must be at least {n} characters"
	},
	"rule.maxLength": {
		one: "Must be at most {n} character",
		other: "Must be at most {n} characters"
	},
	"rule.min": "Must be at least {n}",
	"rule.max": "Must be at most {n}",
	"rule.pattern": "Invalid format",
	"rule.email": "Enter a valid email address",
	"rule.url": "Enter a valid URL",
	"rule.integer": "Must be a whole number",
	"rule.oneOf": "Not an available option",
	"rule.matches": "Values do not match",
	"rule.unique": "Rows must be unique",
	"rule.unique.row": "Already used in another row",
	"rule.minItems": "Add at least {n}",
	"rule.maxItems": "At most {n} allowed",
	"rule.fn": "Invalid value",
	"rule.count.exactly": {
		one: "Choose exactly one",
		other: "Choose exactly {n}"
	},
	"rule.count.atLeast": {
		one: "Choose at least one",
		other: "Choose at least {n}"
	},
	"rule.count.atMost": {
		one: "Choose at most one",
		other: "Choose at most {n}"
	},
	"rule.count.row": {
		one: "Only one can be chosen",
		other: "Only {n} can be chosen"
	},
	staleOption: "Not an available option",
	"array.min": "At least {n} required",
	"array.max": "At most {n} allowed",
	"catalog.luhn": "Card number is not valid",
	"catalog.expiryFormat": "Use MM/YY",
	"catalog.expired": "Card has expired",
	"catalog.allRows": "Answer every row",
	"catalog.someRows": {
		one: "Answer at least {n} row",
		other: "Answer at least {n} rows"
	},
	"catalog.timeFormat": "Enter a time as HH:mm",
	"catalog.timeRange": "Choose a time between {min} and {max}",
	"catalog.timeMin": "Choose {min} or later",
	"catalog.timeMax": "Choose {max} or earlier",
	"catalog.richTextMin": {
		one: "Write at least {n} character",
		other: "Write at least {n} characters"
	},
	"catalog.richTextMax": {
		one: "Use at most {n} character",
		other: "Use at most {n} characters"
	},
	"catalog.availabilityFormat": "{day}: enter times as HH:mm",
	"catalog.availabilityOrder": "{day}: each range must end after it starts",
	"catalog.availabilityOverlap": "{day}: ranges overlap",
	"catalog.color": "Enter a colour as #rrggbb or rgb(r g b)",
	"catalog.contrast": "Contrast with {against} is {ratio}:1, below {min}:1",
	"catalog.latLng": "Choose a point on the map or enter a latitude (−90…90) and longitude (−180…180)",
	"catalog.dateFormat": "Enter a date as YYYY-MM-DD",
	"catalog.dateMin": "Choose {min} or later",
	"catalog.dateMax": "Choose {max} or earlier",
	"catalog.datePast": "Choose today or a later date",
	"catalog.dateFuture": "Choose today or an earlier date",
	"catalog.dateUnavailable": "That date is not available",
	"form.submit": "Submit",
	"errorSummary.title": "Please fix the following:",
	"honeypot.label": "Leave this field empty",
	"integrity.rejected": "This submission looked automated and was not sent. Wait a moment and try again.",
	"composite.noControl": "No control for composite type \"{type}\" at \"{key}\"",
	"fieldArray.row": "Row",
	"fieldArray.rowTitle": "{row} {n}",
	"fieldArray.rowGroup": "{row} {n} of {count}",
	"fieldArray.rowInSentence": "{rowLower} {n}",
	"fieldArray.actionsColumn": "Actions",
	"fieldArray.orderColumn": "Order",
	"fieldArray.actionsFor": "Actions for {name}",
	"fieldArray.moveUp": "Move {name} up",
	"fieldArray.moveDown": "Move {name} down",
	"fieldArray.alreadyFirst": "Already first",
	"fieldArray.alreadyLast": "Already last",
	"fieldArray.duplicate": "Duplicate",
	"fieldArray.duplicateRow": "Duplicate {name}",
	"fieldArray.insertBelow": "Insert below",
	"fieldArray.insertBelowRow": "Insert {rowLower} below {name}",
	"fieldArray.remove": "Remove",
	"fieldArray.removeRow": "Remove {name}",
	"fieldArray.add": "Add",
	"reorder.handle": "Reorder {name}",
	"reorder.roleDescription": "sortable",
	"reorder.instructions": "Press Space to pick up. Use the arrow keys to move, Space to drop, Escape to cancel.",
	"reorder.grabbed": "{Row} grabbed. Position {pos} of {count}.",
	"reorder.moved": "Moved to position {pos} of {count}.",
	"reorder.dropped": "{Row} dropped at position {pos} of {count}.",
	"reorder.cancelled": "Reorder cancelled. {Row} returned to position {pos} of {count}.",
	"wizard.next": "Next",
	"wizard.back": "Back",
	"wizard.submit": "Submit",
	"wizard.progress": "Progress",
	"wizard.edit": "Edit",
	"wizard.stepOf": "Step {n} of {count}: {label}",
	"wizard.complete": "complete",
	"wizard.skipped": "skipped",
	"wizard.skip": "Skip",
	"wizard.cancel": "Cancel",
	"wizard.goTo": "go to this step",
	"pipeline.label": "Submit progress",
	"pipeline.pending": "Waiting",
	"pipeline.running": "In progress",
	"pipeline.done": "Done",
	"pipeline.failed": "Failed",
	"pipeline.skipped": "Skipped",
	"pipeline.paused": "Waiting for you",
	"pipeline.items": "{done} of {total}",
	"field.requiredMark": " *",
	"help.about": "About {label}",
	"help.opensInNewTab": "(opens in a new tab)",
	"help.close": "Close help",
	"help.loading": "Loading help…",
	"field.validating": "Checking…",
	"field.counterLeft": {
		one: "{n} character left",
		other: "{n} characters left"
	},
	"field.counterReached": "Character limit reached",
	"field.empty": "Empty",
	"save.saving": "Saving…",
	"save.saved": "Saved",
	"save.failed": "Couldn't save",
	"action.retry": "Retry",
	"action.clear": "Clear",
	"action.apply": "Apply",
	"action.remove": "Remove",
	"action.removeItem": "Remove {name}",
	"overlay.done": "Done",
	"boolean.yes": "Yes",
	"boolean.no": "No",
	"boolean.on": "On",
	"boolean.off": "Off",
	"password.show": "Show password",
	"password.hide": "Hide password",
	"secret.show": "Show value",
	"secret.hide": "Hide value",
	"secret.paste": "Paste from clipboard",
	"secret.pasteRefused": "The browser did not allow reading the clipboard. Paste with Ctrl+V (⌘V on a Mac) instead.",
	"secret.pasteEmpty": "The clipboard holds no text to paste.",
	"secret.maskingHint": "Hidden on screen only. A screen reader can read this value aloud.",
	"picker.chooseOption": "Choose an option",
	"picker.chooseOptions": "Choose options",
	"picker.choose": "Choose…",
	"picker.selectedCount": "{n} selected",
	"picker.filter": "Filter…",
	"picker.filterLabel": "Filter options",
	"picker.selectAll": "Select all",
	"picker.clearAll": "Clear all",
	"picker.noMatches": "No matches",
	"picker.clearFilter": "Clear filter",
	"picker.search": "Search…",
	"picker.loading": "Loading…",
	"picker.noResults": "No results",
	"picker.resultCount": {
		one: "{n} result",
		other: "{n} results"
	},
	"picker.loadMore": "Load more",
	"picker.create": "Create “{value}”",
	"picker.createFailed": "Could not create the option",
	"picker.showOptions": "Show options",
	"picker.hideOptions": "Close options",
	"display.loadFailed": "Could not load this value",
	"choice.other": "Other",
	"choice.otherPlaceholder": "Please specify",
	"tags.placeholder": "Add a tag…",
	"file.uploading": "{name}: uploading…",
	"file.failed": "{name}: upload failed",
	"file.cancel": "Cancel the upload of {name}",
	"file.retry": "Retry {name}",
	"file.dropLabel": "Upload files",
	"file.drop": "Drop files",
	"file.dropAccepting": "Drop to upload",
	"file.dropRejecting": "Some of these files are not allowed",
	"file.browseOr": "or",
	"file.browse": "browse",
	"file.hint.maxSize": "up to {size}",
	"file.hint.single": "one file",
	"file.reject.type": "Type not allowed (accepts {accept})",
	"file.reject.tooLarge": "Too large: {size} (max {max})",
	"file.reject.tooSmall": "Too small: {size} (min {min})",
	"file.reject.empty": "File is empty",
	"file.reject.tooMany": {
		one: "Limit is {n} file",
		other: "Limit is {n} files"
	},
	"file.rejected": {
		one: "{n} file not added",
		other: "{n} files not added"
	},
	"file.rejectedDismiss": "Dismiss",
	"stepper.decrease": "Decrease",
	"stepper.increase": "Increase",
	"date.pick": "Pick a date",
	"date.pickRange": "Pick a range",
	"time.choose": "Choose a time",
	"time.list": "Times",
	"time.label": "Time",
	"timezone.search": "Search time zones…",
	"timezone.detect": "Detect",
	"timezone.list": "Time zones",
	"timezone.noMatches": "No matching zones",
	"timezone.detected": "Detected",
	"dialog.save": "Save",
	"dialog.saving": "Saving…",
	"dialog.cancel": "Cancel",
	"dialog.discardTitle": "Discard changes?",
	"dialog.discardBody": "You have unsaved changes. If you close now they will be lost.",
	"dialog.discard": "Discard",
	"dialog.keep": "Keep editing",
	"dialog.retry": "Try again",
	"dialog.create": "Create",
	"dialog.confirm": "Confirm",
	"conflict.heading": "Someone else saved this record while you were editing",
	"conflict.field": "Field",
	"conflict.mine": "Yours",
	"conflict.theirs": "Theirs",
	"conflict.keepMine": "Keep mine",
	"conflict.takeTheirs": "Take theirs",
	"conflict.autoMine": "only you changed it — kept",
	"conflict.autoTheirs": "only they changed it — taken",
	"conflict.apply": "Apply and review",
	"conflict.resolution": "Resolution",
	"conflict.whichValue": "{label}: which value to keep",
	"advanced.locale": "Locale",
	"advanced.localesFilled": "{filled}/{total} locales filled",
	"advanced.addPair": "Add pair",
	"advanced.keyPlaceholder": "key",
	"advanced.valuePlaceholder": "value",
	"advanced.removePair": "Remove pair {n}",
	"connect.connected": "Connected",
	"connect.notConnected": "Not connected",
	"connect.testing": "Testing…",
	"connect.ok": "✓ OK",
	"connect.failed": "✕ Failed",
	"connect.test": "Test connection",
	"connect.disconnect": "Disconnect",
	"connect.connecting": "Connecting…",
	"connect.connect": "Connect",
	"availability.unavailable": "Unavailable",
	"availability.rangeStart": "{day} range {n} start",
	"availability.rangeEnd": "{day} range {n} end",
	"availability.removeRange": "Remove {day} range {n}",
	"availability.removeRangeShort": "Remove range",
	"availability.addRange": "Add a range to {day}",
	"availability.addRangeShort": "Add range",
	"availability.copyDay": "Copy {day} to all days",
	"availability.copyDayShort": "Copy to all days",
	"captcha.label": "Verification",
	"captcha.verified": "Verified",
	"captcha.loadFailed": "Verification could not load",
	"captcha.error": "Verification error",
	"captcha.errorCode": "Verification error ({code})",
	"card.group": "Payment card",
	"card.number": "Card number",
	"card.expiry": "Expiry",
	"card.cvc": "CVC",
	"card.expiryPlaceholder": "MM/YY",
	"color.openPicker": "Open colour picker",
	"color.presets": "Preset colours",
	"color.contrastBadge": "Aa {ratio}",
	"color.placeholder": "#rrggbb",
	"color.red": "Red",
	"color.orange": "Orange",
	"color.yellow": "Yellow",
	"color.green": "Green",
	"color.teal": "Teal",
	"color.blue": "Blue",
	"color.indigo": "Indigo",
	"color.purple": "Purple",
	"color.pink": "Pink",
	"color.slate": "Slate",
	"color.ink": "Ink",
	"money.amount": "Amount",
	"money.currency": "Currency",
	"unit.value": "Value",
	"unit.unit": "Unit",
	"phone.label": "Phone",
	"phone.number": "Number",
	"address.country": "Country",
	"address.street": "Street address",
	"address.line2": "Address line 2 (optional)",
	"address.aptSuite": "Apt, suite (optional)",
	"address.city": "City",
	"address.town": "Town / City",
	"address.cityWard": "City / Ward",
	"address.region": "State / Region",
	"address.prefecture": "Prefecture",
	"address.zip": "ZIP",
	"address.postcode": "Postcode",
	"address.postalCode": "Postal code",
	"address.building": "Building (optional)",
	"grid.rows": {
		one: "{n} row",
		other: "{n} rows"
	},
	"grid.errors": {
		one: "{n} error · go to first",
		other: "{n} errors · go to first"
	},
	"grid.bulkEdit": "Bulk edit",
	"grid.selectedSet": "{n} selected · set",
	"grid.column": "Column",
	"grid.value": "Value",
	"grid.select": "Select",
	"grid.selectRow": "Select row {n}",
	/** Screen-reader suffix of a read-only column's header (the cells carry no aria-readonly: gridcell does not support it). */
	"grid.readOnly": ", read only",
	"grid.addRow": "Add row",
	"location.search": "Search address",
	"location.placeholder": "Search an address or place",
	"location.searching": "Searching…",
	"location.searchFailed": "Search failed",
	"location.noPlaces": "No places found",
	"location.results": "Search results",
	"location.noWebgl": "The map is unavailable in this browser; enter the coordinates below.",
	"location.map": "Map: click to place the pin, or press Enter to place it at the centre",
	"location.latitude": "Latitude",
	"location.longitude": "Longitude",
	"matrix.resource": "Resource",
	"matrix.allPermissions": "All permissions for {name}",
	"matrix.allRoles": "All roles for {name}",
	"matrix.inherited": "Inherited",
	"matrix.cell": "{role} · {resource} · {action}",
	"matrix.cellInherited": "{role} · {resource} · {action} (inherited)",
	"recurrence.daily": "Daily",
	"recurrence.weekly": "Weekly",
	"recurrence.monthly": "Monthly",
	"recurrence.yearly": "Yearly",
	"recurrence.unitDaily": {
		one: "day",
		other: "days"
	},
	"recurrence.unitWeekly": {
		one: "week",
		other: "weeks"
	},
	"recurrence.unitMonthly": {
		one: "month",
		other: "months"
	},
	"recurrence.unitYearly": {
		one: "year",
		other: "years"
	},
	"recurrence.endNever": "Never",
	"recurrence.endCount": "After",
	"recurrence.endUntil": "On",
	"recurrence.frequency": "Frequency",
	"recurrence.doesNotRepeat": "Does not repeat",
	"recurrence.every": "Every",
	"recurrence.onDays": "On days",
	"recurrence.monthlyOn": "Monthly on",
	"recurrence.ends": "Ends",
	"recurrence.times": "times",
	"recurrence.endDate": "End date",
	"recurrence.next": "Next occurrences",
	"recurrence.customRule": "This rule uses parts the editor cannot show; choosing a frequency replaces it.",
	"richText.toolbar": "Formatting",
	"richText.bold": "Bold",
	"richText.italic": "Italic",
	"richText.strike": "Strikethrough",
	"richText.code": "Inline code",
	"richText.h2": "Heading 2",
	"richText.h3": "Heading 3",
	"richText.bulletList": "Bulleted list",
	"richText.orderedList": "Numbered list",
	"richText.quote": "Quote",
	"richText.codeBlock": "Code block",
	"richText.link": "Link",
	"richText.undo": "Undo",
	"richText.redo": "Redo",
	"richText.linkAddress": "Link address",
	"richText.linkPlaceholder": "https://",
	"signature.label": "Signature",
	"signature.signed": "Signed",
	"signature.signedLabel": "{label}: signed",
	"signature.emptyLabel": "{label}: empty — draw with a mouse, pen or finger"
};
/** The German catalog — the second locale, proof that every key is translatable. */
const DE_MESSAGES = {
	required: "Dieses Feld ist erforderlich",
	"rule.minLength": {
		one: "Mindestens {n} Zeichen",
		other: "Mindestens {n} Zeichen"
	},
	"rule.maxLength": {
		one: "Höchstens {n} Zeichen",
		other: "Höchstens {n} Zeichen"
	},
	"rule.min": "Muss mindestens {n} sein",
	"rule.max": "Darf höchstens {n} sein",
	"rule.pattern": "Ungültiges Format",
	"rule.email": "Gib eine gültige E-Mail-Adresse ein",
	"rule.url": "Gib eine gültige URL ein",
	"rule.integer": "Muss eine ganze Zahl sein",
	"rule.oneOf": "Keine verfügbare Option",
	"rule.matches": "Die Werte stimmen nicht überein",
	"rule.unique": "Die Zeilen müssen eindeutig sein",
	"rule.unique.row": "Bereits in einer anderen Zeile verwendet",
	"rule.minItems": "Füge mindestens {n} hinzu",
	"rule.maxItems": "Höchstens {n} erlaubt",
	"rule.fn": "Ungültiger Wert",
	"rule.count.exactly": {
		one: "Wähle genau einen aus",
		other: "Wähle genau {n} aus"
	},
	"rule.count.atLeast": {
		one: "Wähle mindestens einen aus",
		other: "Wähle mindestens {n} aus"
	},
	"rule.count.atMost": {
		one: "Wähle höchstens einen aus",
		other: "Wähle höchstens {n} aus"
	},
	"rule.count.row": {
		one: "Nur einer kann gewählt werden",
		other: "Nur {n} können gewählt werden"
	},
	staleOption: "Keine verfügbare Option",
	"array.min": "Mindestens {n} erforderlich",
	"array.max": "Höchstens {n} erlaubt",
	"catalog.luhn": "Die Kartennummer ist ungültig",
	"catalog.expiryFormat": "Verwende MM/JJ",
	"catalog.expired": "Die Karte ist abgelaufen",
	"catalog.allRows": "Beantworte jede Zeile",
	"catalog.someRows": {
		one: "Beantworte mindestens {n} Zeile",
		other: "Beantworte mindestens {n} Zeilen"
	},
	"catalog.timeFormat": "Gib eine Uhrzeit als HH:mm ein",
	"catalog.timeRange": "Wähle eine Uhrzeit zwischen {min} und {max}",
	"catalog.timeMin": "Wähle {min} oder später",
	"catalog.timeMax": "Wähle {max} oder früher",
	"catalog.richTextMin": {
		one: "Schreibe mindestens {n} Zeichen",
		other: "Schreibe mindestens {n} Zeichen"
	},
	"catalog.richTextMax": {
		one: "Höchstens {n} Zeichen",
		other: "Höchstens {n} Zeichen"
	},
	"catalog.availabilityFormat": "{day}: Uhrzeiten als HH:mm eingeben",
	"catalog.availabilityOrder": "{day}: jeder Zeitraum muss nach seinem Beginn enden",
	"catalog.availabilityOverlap": "{day}: Zeiträume überschneiden sich",
	"catalog.color": "Gib eine Farbe als #rrggbb oder rgb(r g b) ein",
	"catalog.contrast": "Kontrast zu {against} ist {ratio}:1, unter {min}:1",
	"catalog.latLng": "Wähle einen Punkt auf der Karte oder gib Breitengrad (−90…90) und Längengrad (−180…180) ein",
	"catalog.dateFormat": "Gib ein Datum als JJJJ-MM-TT ein",
	"catalog.dateMin": "Wähle {min} oder später",
	"catalog.dateMax": "Wähle {max} oder früher",
	"catalog.datePast": "Wähle heute oder ein späteres Datum",
	"catalog.dateFuture": "Wähle heute oder ein früheres Datum",
	"catalog.dateUnavailable": "Dieses Datum ist nicht verfügbar",
	"form.submit": "Absenden",
	"errorSummary.title": "Bitte korrigiere Folgendes:",
	"honeypot.label": "Dieses Feld leer lassen",
	"integrity.rejected": "Diese Übermittlung wirkte automatisiert und wurde nicht gesendet. Warte kurz und versuche es erneut.",
	"composite.noControl": "Kein Steuerelement für den Composite-Typ \"{type}\" bei \"{key}\"",
	"fieldArray.row": "Zeile",
	"fieldArray.rowTitle": "{row} {n}",
	"fieldArray.rowGroup": "{row} {n} von {count}",
	"fieldArray.rowInSentence": "{row} {n}",
	"fieldArray.actionsColumn": "Aktionen",
	"fieldArray.orderColumn": "Reihenfolge",
	"fieldArray.actionsFor": "Aktionen für {name}",
	"fieldArray.moveUp": "{name} nach oben verschieben",
	"fieldArray.moveDown": "{name} nach unten verschieben",
	"fieldArray.alreadyFirst": "Bereits an erster Stelle",
	"fieldArray.alreadyLast": "Bereits an letzter Stelle",
	"fieldArray.duplicate": "Duplizieren",
	"fieldArray.duplicateRow": "{name} duplizieren",
	"fieldArray.insertBelow": "Darunter einfügen",
	"fieldArray.insertBelowRow": "{row} unter {name} einfügen",
	"fieldArray.remove": "Entfernen",
	"fieldArray.removeRow": "{name} entfernen",
	"fieldArray.add": "Hinzufügen",
	"reorder.handle": "{name} verschieben",
	"reorder.roleDescription": "sortierbar",
	"reorder.instructions": "Leertaste zum Aufnehmen. Mit den Pfeiltasten verschieben, Leertaste zum Ablegen, Escape zum Abbrechen.",
	"reorder.grabbed": "{Row} aufgenommen. Position {pos} von {count}.",
	"reorder.moved": "Auf Position {pos} von {count} verschoben.",
	"reorder.dropped": "{Row} auf Position {pos} von {count} abgelegt.",
	"reorder.cancelled": "Verschieben abgebrochen. {Row} zurück auf Position {pos} von {count}.",
	"wizard.next": "Weiter",
	"wizard.back": "Zurück",
	"wizard.submit": "Absenden",
	"wizard.progress": "Fortschritt",
	"wizard.edit": "Bearbeiten",
	"wizard.stepOf": "Schritt {n} von {count}: {label}",
	"wizard.complete": "abgeschlossen",
	"wizard.skipped": "übersprungen",
	"wizard.skip": "Überspringen",
	"wizard.cancel": "Abbrechen",
	"wizard.goTo": "zu diesem Schritt wechseln",
	"pipeline.label": "Fortschritt der Übermittlung",
	"pipeline.pending": "Wartet",
	"pipeline.running": "Läuft",
	"pipeline.done": "Erledigt",
	"pipeline.failed": "Fehlgeschlagen",
	"pipeline.skipped": "Übersprungen",
	"pipeline.paused": "Wartet auf Sie",
	"pipeline.items": "{done} von {total}",
	"field.requiredMark": " *",
	"help.about": "Hilfe zu {label}",
	"help.opensInNewTab": "(öffnet in einem neuen Tab)",
	"help.close": "Hilfe schließen",
	"help.loading": "Hilfe wird geladen …",
	"field.validating": "Wird geprüft…",
	"field.counterLeft": {
		one: "Noch {n} Zeichen",
		other: "Noch {n} Zeichen"
	},
	"field.counterReached": "Zeichenlimit erreicht",
	"field.empty": "Leer",
	"save.saving": "Wird gespeichert…",
	"save.saved": "Gespeichert",
	"save.failed": "Speichern fehlgeschlagen",
	"action.retry": "Erneut versuchen",
	"action.clear": "Leeren",
	"action.apply": "Übernehmen",
	"action.remove": "Entfernen",
	"action.removeItem": "{name} entfernen",
	"overlay.done": "Fertig",
	"boolean.yes": "Ja",
	"boolean.no": "Nein",
	"boolean.on": "An",
	"boolean.off": "Aus",
	"password.show": "Passwort anzeigen",
	"password.hide": "Passwort verbergen",
	"secret.show": "Wert anzeigen",
	"secret.hide": "Wert verbergen",
	"secret.paste": "Aus der Zwischenablage einfügen",
	"secret.pasteRefused": "Der Browser hat das Lesen der Zwischenablage nicht erlaubt. Füge stattdessen mit Strg+V (⌘V auf dem Mac) ein.",
	"secret.pasteEmpty": "Die Zwischenablage enthält keinen Text zum Einfügen.",
	"secret.maskingHint": "Nur auf dem Bildschirm verborgen. Ein Screenreader kann diesen Wert vorlesen.",
	"picker.chooseOption": "Option wählen",
	"picker.chooseOptions": "Optionen wählen",
	"picker.choose": "Wählen…",
	"picker.selectedCount": "{n} ausgewählt",
	"picker.filter": "Filtern…",
	"picker.filterLabel": "Optionen filtern",
	"picker.selectAll": "Alle auswählen",
	"picker.clearAll": "Alle abwählen",
	"picker.noMatches": "Keine Treffer",
	"picker.clearFilter": "Filter leeren",
	"picker.search": "Suchen…",
	"picker.loading": "Wird geladen…",
	"picker.noResults": "Keine Ergebnisse",
	"picker.resultCount": {
		one: "{n} Ergebnis",
		other: "{n} Ergebnisse"
	},
	"picker.loadMore": "Mehr laden",
	"picker.create": "„{value}“ anlegen",
	"picker.createFailed": "Die Option konnte nicht angelegt werden",
	"picker.showOptions": "Optionen anzeigen",
	"picker.hideOptions": "Optionen schließen",
	"display.loadFailed": "Dieser Wert konnte nicht geladen werden",
	"choice.other": "Sonstiges",
	"choice.otherPlaceholder": "Bitte angeben",
	"tags.placeholder": "Schlagwort hinzufügen…",
	"file.uploading": "{name}: wird hochgeladen…",
	"file.failed": "{name}: Hochladen fehlgeschlagen",
	"file.cancel": "Hochladen von {name} abbrechen",
	"file.retry": "{name} erneut hochladen",
	"file.dropLabel": "Dateien hochladen",
	"file.drop": "Dateien ablegen",
	"file.dropAccepting": "Zum Hochladen loslassen",
	"file.dropRejecting": "Einige dieser Dateien sind nicht erlaubt",
	"file.browseOr": "oder",
	"file.browse": "durchsuchen",
	"file.hint.maxSize": "bis {size}",
	"file.hint.single": "eine Datei",
	"file.reject.type": "Dateityp nicht erlaubt (erlaubt: {accept})",
	"file.reject.tooLarge": "Zu groß: {size} (max. {max})",
	"file.reject.tooSmall": "Zu klein: {size} (min. {min})",
	"file.reject.empty": "Datei ist leer",
	"file.reject.tooMany": {
		one: "Höchstens {n} Datei",
		other: "Höchstens {n} Dateien"
	},
	"file.rejected": {
		one: "{n} Datei nicht hinzugefügt",
		other: "{n} Dateien nicht hinzugefügt"
	},
	"file.rejectedDismiss": "Schließen",
	"stepper.decrease": "Verringern",
	"stepper.increase": "Erhöhen",
	"date.pick": "Datum wählen",
	"date.pickRange": "Zeitraum wählen",
	"time.choose": "Uhrzeit wählen",
	"time.list": "Uhrzeiten",
	"time.label": "Uhrzeit",
	"timezone.search": "Zeitzonen suchen…",
	"timezone.detect": "Erkennen",
	"timezone.list": "Zeitzonen",
	"timezone.noMatches": "Keine passenden Zeitzonen",
	"timezone.detected": "Erkannt",
	"dialog.save": "Speichern",
	"dialog.saving": "Wird gespeichert…",
	"dialog.cancel": "Abbrechen",
	"dialog.discardTitle": "Änderungen verwerfen?",
	"dialog.discardBody": "Du hast ungespeicherte Änderungen. Wenn du jetzt schließt, gehen sie verloren.",
	"dialog.discard": "Verwerfen",
	"dialog.keep": "Weiter bearbeiten",
	"dialog.retry": "Erneut versuchen",
	"dialog.create": "Anlegen",
	"dialog.confirm": "Bestätigen",
	"conflict.heading": "Jemand anderes hat diesen Datensatz gespeichert, während du ihn bearbeitet hast",
	"conflict.field": "Feld",
	"conflict.mine": "Deins",
	"conflict.theirs": "Deren",
	"conflict.keepMine": "Meins behalten",
	"conflict.takeTheirs": "Deren übernehmen",
	"conflict.autoMine": "nur du hast es geändert — behalten",
	"conflict.autoTheirs": "nur sie haben es geändert — übernommen",
	"conflict.apply": "Übernehmen und prüfen",
	"conflict.resolution": "Auflösung",
	"conflict.whichValue": "{label}: welchen Wert behalten",
	"advanced.locale": "Sprache",
	"advanced.localesFilled": "{filled}/{total} Sprachen ausgefüllt",
	"advanced.addPair": "Paar hinzufügen",
	"advanced.keyPlaceholder": "Schlüssel",
	"advanced.valuePlaceholder": "Wert",
	"advanced.removePair": "Paar {n} entfernen",
	"connect.connected": "Verbunden",
	"connect.notConnected": "Nicht verbunden",
	"connect.testing": "Wird getestet…",
	"connect.ok": "✓ OK",
	"connect.failed": "✕ Fehlgeschlagen",
	"connect.test": "Verbindung testen",
	"connect.disconnect": "Trennen",
	"connect.connecting": "Wird verbunden…",
	"connect.connect": "Verbinden",
	"availability.unavailable": "Nicht verfügbar",
	"availability.rangeStart": "{day} Zeitraum {n} Beginn",
	"availability.rangeEnd": "{day} Zeitraum {n} Ende",
	"availability.removeRange": "{day} Zeitraum {n} entfernen",
	"availability.removeRangeShort": "Zeitraum entfernen",
	"availability.addRange": "Zeitraum zu {day} hinzufügen",
	"availability.addRangeShort": "Zeitraum hinzufügen",
	"availability.copyDay": "{day} auf alle Tage kopieren",
	"availability.copyDayShort": "Auf alle Tage kopieren",
	"captcha.label": "Verifizierung",
	"captcha.verified": "Verifiziert",
	"captcha.loadFailed": "Die Verifizierung konnte nicht geladen werden",
	"captcha.error": "Verifizierungsfehler",
	"captcha.errorCode": "Verifizierungsfehler ({code})",
	"card.group": "Zahlungskarte",
	"card.number": "Kartennummer",
	"card.expiry": "Ablaufdatum",
	"card.cvc": "Prüfnummer",
	"card.expiryPlaceholder": "MM/JJ",
	"color.openPicker": "Farbwähler öffnen",
	"color.presets": "Vordefinierte Farben",
	"color.contrastBadge": "Aa {ratio}",
	"color.placeholder": "#rrggbb",
	"color.red": "Rot",
	"color.orange": "Orange",
	"color.yellow": "Gelb",
	"color.green": "Grün",
	"color.teal": "Blaugrün",
	"color.blue": "Blau",
	"color.indigo": "Indigo",
	"color.purple": "Lila",
	"color.pink": "Rosa",
	"color.slate": "Schiefer",
	"color.ink": "Tinte",
	"money.amount": "Betrag",
	"money.currency": "Währung",
	"unit.value": "Wert",
	"unit.unit": "Einheit",
	"phone.label": "Telefon",
	"phone.number": "Nummer",
	"address.country": "Land",
	"address.street": "Straße und Hausnummer",
	"address.line2": "Adresszusatz (optional)",
	"address.aptSuite": "Wohnung, Etage (optional)",
	"address.city": "Ort",
	"address.town": "Ort",
	"address.cityWard": "Stadt / Bezirk",
	"address.region": "Bundesland / Region",
	"address.prefecture": "Präfektur",
	"address.zip": "PLZ",
	"address.postcode": "Postleitzahl",
	"address.postalCode": "Postleitzahl",
	"address.building": "Gebäude (optional)",
	"grid.rows": {
		one: "{n} Zeile",
		other: "{n} Zeilen"
	},
	"grid.errors": {
		one: "{n} Fehler · zum ersten",
		other: "{n} Fehler · zum ersten"
	},
	"grid.bulkEdit": "Massenbearbeitung",
	"grid.selectedSet": "{n} ausgewählt · setze",
	"grid.column": "Spalte",
	"grid.value": "Wert",
	"grid.select": "Auswahl",
	"grid.selectRow": "Zeile {n} auswählen",
	"grid.readOnly": ", schreibgeschützt",
	"grid.addRow": "Zeile hinzufügen",
	"location.search": "Adresse suchen",
	"location.placeholder": "Adresse oder Ort suchen",
	"location.searching": "Suche läuft…",
	"location.searchFailed": "Suche fehlgeschlagen",
	"location.noPlaces": "Keine Orte gefunden",
	"location.results": "Suchergebnisse",
	"location.noWebgl": "Die Karte ist in diesem Browser nicht verfügbar; gib die Koordinaten unten ein.",
	"location.map": "Karte: klicken, um die Markierung zu setzen, oder Enter, um sie in die Mitte zu setzen",
	"location.latitude": "Breitengrad",
	"location.longitude": "Längengrad",
	"matrix.resource": "Ressource",
	"matrix.allPermissions": "Alle Berechtigungen für {name}",
	"matrix.allRoles": "Alle Rollen für {name}",
	"matrix.inherited": "Geerbt",
	"matrix.cell": "{role} · {resource} · {action}",
	"matrix.cellInherited": "{role} · {resource} · {action} (geerbt)",
	"recurrence.daily": "Täglich",
	"recurrence.weekly": "Wöchentlich",
	"recurrence.monthly": "Monatlich",
	"recurrence.yearly": "Jährlich",
	"recurrence.unitDaily": {
		one: "Tag",
		other: "Tage"
	},
	"recurrence.unitWeekly": {
		one: "Woche",
		other: "Wochen"
	},
	"recurrence.unitMonthly": {
		one: "Monat",
		other: "Monate"
	},
	"recurrence.unitYearly": {
		one: "Jahr",
		other: "Jahre"
	},
	"recurrence.endNever": "Nie",
	"recurrence.endCount": "Nach",
	"recurrence.endUntil": "Am",
	"recurrence.frequency": "Häufigkeit",
	"recurrence.doesNotRepeat": "Keine Wiederholung",
	"recurrence.every": "Alle",
	"recurrence.onDays": "An Tagen",
	"recurrence.monthlyOn": "Monatlich am",
	"recurrence.ends": "Endet",
	"recurrence.times": "Mal",
	"recurrence.endDate": "Enddatum",
	"recurrence.next": "Nächste Termine",
	"recurrence.customRule": "Diese Regel nutzt Teile, die der Editor nicht anzeigen kann; eine Häufigkeit zu wählen ersetzt sie.",
	"richText.toolbar": "Formatierung",
	"richText.bold": "Fett",
	"richText.italic": "Kursiv",
	"richText.strike": "Durchgestrichen",
	"richText.code": "Code",
	"richText.h2": "Überschrift 2",
	"richText.h3": "Überschrift 3",
	"richText.bulletList": "Aufzählung",
	"richText.orderedList": "Nummerierte Liste",
	"richText.quote": "Zitat",
	"richText.codeBlock": "Codeblock",
	"richText.link": "Link",
	"richText.undo": "Rückgängig",
	"richText.redo": "Wiederholen",
	"richText.linkAddress": "Linkadresse",
	"richText.linkPlaceholder": "https://",
	"signature.label": "Unterschrift",
	"signature.signed": "Unterschrieben",
	"signature.signedLabel": "{label}: unterschrieben",
	"signature.emptyLabel": "{label}: leer — mit Maus, Stift oder Finger zeichnen"
};
/** The bundles that ship with the engine, keyed by locale; the canonical list of built-in locales. */
const MESSAGE_BUNDLES = {
	en: {
		locale: "en",
		catalog: EN_MESSAGES
	},
	de: {
		locale: "de",
		catalog: DE_MESSAGES
	}
};
/**
* The form catalog as the shared @kitora/i18n catalog's `form` namespace,
* shipping the built-in locales (German) as its translations, so
* `<I18nProvider locale="de">` alone gives the form's German. `kinds: "any"`: the form reads every key through `t`, so a translation may
* pluralize a key English writes plainly, or the reverse.
*/
const FORM_MESSAGES = /* @__PURE__ */ defineMessages("form", { ...EN_MESSAGES }, {
	kinds: "any",
	translations: { [MESSAGE_BUNDLES.de.locale]: MESSAGE_BUNDLES.de.catalog }
});
/**
* `base` with the app's `translate` function: model texts resolve their keys through it in `base.locale`; `.with()` keeps
* it. Without a function, `base` itself.
*/
function withTranslate(base, translate) {
	if (translate === void 0 || base.translate === translate) return base;
	return {
		locale: base.locale,
		t: (key, params) => base.t(key, params),
		translate,
		with: (more) => withTranslate(base.with(more), translate),
		...base.supplied === void 0 ? {} : { supplied: (key) => base.supplied?.(key) ?? true }
	};
}
/** Same text: equal strings, or plural forms with the same categories and words. */
function sameTemplate(a, b) {
	if (a === b) return true;
	if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
	const ka = Object.keys(a);
	return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
}
/**
* A word both the form's catalog and a ui part define (help, password and secret eyes, the filter box's clear button),
* by one rule, nearest explicit source first: a prop on the use (the caller's, before this is asked), then the catalog's
* text when the app supplied it ({@link Translator.supplied}: a locale bundle, an override, an `I18nProvider`
* translation), then `fromUi` (the `UIDefaultsProvider`'s word for that part), then the catalog's own English. So an app
* that translates through the ui provider writes each word once, an app that translated the catalog keeps it, and an app
* with neither provider sees the same words as before.
*/
function sharedWord(messages, key, fromUi, params) {
	if (fromUi === void 0 || messages.supplied?.(key) !== false) return messages.t(key, params);
	return fromUi;
}
/** The plural category of `n` in `locale`; `other` for an unknown locale. */
function pluralCategory(n, locale) {
	return pluralSelector(locale)(n);
}
/** Render one template: pick the plural form by `params.n`, then fill the placeholders. */
function formatMessage$1(template, params = {}, locale = "en") {
	return formatMessage(template, params, locale);
}
/** Build a translator over a bundle, with optional single-key overrides on top and the app's `translate` for model texts. Plural rules are built once per translator, on first use. */
function createTranslator(bundle = MESSAGE_BUNDLES.en, overrides = {}, options = {}) {
	const plain = options.translate === void 0 && Object.keys(overrides).length === 0;
	if (plain) {
		const hit = PLAIN_TRANSLATORS.get(bundle.catalog)?.get(bundle.locale);
		if (hit) return hit;
	}
	const catalog = {
		...bundle.catalog,
		...overrides
	};
	let select = null;
	const out = {
		locale: bundle.locale,
		t: (key, params) => {
			const template = catalog[key];
			if (typeof template !== "string") select ??= pluralSelector(bundle.locale);
			return renderTemplate(template, params, select ?? void 0);
		},
		with: (more) => createTranslator({
			locale: bundle.locale,
			catalog
		}, more, options),
		supplied: (key) => !sameTemplate(catalog[key], EN_MESSAGES[key]),
		...options.translate === void 0 ? {} : { translate: options.translate }
	};
	if (plain) {
		const byLocale = PLAIN_TRANSLATORS.get(bundle.catalog) ?? /* @__PURE__ */ new Map();
		byLocale.set(bundle.locale, out);
		PLAIN_TRANSLATORS.set(bundle.catalog, byLocale);
	}
	return out;
}
/** Translators of bare bundles, by catalog and locale (see `createTranslator`). */
const PLAIN_TRANSLATORS = /* @__PURE__ */ new WeakMap();
/** The English translator every store and component falls back to. */
const EN_TRANSLATOR = /* @__PURE__ */ createTranslator();
/** A fixed Monday (2024-01-01, UTC): weekday `i` (0 = Monday) is this date plus `i` days. */
const MONDAY_UTC_MS = Date.UTC(2024, 0, 1);
const DAY_MS = 864e5;
/**
* The name of weekday `index` (0 = Monday … 6 = Sunday, ISO order) in `locale`,
* from `Intl.DateTimeFormat` — day names are locale data, not catalog keys, so
* every locale the platform knows works without a translation.
*/
function weekdayName(index, locale, width = "long") {
	return new Intl.DateTimeFormat(locale, {
		weekday: width,
		timeZone: "UTC"
	}).format(new Date(MONDAY_UTC_MS + index * DAY_MS));
}
/** A region's display name ("DE" → "Germany" / "Deutschland") from `Intl.DisplayNames`; the code itself when the platform has no names. */
function regionName(code, locale) {
	try {
		return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
	} catch {
		return code;
	}
}
//#endregion
export { DE_MESSAGES, EN_MESSAGES, EN_TRANSLATOR, FORM_MESSAGES, MESSAGE_BUNDLES, PLURAL_CATEGORIES, PLURAL_PARAM, createTranslator, formatMessage$1 as formatMessage, interpolate, pluralCategory, regionName, sharedWord, weekdayName, withTranslate };
