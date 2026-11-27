//#region src/core/demo-places.ts
const city = (id, label, secondary, lat, lng, span) => ({
	id,
	label,
	secondary,
	kind: "city",
	location: {
		lat,
		lng
	},
	bounds: {
		west: lng - span,
		east: lng + span,
		south: lat - span * .6,
		north: lat + span * .6
	}
});
const poi = (id, label, secondary, lat, lng, kind = "landmark") => ({
	id,
	label,
	secondary,
	kind,
	location: {
		lat,
		lng
	}
});
/** ~50 places: capitals and big cities, famous landmarks, and street addresses in London, Paris and New York. */
const DEMO_PLACES = [
	city("london", "London", "England, United Kingdom", 51.5072, -.1276, .35),
	city("paris", "Paris", "Île-de-France, France", 48.8566, 2.3522, .18),
	city("berlin", "Berlin", "Germany", 52.52, 13.405, .3),
	city("madrid", "Madrid", "Community of Madrid, Spain", 40.4168, -3.7038, .22),
	city("rome", "Rome", "Lazio, Italy", 41.9028, 12.4964, .2),
	city("amsterdam", "Amsterdam", "North Holland, Netherlands", 52.3676, 4.9041, .12),
	city("zurich", "Zürich", "Switzerland", 47.3769, 8.5417, .08),
	city("vienna", "Vienna", "Austria", 48.2082, 16.3738, .15),
	city("lisbon", "Lisbon", "Portugal", 38.7223, -9.1393, .1),
	city("copenhagen", "Copenhagen", "Denmark", 55.6761, 12.5683, .12),
	city("new-york", "New York", "New York, United States", 40.7128, -74.006, .3),
	city("san-francisco", "San Francisco", "California, United States", 37.7749, -122.4194, .12),
	city("los-angeles", "Los Angeles", "California, United States", 34.0522, -118.2437, .4),
	city("chicago", "Chicago", "Illinois, United States", 41.8781, -87.6298, .25),
	city("toronto", "Toronto", "Ontario, Canada", 43.6532, -79.3832, .25),
	city("mexico-city", "Mexico City", "Mexico", 19.4326, -99.1332, .3),
	city("sao-paulo", "São Paulo", "Brazil", -23.5505, -46.6333, .35),
	city("buenos-aires", "Buenos Aires", "Argentina", -34.6037, -58.3816, .25),
	city("tokyo", "Tokyo", "Japan", 35.6762, 139.6503, .35),
	city("seoul", "Seoul", "South Korea", 37.5665, 126.978, .25),
	city("singapore", "Singapore", "Singapore", 1.3521, 103.8198, .2),
	city("mumbai", "Mumbai", "Maharashtra, India", 19.076, 72.8777, .25),
	city("delhi", "New Delhi", "Delhi, India", 28.6139, 77.209, .3),
	city("bengaluru", "Bengaluru", "Karnataka, India", 12.9716, 77.5946, .25),
	city("dubai", "Dubai", "United Arab Emirates", 25.2048, 55.2708, .3),
	city("istanbul", "Istanbul", "Türkiye", 41.0082, 28.9784, .3),
	city("cairo", "Cairo", "Egypt", 30.0444, 31.2357, .25),
	city("nairobi", "Nairobi", "Kenya", -1.2921, 36.8219, .2),
	city("cape-town", "Cape Town", "Western Cape, South Africa", -33.9249, 18.4241, .25),
	city("sydney", "Sydney", "New South Wales, Australia", -33.8688, 151.2093, .35),
	city("melbourne", "Melbourne", "Victoria, Australia", -37.8136, 144.9631, .35),
	city("auckland", "Auckland", "New Zealand", -36.8485, 174.7633, .25),
	poi("eiffel", "Eiffel Tower", "Champ de Mars, Paris, France", 48.85837, 2.29448),
	poi("louvre", "Louvre Museum", "Rue de Rivoli, Paris, France", 48.86061, 2.33764, "museum"),
	poi("big-ben", "Big Ben", "Westminster, London, United Kingdom", 51.50073, -.12463),
	poi("british-museum", "British Museum", "Great Russell Street, London, United Kingdom", 51.51939, -.12698, "museum"),
	poi("tower-bridge", "Tower Bridge", "Tower Bridge Road, London, United Kingdom", 51.50546, -.07536),
	poi("colosseum", "Colosseum", "Piazza del Colosseo, Rome, Italy", 41.89021, 12.49223),
	poi("sagrada", "Sagrada Família", "Carrer de Mallorca, Barcelona, Spain", 41.40363, 2.17436),
	poi("brandenburg", "Brandenburg Gate", "Pariser Platz, Berlin, Germany", 52.51628, 13.3777),
	poi("statue-liberty", "Statue of Liberty", "Liberty Island, New York, United States", 40.68925, -74.0445),
	poi("central-park", "Central Park", "Manhattan, New York, United States", 40.78254, -73.96531, "park"),
	poi("golden-gate", "Golden Gate Bridge", "San Francisco, California, United States", 37.81993, -122.47825),
	poi("opera-house", "Sydney Opera House", "Bennelong Point, Sydney, Australia", -33.85678, 151.2153),
	poi("taj-mahal", "Taj Mahal", "Agra, Uttar Pradesh, India", 27.17501, 78.04215),
	poi("shibuya", "Shibuya Crossing", "Shibuya, Tokyo, Japan", 35.65952, 139.70055),
	poi("221b", "221B Baker Street", "Marylebone, London NW1 6XE, United Kingdom", 51.52377, -.15855, "address"),
	poi("10-downing", "10 Downing Street", "Westminster, London SW1A 2AA, United Kingdom", 51.50344, -.1277, "address"),
	poi("1-infinite", "1 Infinite Loop", "Cupertino, CA 95014, United States", 37.33182, -122.03118, "address"),
	poi("350-fifth", "350 Fifth Avenue", "Midtown, New York, NY 10118, United States", 40.74844, -73.98566, "address"),
	poi("5-rue-de-rivoli", "5 Rue de Rivoli", "75004 Paris, France", 48.85532, 2.36093, "address")
];
//#endregion
export { DEMO_PLACES };
