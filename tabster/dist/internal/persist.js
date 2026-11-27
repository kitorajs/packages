//#region src/internal/persist.ts
/**
* Persist a snapshot through the adapter. Catches throw / reject so
* a failing adapter never crashes the dock — surfaces a warning so
* the developer notices in the console.
*/
async function writeAdapter(adapter, version, layout) {
	if (!adapter) return;
	try {
		await adapter.save({
			version,
			layout
		});
	} catch (err) {
		console.warn("[Tabster] adapter save failed", err);
	}
}
/**
* Coalesce a burst of layout events into one persist call.
*
*   - `delayMs <= 0` → fires immediately (debounce is opt-in)
*   - Each call clears any previous pending timer and re-schedules.
*   - `timerRef` is owned by the caller so they can flush on unmount.
*/
function schedulePersist(timerRef, delayMs, fn) {
	if (delayMs <= 0) {
		fn();
		return;
	}
	if (timerRef.current != null) clearTimeout(timerRef.current);
	timerRef.current = setTimeout(() => {
		timerRef.current = null;
		fn();
	}, delayMs);
}
/**
* Walk a snapshot from its stored version up to `targetVersion` by
* chaining the registered migrators.
*
*   - Same version → returns the snapshot as-is.
*   - Newer than target → returns `null` + warns (downgrade unsupported).
*   - Missing migrator → returns `null` + warns.
*   - Migrator throws / returns null / returns wrong version → `null` + warns.
*
* Caller falls back to `initialPanels` when this returns `null`. The
* dock never enters a broken state from a bad snapshot.
*/
function chainMigrate(snapshot, targetVersion, migrators) {
	if (snapshot.version === targetVersion) return snapshot;
	if (snapshot.version > targetVersion) {
		console.warn(`[Tabster] snapshot version ${snapshot.version} is newer than current ${targetVersion}; ignoring.`);
		return null;
	}
	let current = snapshot;
	while (current.version < targetVersion) {
		const fn = migrators?.[current.version];
		if (!fn) {
			console.warn(`[Tabster] no migrator registered for version ${current.version} → ${current.version + 1}; discarding snapshot.`);
			return null;
		}
		try {
			const next = fn(current);
			if (!next) return null;
			if (next.version !== current.version + 1) {
				console.warn(`[Tabster] migrator ${current.version} returned wrong target version ${next.version}; expected ${current.version + 1}`);
				return null;
			}
			current = next;
		} catch (err) {
			console.warn(`[Tabster] migrator ${current.version} threw`, err);
			return null;
		}
	}
	return current;
}
//#endregion
export { chainMigrate, schedulePersist, writeAdapter };
