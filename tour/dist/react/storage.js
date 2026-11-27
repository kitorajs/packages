"use client";
import { memoryStorage } from "../core/storage.js";
import { localStorageAdapter } from "../dom/storage.js";
import { useMemo } from "react";
//#region src/react/storage.ts
/** Resolves a `StorageOption` to a store, once per adapter identity. */
function useStorage(option) {
	return useMemo(() => option === void 0 ? localStorageAdapter() : option ?? memoryStorage(), [option]);
}
//#endregion
export { useStorage };
