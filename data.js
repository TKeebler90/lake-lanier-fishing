// Lake Lanier Fishing Tracker — static mirror data.
// Spots/shops/baits mirror the Space's data files; SNAPSHOT carries the
// report-sourced lake conditions + what's biting as of Dec 4, 2026.
// Weather and the USGS gauge are fetched live in app.js.

const SPOTS = [
 {
  "name": "Lanier Harbor Park",
  "town": "Buford",
  "lat": 34.14673,
  "lng": -84.02757,
  "kayak": true,
  "shore": false,
  "features": "Boat ramps · day-use slips",
  "note": "City of Buford's public ramps at the old Lanier Harbor Marina on Pinetree Dr — loading and unloading only, no overnight docking. Summer hours 7 AM–9 PM, winter 7 AM–6 PM.",
  "fee": "Free (City of Buford)"
 },
 {
  "name": "East Bank Park",
  "town": "Buford",
  "lat": 34.14955,
  "lng": -84.0604,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps park on the east side of Buford Dam — a quick launch into the lower lake without crossing the dam.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Lanier Park",
  "town": "Sugar Hill",
  "lat": 34.151776,
  "lng": -84.059721,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing · picnic shelters",
  "note": "Corps park on Buford Dam Rd, minutes from Sugar Hill — the closest launch to the Sugar Hill side of the lake.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Buford Dam Park",
  "town": "Buford",
  "lat": 34.1546,
  "lng": -84.06432,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · swim beach · bank fishing",
  "note": "Right at the dam on the lower lake. Beach and bank water on the point; busy on summer weekends.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Shoal Creek Park",
  "town": "Buford",
  "lat": 34.159103,
  "lng": -84.007784,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · campground · bank fishing",
  "note": "Corps park by Shoal Creek Campground on Shadburn Ferry Rd — sheltered creek water a short paddle from the main lake.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Big Creek Park",
  "town": "Buford",
  "lat": 34.1662,
  "lng": -83.9933,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp on Big Creek Rd on the lower lake's east side — a quieter alternative to the dam-area parks.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "West Bank Park",
  "town": "Cumming",
  "lat": 34.16793,
  "lng": -84.07722,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · swim beach · bank fishing",
  "note": "West side of the dam off Buford Dam Rd — the same lower-lake water as Buford Dam Park from the Forsyth side.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Burton Mill Park",
  "town": "Flowery Branch",
  "lat": 34.167871,
  "lng": -83.976423,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · swim beach · bank fishing",
  "note": "Corps park on Yacht Club Rd off Gaines Ferry Rd, jointly managed with Hall County — beach launch next to the ramp makes for an easy kayak put-in.",
  "fee": "$8 day-use (Hall County/USACE)"
 },
 {
  "name": "Sawnee Campground",
  "town": "Cumming",
  "lat": 34.177143,
  "lng": -84.074679,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · campground · bank fishing",
  "note": "Forsyth County campground on the lower lake's west shore — the ramp serves campers first, so day-use access can be limited when the campground is full.",
  "fee": "Campground/day-use fee (Forsyth County)"
 },
 {
  "name": "Flowery Branch Bay Park",
  "town": "Flowery Branch",
  "lat": 34.18371,
  "lng": -83.93933,
  "kayak": false,
  "shore": true,
  "features": "Fishing pier · bank fishing",
  "note": "Small town park on the bay in downtown Flowery Branch — pier and bank access only, no ramp here.",
  "fee": "Free parking"
 },
 {
  "name": "Van Pugh South",
  "town": "Flowery Branch",
  "lat": 34.184173,
  "lng": -83.987181,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · campground · bank fishing",
  "note": "The south ramp of the Van Pugh pair, by the campground on Gaines Ferry Rd.",
  "fee": "$5 day-use (USACE)",
  "closed": "Temporarily closed — USACE listed this ramp closed in fall 2026. Check current USACE status before going."
 },
 {
  "name": "Van Pugh North",
  "town": "Flowery Branch",
  "lat": 34.186432,
  "lng": -83.980016,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · swim beach · bank fishing",
  "note": "Big south-lake point near the islands, with water on both sides — pick the lee side on a windy day.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Little Ridge Park",
  "town": "Cumming",
  "lat": 34.18999,
  "lng": -84.08991,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · beach · bank fishing",
  "note": "Forsyth County park near Bald Ridge Creek — quiet coves that fish well from a kayak in the morning.",
  "fee": "Free parking"
 },
 {
  "name": "Tidwell Park",
  "town": "Cumming",
  "lat": 34.194852,
  "lng": -84.064255,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp on Pilgrim Mill Rd — puts you on the lower lake's west side near the mouth of Bald Ridge Creek.",
  "fee": "$5 day-use (USACE)",
  "closed": "Closed long-term — Forsyth County's water-intake project closed this ramp in August 2026; the county expects it to reopen in 2029."
 },
 {
  "name": "Mary Alice Park",
  "town": "Cumming",
  "lat": 34.201,
  "lng": -84.09717,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · beach · bank fishing",
  "note": "Forsyth County park on the lake's southwest shore — a handy launch for the coves around Bald Ridge and Six Mile creeks.",
  "fee": "Free parking"
 },
 {
  "name": "Shady Grove Campground",
  "town": "Buford",
  "lat": 34.20293,
  "lng": -84.03627,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · campground · bank fishing",
  "note": "Forsyth County campground launch on Shadburn Ferry Rd — like Sawnee, the ramp primarily serves campers, so check day-use availability before counting on it.",
  "fee": "Campground/day-use fee (Forsyth County)"
 },
 {
  "name": "Bald Ridge Creek Park",
  "town": "Cumming",
  "lat": 34.2088,
  "lng": -84.08468,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · campground · bank fishing",
  "note": "Corps ramp by Bald Ridge Creek Campground — quiet creek-arm water with the main lake a short paddle away.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Young Deer Creek Park",
  "town": "Cumming",
  "lat": 34.22148,
  "lng": -84.05778,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Forsyth County ramp on Young Deer Creek — protected water that fishes well when the main lake is rough.",
  "fee": "Free parking"
 },
 {
  "name": "Two Mile Creek Park",
  "town": "Flowery Branch",
  "lat": 34.22162,
  "lng": -84.0009,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp on Bethel Rd — a mid-lake west-side launch close to the Two Mile and Four Mile creek arms.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Old Federal Campground Ramp",
  "town": "Flowery Branch",
  "lat": 34.222704,
  "lng": -83.950392,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · campground · bank fishing",
  "note": "The ramp inside Old Federal Campground on the lake's east side — main-lake points and island water right outside the cove. This ramp stays open when the separate day-use area closes for the season.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Old Federal Day Use",
  "town": "Flowery Branch",
  "lat": 34.22762,
  "lng": -83.93627,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "The day-use ramp at Old Federal, separate from the campground ramp — same east-side water without the campground gate.",
  "fee": "$5 day-use (USACE)",
  "closed": "Seasonally closed — USACE closed the day-use area for the season in fall 2026 while the campground ramp stayed open. Check current USACE status before going."
 },
 {
  "name": "Bethel Park",
  "town": "Gainesville",
  "lat": 34.2282,
  "lng": -83.99127,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps park on Swiss Air Rd on the mid-lake west shore — a handy launch between Two Mile Creek and Vanns Tavern.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Vanns Tavern Park",
  "town": "Flowery Branch",
  "lat": 34.23447,
  "lng": -83.9809,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp on the mid-lake east shore — a good base for the points and humps around the Highway 369 bridge.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Charleston Park",
  "town": "Cumming",
  "lat": 34.24323,
  "lng": -84.0461,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Forsyth County ramp on Charleston Ln — a quieter mid-lake launch on the west side.",
  "fee": "Free parking"
 },
 {
  "name": "Six Mile Creek Park",
  "town": "Cumming",
  "lat": 34.24645,
  "lng": -84.04017,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Forsyth County ramp where Six Mile Creek meets Browns Bridge Rd — creek water with main-lake points nearby.",
  "fee": "Free parking"
 },
 {
  "name": "Balus Creek Park",
  "town": "Oakwood",
  "lat": 34.25268,
  "lng": -83.91657,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Hall County ramp on Balus Creek off Mountain View Rd — sheltered water on the lake's southeast side, jointly managed with USACE.",
  "fee": "$8 day-use (Hall County/USACE)"
 },
 {
  "name": "Mountain View Park",
  "town": "Gainesville",
  "lat": 34.25493,
  "lng": -83.94597,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp on the mid-lake east shore near Balus Creek — a straightforward launch the dam-area crowds skip.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Long Hollow Park",
  "town": "Gainesville",
  "lat": 34.2818,
  "lng": -83.97332,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp off Bryant Rd on the Chestatee side — close to where the Chestatee arm opens into the main lake.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Keith's Bridge Park",
  "town": "Gainesville",
  "lat": 34.28237,
  "lng": -83.94395,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp on Old Keith Bridge Rd where the Chestatee arm narrows — creek-channel water in both directions.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "River Forks Park",
  "town": "Gainesville",
  "lat": 34.287893,
  "lng": -83.905873,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · beach · bank fishing",
  "note": "Where the Chattahoochee and Chestatee arms come together — two different kinds of water from one ramp.",
  "fee": "$5 day-use (USACE)",
  "closed": "Temporarily closed — Hall County has the park and campground closed Nov 1, 2026 to Mar 31, 2027 for waterline work."
 },
 {
  "name": "Lanier Point Park",
  "town": "Gainesville",
  "lat": 34.2971,
  "lng": -83.8703,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Hall County ramp at the Lanier Point athletic complex off Lanier Valley Dr — a mid-lake east-shore launch, jointly managed with USACE.",
  "fee": "$8 day-use (Hall County/USACE)"
 },
 {
  "name": "Robinson Park",
  "town": "Gainesville",
  "lat": 34.30317,
  "lng": -83.89705,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps day-use ramp on the east shore below River Forks.",
  "fee": "$5 day-use (USACE)",
  "closed": "Temporarily closed — USACE listed this ramp closed in fall 2026. Check current USACE status before going."
 },
 {
  "name": "Duckett Mill Park",
  "town": "Gainesville",
  "lat": 34.3055,
  "lng": -83.93247,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Chestatee-side park with shaded bank water; usually quieter than the big south-lake parks.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Little Hall Park",
  "town": "Gainesville",
  "lat": 34.3105,
  "lng": -83.94228,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp where Dawsonville Hwy crosses the Chestatee arm — a handy mid-arm launch with creek channels in both directions.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Simpson Park",
  "town": "Gainesville",
  "lat": 34.31983,
  "lng": -83.89047,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp on the east shore of the lower Chattahoochee arm — a small, usually quiet launch.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "War Hill Park",
  "town": "Dawsonville",
  "lat": 34.331141,
  "lng": -83.961652,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Up the Chestatee arm — clearer, cooler water and far less boat traffic for a kayak.",
  "fee": "$6 day-use (Dawson County)"
 },
 {
  "name": "Holly Park",
  "town": "Gainesville",
  "lat": 34.3344,
  "lng": -83.8533,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Ramp at the Lanier Islands end of the lake's east shore — island and main-lake water right outside.",
  "fee": "Park entry fee (Lanier Islands)"
 },
 {
  "name": "Sardis Creek Park",
  "town": "Gainesville",
  "lat": 34.33577,
  "lng": -83.88648,
  "kayak": true,
  "shore": true,
  "features": "Carry-in launch · bank fishing",
  "note": "Small creek-arm park with protected water — the spot to pick when the main lake is white-capping.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Bolding Mill Park",
  "town": "Gainesville",
  "lat": 34.33845,
  "lng": -83.9542,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · beach · bank fishing",
  "note": "Chestatee arm park next to the campground — good evening bank water after the ski boats go home.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Thompson Creek Park",
  "town": "Dawsonville",
  "lat": 34.3518,
  "lng": -84.02018,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · courtesy dock · bank fishing",
  "note": "Dawson County ramp up the Chestatee arm past War Hill — three lanes, lit at night, and some of the quietest water on the lake.",
  "fee": "$6 day-use (Dawson County)"
 },
 {
  "name": "Clarks Bridge Park",
  "town": "Gainesville",
  "lat": 34.35193,
  "lng": -83.79367,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Hall County ramp by the Clarks Bridge rowing venue on the upper Chattahoochee arm — flat, protected water for a kayak.",
  "fee": "Free parking"
 },
 {
  "name": "Thompson Bridge Park",
  "town": "Gainesville",
  "lat": 34.3521,
  "lng": -83.84643,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "On the upper Chattahoochee arm by the Thompson Bridge — work the current edges when the dam is pulling water.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Laurel Park",
  "town": "Gainesville",
  "lat": 34.35514,
  "lng": -83.81389,
  "kayak": true,
  "shore": true,
  "features": "8-lane boat ramp · fishing pier · bank fishing",
  "note": "Hall County park on the upper lake with the lake's big drought-proof mega ramp plus a fishing pier — an easy launch at any lake level, and good bank water when you're not launching.",
  "fee": "Free parking"
 },
 {
  "name": "Little River Park",
  "town": "Gainesville",
  "lat": 34.35893,
  "lng": -83.8289,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "North-end park on Little River — the creek the fishing reports name for stripers again and again.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Nix Bridge Park",
  "town": "Dawsonville",
  "lat": 34.36223,
  "lng": -83.98447,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Ramp at the end of Nix Bridge Rd, far up the Chestatee arm — river-like water and light boat traffic.",
  "fee": "$6 day-use (Dawson County)"
 },
 {
  "name": "Wahoo Creek Park",
  "town": "Gainesville",
  "lat": 34.38862,
  "lng": -83.85917,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · courtesy dock · bank fishing",
  "note": "Small Hall County park where Wahoo Creek meets the upper Chattahoochee arm — a creek the striper reports name again and again.",
  "fee": "Day-use fee (Hall County)"
 },
 {
  "name": "Don Carter State Park",
  "town": "Gainesville",
  "lat": 34.390263,
  "lng": -83.739385,
  "kayak": true,
  "shore": true,
  "features": "Boat ramps (2) · swim beach · bank fishing · trails",
  "note": "Georgia's state park on Lanier, up the Chattahoochee arm, with two ramps — trails lead to quiet bank spots away from the ramps.",
  "fee": "$10 parking (ParkPass)"
 },
 {
  "name": "Toto Creek Park",
  "town": "Dahlonega",
  "lat": 34.39278,
  "lng": -83.98418,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Far northwest arm — the quietest water on the lake and a fine dawn launch.",
  "fee": "$6 day-use (Dawson County)"
 },
 {
  "name": "Lula Bridge WMA South",
  "town": "Lula",
  "lat": 34.415048,
  "lng": -83.707816,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Corps ramp (signed as Lula Park) at the Lula Bridge on the upper Chattahoochee — river-style water at the top of the lake.",
  "fee": "$5 day-use (USACE)"
 },
 {
  "name": "Belton Bridge Park",
  "town": "Lula",
  "lat": 34.44447,
  "lng": -83.68388,
  "kayak": true,
  "shore": true,
  "features": "Boat ramp · bank fishing",
  "note": "Hall County water access point at Belton Bridge, the farthest-north ramp on the lake — jointly managed with USACE.",
  "fee": "Free parking",
  "closed": "Seasonally closed — the 2026 season ran Mar 24–Sep 22, and USACE listed the ramp closed in fall 2026. Check current status before going."
 },
 {
  "name": "Aquamarina Lazy Days",
  "town": "Buford",
  "lat": 34.167416,
  "lng": -83.999024,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "Private marina on the lower lake's east side with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 },
 {
  "name": "Holiday Marina",
  "town": "Buford",
  "lat": 34.172281,
  "lng": -84.003077,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "Private marina on the lower lake off Buford Dam Rd with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 },
 {
  "name": "Harbor Landing Marina",
  "town": "Buford",
  "lat": 34.179811,
  "lng": -84.029531,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "Private marina on Shoal Creek with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 },
 {
  "name": "Hideaway Bay Marina",
  "town": "Flowery Branch",
  "lat": 34.183311,
  "lng": -83.938755,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "Private marina in a protected Flowery Branch cove with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 },
 {
  "name": "Habersham Marina",
  "town": "Cumming",
  "lat": 34.192217,
  "lng": -84.103333,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "Private marina on the lower lake's west shore with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 },
 {
  "name": "Aqualand Marina",
  "town": "Flowery Branch",
  "lat": 34.202921,
  "lng": -83.970359,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "One of the lake's biggest marinas, on the mid-lake east shore, with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 },
 {
  "name": "Bald Ridge Marina",
  "town": "Cumming",
  "lat": 34.208906,
  "lng": -84.099338,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "Private marina at the mouth of Bald Ridge Creek with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 },
 {
  "name": "Sunrise Cove Marina",
  "town": "Oakwood",
  "lat": 34.23752,
  "lng": -83.936207,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "Private marina on the mid-lake east shore with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 },
 {
  "name": "Port Royale Marina",
  "town": "Flowery Branch",
  "lat": 34.250783,
  "lng": -83.958167,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "Private marina on the mid-lake east shore with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 },
 {
  "name": "Gainesville Marina",
  "town": "Gainesville",
  "lat": 34.316452,
  "lng": -83.875733,
  "kayak": false,
  "shore": false,
  "marina": true,
  "features": "Marina boat ramp",
  "note": "Private marina on the lower Chattahoochee arm with a launch ramp.",
  "fee": "Marina launch fee — call ahead"
 }
];

const SHOPS = [
 {
  "name": "Buford Dam Bait & Tackle",
  "town": "Cumming",
  "lat": 34.18054,
  "lng": -84.08887,
  "liveBait": true,
  "tackle": true,
  "note": "Right by Buford Dam on the lake's south end — the closest bait stop to Buford. Live bait and tackle for all your fishing needs, open 7 days a week.",
  "hours": "Open daily 6 AM–6 PM (Fri–Sat till 8 PM)",
  "address": "2595 Buford Dam Rd, Cumming, GA",
  "phone": "(706) 429-7211"
 },
 {
  "name": "Hammond's Fishing Center",
  "town": "Cumming",
  "lat": 34.25907,
  "lng": -84.07545,
  "liveBait": true,
  "tackle": true,
  "note": "Full-service fishing center on Browns Bridge Rd. Live blueback herring, gizzard shad, minnows, trout, and crickets, plus a big tackle selection — a go-to for Lanier striper bait.",
  "hours": "Open daily 5:30 AM–7 PM",
  "address": "4235 Browns Bridge Rd, Cumming, GA",
  "phone": "(770) 888-6898"
 },
 {
  "name": "The Outdoor Depot",
  "town": "Gainesville",
  "lat": 34.29559,
  "lng": -83.83939,
  "liveBait": false,
  "tackle": true,
  "note": "Family-run sporting goods store in Gainesville with a stocked fishing department alongside archery and outdoor gear.",
  "hours": "Mon–Fri 9 AM–7 PM · Sat 9 AM–6 PM · Sun 1–5 PM",
  "address": "250 John W Morrow Jr Pkwy, Gainesville, GA",
  "phone": "(770) 539-9356"
 },
 {
  "name": "Sam's Market",
  "town": "Gainesville",
  "lat": 34.35724,
  "lng": -83.82055,
  "liveBait": true,
  "tackle": false,
  "note": "Convenience store and gas station on Cleveland Hwy that stocks fishing bait — handy on the way to the lake's north end.",
  "hours": "Open from 5 AM most days",
  "address": "2145 Cleveland Hwy, Gainesville, GA",
  "phone": "(770) 536-6421"
 },
 {
  "name": "In-N-Out The Bait Shop",
  "town": "Gainesville",
  "lat": 34.36845,
  "lng": -83.81079,
  "liveBait": true,
  "tackle": false,
  "note": "Bait shop and convenience store on Cleveland Hwy, open late — a good stop before an early launch or on the way home from an evening trip.",
  "hours": "Open 6 AM–midnight (Sun from 7 AM)",
  "address": "3275 Cleveland Hwy, Gainesville, GA",
  "phone": "(770) 532-7050"
 }
];

const SNAPSHOT = {
 "fetchedAt": "2026-12-04T11:53:00.439Z",
 "lake": {
  "levelText": "pool 1,061.77 ft",
  "waterTempText": "58°F",
  "clarity": "Clear",
  "reportDate": "Nov 30–Dec 2, 2026",
  "gaugeTempF": 53.1,
  "gaugeTime": "2026-12-04T06:30:00.000-05:00"
 },
 "species": [
  {
   "name": "Spotted bass",
   "bite": "primary; schooling on points and humps, brush at midday",
   "where": "main-lake and secondary points, creeks and flats",
   "depths": "5-20 ft",
   "baits": "topwater, spybait and swimbait"
  },
  {
   "name": "Striped bass",
   "bite": "good bite, best late morning into midday",
   "where": "north and south ends, creeks including Wahoo Creek, Flat Creek and Mud Creek, south of Browns Bridge",
   "depths": "60 feet deep in 80-100 feet of water",
   "baits": "live shiners and blueback herring on downlines and weightless planer boards; topwater on schooling fish"
  },
  {
   "name": "Crappie",
   "bite": "slow; will still bite",
   "where": "brush piles and other structure, tight to structure",
   "depths": "5 to 10 feet down over 12 to 20 feet of water",
   "baits": "live minnows"
  },
  {
   "name": "Largemouth bass",
   "bite": "slow",
   "where": "main lake points",
   "depths": "deep",
   "baits": "downsize baits"
  },
  {
   "name": "Catfish",
   "bite": "off; effectively done for the year",
   "where": "",
   "depths": "",
   "baits": ""
  },
  {
   "name": "White bass",
   "bite": "slow; bites are sporadic",
   "where": "main lake structure",
   "depths": "deep",
   "baits": ""
  },
  {
   "name": "Gar",
   "bite": "effectively done for the year",
   "where": "",
   "depths": "",
   "baits": ""
  }
 ],
 "sources": [
  {
   "title": "Lake Lanier Fishing Report – Bass | Freshwater Cast",
   "url": "https://www.freshwatercast.com/georgia/casts/lanier/",
   "date": null
  },
  {
   "title": "Lake Lanier Fishing Report December 2026",
   "url": "https://www.catchingnotfishing.com/lake-lanier-fishing-report-december-2026/",
   "date": null
  },
  {
   "title": "Lake Lanier Striper Fishing Report – November 29, 2026",
   "url": "https://lakelanierstripersnipers.com/lake-lanier-striper-fishing-report-november-29-2026/",
   "date": null
  },
  {
   "title": "Lake Lanier | Fishing Report",
   "url": "https://www.noeoutdoors.com/lakelanier",
   "date": null
  },
  {
   "title": "Lake Lanier, GA Fishing Seasons | Jeff Blair Striper Guides",
   "url": "https://jeffblairstriperguides.com/lake-lanier-fishing-seasons",
   "date": null
  },
  {
   "title": "Lake Lanier, Georgia Fishing Forecast & Best Lures | AIngler",
   "url": "https://aingler.net/lake/1-lake-lanier",
   "date": null
  }
 ],
 "reportsError": null
};

const BAIT_TYPES = [
  {
    type: "Umbrella rig",
    blurb:
      "An umbrella rig fans several swimbaits out on wire arms so the whole thing looks like a small school of shad. The Mini Mack is the downsized version made for Lanier stripers.",
    image: "assets/baits/umbrella-rig.jpg",
    alt: "An umbrella rig with wire arms, spinner blades, and small swimbaits",
    credit: "Photo: Picasso Lures",
    creditUrl: "https://www.picassooutdoors.com/Articles.asp?ID=273",
    match: /mini mack|umbrella|alabama rig/i,
  },
  {
    type: "Jigging spoon",
    blurb:
      "A metal jigging spoon flutters and flashes like a wounded shad as it falls. On Lanier it's jigged up and down over deep humps, points, and timber for stripers and spotted bass.",
    image: "assets/baits/spoon.jpg",
    alt: "Silver and green metal jigging spoon lures with treble hooks",
    credit: "Photo: HYD Fishing Tackle",
    creditUrl: "https://www.hydfishingtackle.com/detail/Lure spoon baits metal.html",
    match: /spoon/i,
  },
  {
    type: "Planer board",
    blurb:
      "A planer board clips to the line and planes the bait out to the side of the boat as it moves, so live herring or trout can be pulled wide of the boat over open water. Lanier striper guides run several at once.",
    image: "assets/baits/planer-board.jpg",
    alt: "A red planer board used to pull a bait out to the side of a boat",
    credit: "Photo: planer board product listing",
    creditUrl: null,
    match: /planer/i,
  },
  {
    type: "Live trout (bait)",
    blurb:
      "Small live trout are a big-fish bait on Lanier — they're fished on downlines and planer boards through the colder months, when the largest stripers are feeding.",
    image: "assets/baits/trout.jpg",
    alt: "Close-up of a rainbow trout's head, showing its spots and pink cheek",
    credit: "Photo: The Catch and The Hatch",
    creditUrl: "https://thecatchandthehatch.com/spring-fly-fishing-for-trout-euro-nymphing-guide/",
    match: /trout/i,
  },
  {
    type: "Blueback herring (live bait)",
    blurb:
      "Blueback herring are the main forage fish in Lake Lanier. Live herring are fished on downlines, free-lines, and planer boards for stripers, and spotted bass key on them too.",
    image: "assets/baits/herring.jpg",
    alt: "A blueback herring, a silvery baitfish with a dark back",
    credit: "Illustration: Duane Raver / USFWS, via Earthjustice",
    creditUrl:
      "https://earthjustice.org/press/2017/fishermen-angle-victory-to-protect-link-in-ocean-s-food-chain",
    match: /herring|downline|free-?line/i,
  },
  {
    type: "Live shiners",
    blurb:
      "Live shiners are hooked through the lips or back and fished under a float or on a free line. They're a classic bait for Lanier stripers and crappie.",
    image: "assets/baits/baitfish.jpg",
    alt: "A live shiner on a hook, held in an angler's palm",
    credit: "Photo: Wired2Fish",
    creditUrl:
      "https://www.wired2fish.com/trout/live-bait-trout-tactics-for-streams?utm_source=dlvr.it&utm_medium=facebook",
    match: /shiner/i,
  },
  {
    type: "Live minnows",
    blurb:
      "Live minnows are hooked through the lips or back and fished under a float or on a light jig head — the go-to crappie bait on Lanier, especially around brush and dock floats.",
    image: "assets/baits/baitfish.jpg",
    alt: "A live minnow on a hook, held in an angler's palm",
    credit: "Photo: Wired2Fish",
    creditUrl:
      "https://www.wired2fish.com/trout/live-bait-trout-tactics-for-streams?utm_source=dlvr.it&utm_medium=facebook",
    match: /minnow/i,
  },
  {
    type: "Underspin",
    blurb:
      "An underspin is a swimbait jig head with a small willow blade spinning underneath. The flash and thump call spotted bass in, and it's a Lanier staple for schooling fish — the GA Blade Shad Spin is one made for this lake.",
    image: "assets/baits/underspin.jpg",
    alt: "A chartreuse underspin — a swimbait on a jig head with a small gold blade underneath",
    credit: "Photo: 6th Sense Pecos Underspin, via FishUSA",
    creditUrl: "https://www.fishusa.com/6th-Sense-Pecos-Willow-Blade-Underspin-Swimbait-Jig/?sku=269981",
    match: /underspin|shad spin|blade spin/i,
  },
  {
    type: "Spybait",
    blurb:
      "A spybait is a slender minnow plug with a tiny prop at each end. It's reeled painfully slowly through clear water, shimmying and flashing — a finesse bait for Lanier's clear-water spotted bass.",
    image: "assets/baits/spybait.jpg",
    alt: "A slender spybait lure with a small propeller at each end",
    credit: "Photo: Duo Realis Spinbait, via Tackle Warehouse",
    creditUrl: "https://www.tacklewarehouse.com/Duo_Realis_Spinbait_Spybait_Series/descpage-DUOSP90.html",
    match: /spy ?bait/i,
  },
  {
    type: "Crappie jigs",
    blurb:
      "Small tube and hair jigs — often around 1 to 2 inches — are cast or jigged around brush piles and dock floats for crappie, sometimes tipped with a minnow.",
    image: "assets/baits/crappie-jig.jpg",
    alt: "Small crappie tube jigs in orange, black, and chartreuse",
    credit: "Photo: crappie tube jig listing",
    creditUrl: null,
    match: /tube jig|crappie jig/i,
  },
  {
    type: "Skirted jig",
    blurb:
      "A skirted jig imitates a crawfish or baitfish along the bottom. It's pitched to docks, rock, and brush and worked with short hops and drags.",
    image: "assets/baits/jig.jpg",
    alt: "A green skirted bass jig with a weed guard",
    credit: "Photo: Westin, via Fiskedeal",
    creditUrl: "https://fiskedeal.dk/t/jig-heads/westin-slide-up-skirted-rubber-jig-5g-tungsten",
    match: /jig/i,
  },
  {
    type: "Swimbait",
    blurb:
      "A soft swimbait wobbles like a shad as it swims. On Lanier they're cast to points and humps or slow-rolled over deep structure for spotted bass and stripers.",
    image: "assets/baits/swimbait.jpg",
    alt: "A soft plastic swimbait with a paddle tail, painted like a perch",
    credit: "Photo: swimbait product listing",
    creditUrl: null,
    match: /swimbait|fluke|jerkbait|paddle ?tail/i,
  },
  {
    type: "Crankbait",
    blurb:
      "A crankbait dives and wobbles on the retrieve, its lip bumping rock and wood. It's a good way to cover water for spotted bass on points and creek channels.",
    image: "assets/baits/crankbait.jpg",
    alt: "A shad-pattern crankbait with a clear diving lip and treble hooks",
    credit: "Photo: CNYBIA crankbait guide",
    creditUrl: "https://www.cnybia.com/best-fluke-rod/",
    match: /crankbait|crank bait/i,
  },
  {
    type: "Topwater plug",
    blurb:
      "Topwater plugs and poppers churn and spit across the surface at dawn and dusk, drawing strikes from bass and stripers chasing shad on top.",
    image: "assets/baits/topwater.jpg",
    alt: "A gold topwater popper lure with a cupped mouth and treble hooks",
    credit: "Photo: Salt Strong",
    creditUrl: "https://www.saltstrong.com/articles/tackle-tuesday-topwater-edition/",
    match: /topwater|popper|spook|buzzbait|walking bait/i,
  },
  {
    type: "Spinnerbait",
    blurb:
      "A spinnerbait's blades flash and thump as it rolls through brush and around docks — a search bait for bass when the water is stained or the wind is up.",
    image: "assets/baits/spinnerbait.jpg",
    alt: "A chartreuse and white spinnerbait with gold and silver blades",
    credit: "Photo: FishRadar",
    creditUrl: "http://fishradar.fr/espece/brochet",
    match: /spinnerbait|chatterbait|bladed jig/i,
  },
  {
    type: "Soft plastic worm",
    blurb:
      "Soft plastics — finesse worms, stick baits, and craws — are fished on drop-shot, shaky-head, and Ned rigs and worked slowly along the bottom. A spotted bass staple on Lanier.",
    image: "assets/baits/bass-worm.jpg",
    alt: "A green pumpkin finesse worm with a chartreuse tail",
    credit: "Photo: Zoom Finesse Worm, via Big Fish Outfitter",
    creditUrl: "https://bigfishoutfitter.net/Zoom-004104-Finesse-Worm-Green-Pumpkin-Chartreuse-p273731642",
    match: /worm|senko|drop ?shot|ned rig|shak(y|ey)|finesse|plastic|craw|creature|stick bait/i,
  },
];

const BAIT_FALLBACK = {
  type: "Bait & tackle",
  blurb:
    "The reports name a mix of baits and rigs for this one. This is a general assortment of lures — check the report wording on the card for the exact bait and size that's working.",
  image: "assets/baits/assorted-lures.jpg",
  alt: "An assortment of fishing lures — crankbaits, spoons, jigs, and soft baits",
  credit: "Photo: lure assortment listing",
  creditUrl: null,
  match: /$^/,
};

const TIME_TAIL =
  /\s+(at dawn|at dusk|at daybreak|at first light|at night|in the morning|in the evening)$/i;
const TIME_ONLY = /^(dawn|dusk|daybreak|first light|early morning|late evening|night|morning|evening)$/i;

/** Breaks a report's baits text into one entry per bait. */
function splitBaits(baits) {
  const parts = baits
    .split(/[,;•·]|\s+and\s+/i)
    .map((p) => p.trim().replace(/\.+$/, "").replace(TIME_TAIL, "").trim())
    .filter((p) => p.length > 0 && !TIME_ONLY.test(p));
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    const key = p.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
    if (out.length >= 10) break;
  }
  return out.length > 0 ? out : [baits.trim()];
}

/** Matches one bait (as named in a report) to its type photo and blurb. */
function baitInfo(name, speciesName) {
  let t = BAIT_TYPES.find((x) => x.match.test(name));
  // Small jigs named for crappie get the crappie tube-jig photo even when
  // the report just says "jigs".
  if (t && t.type === "Skirted jig" && /crappie/i.test(speciesName)) {
    t = BAIT_TYPES.find((x) => x.type === "Crappie jigs") ?? t;
  }
  const chosen = t ?? BAIT_FALLBACK;
  return {
    name,
    type: chosen.type,
    blurb: chosen.blurb,
    image: chosen.image,
    alt: chosen.alt,
    credit: chosen.credit,
    creditUrl: chosen.creditUrl,
  };
}

function appleMapsUrl(spot) {
  return `https://maps.apple.com/?daddr=${spot.lat},${spot.lng}&q=${encodeURIComponent(spot.name)}`;
}
function shopAppleMapsUrl(shop) {
  return `https://maps.apple.com/?daddr=${shop.lat},${shop.lng}&q=${encodeURIComponent(shop.name)}`;
}
function shopTelUrl(shop) {
  return `tel:+1${shop.phone.replace(/\D/g, "")}`;
}
