/// <reference types="geojson" preserve="true" />
import { ColorScheme } from "../core/styles.js";
import * as MapLibre from "maplibre-gl";
//#region src/dom/index.d.ts
/** The engine module the React parts drive: maplibre-gl, or anything API-compatible with it. */
export type MapEngine = typeof MapLibre;
/** Loads the engine. Swap it to preload, to pin a fork, or to stub the engine in tests. */
export type MapEngineLoader = () => Promise<MapEngine>;
/** A live map instance of the engine. */
export type MapInstance = MapLibre.Map;
/** Default loader: `maplibre-gl` and its CSS, fetched on first use (the browser caches the module after). */
export declare const loadMapLibre: MapEngineLoader;
/** Can this browser draw a WebGL map? False on the server, in old browsers and with GPU access blocked. */
export declare function supportsWebGL(): boolean;
/** Class on `<html>` that marks dark mode (Tailwind's `dark` variant convention). */
export declare const DARK_CLASS = "dark";
/** The page's colour scheme right now: the `dark` class on `<html>`. Light on the server. */
export declare function readColorScheme(): ColorScheme;
/** Call `onChange` whenever the page flips scheme; returns the unsubscribe. */
export declare function observeColorScheme(onChange: (scheme: ColorScheme) => void): () => void;
/** Engine types the React layer names, re-exported so only this layer imports `maplibre-gl`. */
export type MarkerAnchor = MapLibre.PositionAnchor;
/** MapLibre's map constructor options. */
export type MapEngineOptions = MapLibre.MapOptions;
/** A MapLibre GeoJSON source, as returned by `map.getSource`. */
export type GeoJSONSourceHandle = MapLibre.GeoJSONSource;
/** A MapLibre marker instance. */
export type MarkerHandle = MapLibre.Marker;
//#endregion