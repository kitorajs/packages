import { LngLat } from "../core/geo.js";
import { Geocoder } from "../core/geocoder.js";
import { Locatable } from "../core/locator.js";
//#region src/samples/index.d.ts
/** One shop in the locator. */
export interface Shop extends Locatable {
  readonly hours: string;
  readonly phone: string;
  /** 1..5 */
  readonly rating: number;
}
/** Every amenity tag a sample shop can carry. */
export declare const SHOP_TAGS: readonly ["Wi-Fi", "Seating", "Drive-thru", "Late", "Roastery"];
/** 24 sample coffee shops across London. */
export declare const SHOPS: readonly Shop[];
/** Latency of the sample geocoder, in ms: long enough that a loading state shows. */
export declare const SAMPLE_GEOCODER_LATENCY_MS = 250;
/** Sample geocoder: the gazetteer plus the shops' addresses, with a little latency so loading shows. */
export declare const demoGeocoder: Geocoder;
/** A courier's route: depot in Clerkenwell → Soho → Westminster → South Bank → Borough. Follows real streets roughly. */
export declare const COURIER_ROUTE: readonly LngLat[];
/** The stops along the courier route, as fractions of its length. */
export declare const COURIER_STOPS: readonly [{
  readonly id: "depot";
  readonly label: "Depot";
  readonly at: 0;
}, {
  readonly id: "soho";
  readonly label: "Soho drop";
  readonly at: 0.36;
}, {
  readonly id: "westminster";
  readonly label: "Westminster drop";
  readonly at: 0.6;
}, {
  readonly id: "borough";
  readonly label: "Borough Market";
  readonly at: 1;
}];
/** A point of interest for the clustering demos. */
export interface Poi {
  readonly id: string;
  readonly name: string;
  readonly city: string;
  readonly location: LngLat;
}
/** `perCity` points scattered around every city in the gazetteer (about 32 cities). */
export declare function poiCloud(perCity: number, seed?: number): Poi[];
//#endregion