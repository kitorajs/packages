import { createFakeGeocoder } from "../core/geocoder.js";
import { DEMO_PLACES } from "../core/demo-places.js";
//#region src/samples/index.ts
const shop = (id, name, address, lat, lng, tags, rating, hours = "7:00–19:00") => ({
	id,
	name,
	address,
	location: {
		lat,
		lng
	},
	tags,
	rating,
	hours,
	phone: `+44 20 7${String(100 + id.length * 37).slice(0, 3)} ${String(1e3 + rating * 911).slice(0, 4)}`
});
/** Every amenity tag a sample shop can carry. */
const SHOP_TAGS = [
	"Wi-Fi",
	"Seating",
	"Drive-thru",
	"Late",
	"Roastery"
];
/** 24 sample coffee shops across London. */
const SHOPS = [
	shop("soho", "Ember Soho", "41 Old Compton St, W1D 6HF", 51.5131, -.1318, [
		"Wi-Fi",
		"Seating",
		"Late"
	], 4.7, "7:00–23:00"),
	shop("covent", "Ember Covent Garden", "12 Floral St, WC2E 9DH", 51.5122, -.124, ["Wi-Fi", "Seating"], 4.5),
	shop("kings-x", "Ember King's Cross", "3 Pancras Sq, N1C 4AG", 51.5341, -.1251, [
		"Wi-Fi",
		"Seating",
		"Roastery"
	], 4.8),
	shop("shoreditch", "Ember Shoreditch", "88 Curtain Rd, EC2A 3AA", 51.5245, -.0798, [
		"Wi-Fi",
		"Late",
		"Roastery"
	], 4.6, "7:00–22:00"),
	shop("bank", "Ember Bank", "1 Poultry, EC2R 8EJ", 51.5135, -.0905, ["Seating"], 4.1),
	shop("london-bridge", "Ember London Bridge", "14 Borough High St, SE1 9QG", 51.505, -.0893, ["Wi-Fi"], 4.3),
	shop("southbank", "Ember South Bank", "Belvedere Rd, SE1 8XX", 51.5068, -.1158, ["Seating", "Late"], 4.4, "8:00–22:00"),
	shop("westminster", "Ember Westminster", "48 Victoria St, SW1H 0EU", 51.4985, -.134, ["Wi-Fi"], 3.9),
	shop("victoria", "Ember Victoria", "Victoria Station, SW1V 1JU", 51.4952, -.1441, ["Drive-thru"], 3.8, "5:30–21:00"),
	shop("chelsea", "Ember Chelsea", "120 King's Rd, SW3 4TR", 51.4893, -.166, ["Seating", "Wi-Fi"], 4.6),
	shop("kensington", "Ember Kensington", "175 Kensington High St, W8 6SH", 51.5009, -.1925, ["Seating"], 4.2),
	shop("notting-hill", "Ember Notting Hill", "202 Portobello Rd, W11 1LJ", 51.5155, -.2052, ["Wi-Fi", "Roastery"], 4.9),
	shop("paddington", "Ember Paddington", "Praed St, W2 1HU", 51.5167, -.1764, ["Drive-thru", "Wi-Fi"], 3.7, "5:30–22:00"),
	shop("marylebone", "Ember Marylebone", "51 Marylebone High St, W1U 5HW", 51.5203, -.1513, ["Seating"], 4.5),
	shop("camden", "Ember Camden", "214 Camden High St, NW1 8QR", 51.5408, -.1438, ["Late", "Wi-Fi"], 4.3, "7:00–00:00"),
	shop("islington", "Ember Angel", "347 Upper St, N1 0PD", 51.539, -.1025, ["Seating", "Wi-Fi"], 4.4),
	shop("hackney", "Ember Hackney", "10 Mare St, E8 4RP", 51.5381, -.057, ["Roastery", "Seating"], 4.7),
	shop("canary", "Ember Canary Wharf", "Cabot Sq, E14 4QT", 51.5054, -.0235, ["Wi-Fi"], 4, "6:30–20:00"),
	shop("greenwich", "Ember Greenwich", "1 Nelson Rd, SE10 9JB", 51.4816, -.009, ["Seating", "Late"], 4.5),
	shop("brixton", "Ember Brixton", "Coldharbour Ln, SW9 8PR", 51.4622, -.1146, ["Late", "Roastery"], 4.6, "8:00–23:00"),
	shop("clapham", "Ember Clapham", "35 The Pavement, SW4 0JE", 51.4618, -.1384, ["Seating", "Wi-Fi"], 4.2),
	shop("hammersmith", "Ember Hammersmith", "King St, W6 9JT", 51.4927, -.224, ["Drive-thru"], 3.6, "6:00–21:00"),
	shop("stratford", "Ember Stratford", "Westfield Ave, E20 1EJ", 51.5432, -.0067, ["Drive-thru", "Wi-Fi"], 3.9),
	shop("wimbledon", "Ember Wimbledon", "14 Wimbledon Hill Rd, SW19 7NY", 51.4214, -.2064, ["Seating"], 4.3)
];
/** Latency of the sample geocoder, in ms: long enough that a loading state shows. */
const SAMPLE_GEOCODER_LATENCY_MS = 250;
/** Sample geocoder: the gazetteer plus the shops' addresses, with a little latency so loading shows. */
const demoGeocoder = createFakeGeocoder([...DEMO_PLACES, ...SHOPS.map((s) => ({
	id: `shop:${s.id}`,
	label: s.name,
	secondary: s.address,
	location: s.location,
	kind: "address"
}))], { latencyMs: 250 });
/** A courier's route: depot in Clerkenwell → Soho → Westminster → South Bank → Borough. Follows real streets roughly. */
const COURIER_ROUTE = [
	{
		lng: -.1052,
		lat: 51.5234
	},
	{
		lng: -.1093,
		lat: 51.5214
	},
	{
		lng: -.1146,
		lat: 51.5185
	},
	{
		lng: -.1206,
		lat: 51.5166
	},
	{
		lng: -.1265,
		lat: 51.516
	},
	{
		lng: -.131,
		lat: 51.515
	},
	{
		lng: -.1333,
		lat: 51.5128
	},
	{
		lng: -.1299,
		lat: 51.5098
	},
	{
		lng: -.1276,
		lat: 51.508
	},
	{
		lng: -.127,
		lat: 51.5046
	},
	{
		lng: -.1257,
		lat: 51.501
	},
	{
		lng: -.1218,
		lat: 51.5009
	},
	{
		lng: -.1181,
		lat: 51.5016
	},
	{
		lng: -.1145,
		lat: 51.503
	},
	{
		lng: -.109,
		lat: 51.5049
	},
	{
		lng: -.1036,
		lat: 51.5062
	},
	{
		lng: -.0985,
		lat: 51.5065
	},
	{
		lng: -.0938,
		lat: 51.5049
	},
	{
		lng: -.0908,
		lat: 51.5038
	}
];
/** The stops along the courier route, as fractions of its length. */
const COURIER_STOPS = [
	{
		id: "depot",
		label: "Depot",
		at: 0
	},
	{
		id: "soho",
		label: "Soho drop",
		at: .36
	},
	{
		id: "westminster",
		label: "Westminster drop",
		at: .6
	},
	{
		id: "borough",
		label: "Borough Market",
		at: 1
	}
];
/** Seeded generator (mulberry32) so the cloud is the same on every load and every machine. */
function seeded(seed) {
	let a = seed;
	return () => {
		a = a + 1831565813 | 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
const KINDS = [
	"Café",
	"Gallery",
	"Bookshop",
	"Bakery",
	"Market",
	"Studio",
	"Park",
	"Bar"
];
/** `perCity` points scattered around every city in the gazetteer (about 32 cities). */
function poiCloud(perCity, seed = 7) {
	const rnd = seeded(seed);
	const out = [];
	for (const place of DEMO_PLACES) {
		if (place.kind !== "city" || !place.bounds) continue;
		const spanLng = (place.bounds.east - place.bounds.west) / 2;
		const spanLat = (place.bounds.north - place.bounds.south) / 2;
		for (let i = 0; i < perCity; i++) {
			const r = rnd() ** 1.6;
			const t = rnd() * Math.PI * 2;
			const kind = KINDS[Math.floor(rnd() * KINDS.length)] ?? "Café";
			out.push({
				id: `${place.id}-${i}`,
				name: `${kind} ${i + 1}`,
				city: place.label,
				location: {
					lng: place.location.lng + Math.cos(t) * r * spanLng,
					lat: place.location.lat + Math.sin(t) * r * spanLat
				}
			});
		}
	}
	return out;
}
//#endregion
export { COURIER_ROUTE, COURIER_STOPS, SAMPLE_GEOCODER_LATENCY_MS, SHOPS, SHOP_TAGS, demoGeocoder, poiCloud };
