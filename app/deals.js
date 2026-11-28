// Frost Friday — Black Friday 2026 deal data (v2: compact rows).
//
// Every price below was read by the v1 builder on 27 Nov 2026 (07:10 UTC)
// from the deals source named in each deal's expanded `source` field. The
// v2 rebuild changes NOTHING about the data — it only stores the same 37
// deals in a shorter shape (one row per deal, shared sources and check
// time hoisted out) so the file stays small and the page stays fast.
//
// A row carries: id, name, store, cat (category), sale, was, q (the store
// search query — the mapper builds the store search URL from it, except
// the three streaming service pages, which carry their full URL in q),
// src (a key into SOURCES), sig (verdict), ev (evidence), plus unit
// ("/mo" for subscriptions) and cmp (shared key when the same product
// is listed at two stores) where they apply.
//
// Prices move daily — the store listing is the final word before buying.
// Store links are store SEARCH pages, not direct product URLs, exactly
// as in v1: the roundups named the store and the price, not a product
// page. Discount % is always computed from sale and was, never typed.

var CHECKED = "2026-11-27T07:10:00Z";

var SOURCES = {
  "bee-bb": "Bee Bulletin — Best Buy Black Friday release, 17 Nov; re-checked 27 Nov",
  "bee-9to5": "Bee Bulletin — 9to5Toys, 23 Nov",
  "bee-nin": "Bee Bulletin — Nintendo.com, checked 23 Nov",
  "bee-lego": "Bee Bulletin — 9to5Toys, 20 Nov",
  "neeshu-retail": "Neeshu — official retailer pages, 21 Nov",
  "cnn": "Neeshu — CNN Underscored, 21 Nov",
  "tro": "Tech Research Online — Black Friday roundup",
  "g9to5": "9to5Google — Black Friday deals",
  "top10": "Top10-Best — Black Friday roundup, 6–11 Nov",
  "tomsg-6nov": "Tom's Guide — 6 Nov",
  "tomsg-stream": "Tom's Guide — streaming deals, 23 Nov",
  "cnet": "CNET — early Black Friday deals",
  "gg": "GameGavel — price-history verified, 23–25 Nov"
};

var ROWS = [
  { id: "d01", name: "TCL 65-inch 4K UHD HDR Fire TV (2026)", store: "Best Buy", cat: "TVs", sale: 229.99, was: 469.99, q: "TCL+65-inch+4K+UHD+HDR+Fire+TV", src: "bee-bb", sig: "strong", ev: "Best Buy's headline TV deal — $240 off the list price." },
  { id: "d02", name: "Apple MacBook Air 13-inch, M5, 16GB / 512GB", store: "Best Buy", cat: "Laptops", sale: 1049, was: 1299, q: "MacBook+Air+13-inch+M5+16GB+512GB", src: "bee-bb", sig: "strong", ev: "Best Buy's Black Friday release price — $250 off.", cmp: "macbook-air-m5-13" },
  { id: "d03", name: "Apple MacBook Air 13-inch, M5, 16GB / 512GB", store: "Amazon", cat: "Laptops", sale: 989, was: 1299, q: "MacBook+Air+13-inch+M5+16GB+512GB", src: "bee-9to5", sig: "strong", ev: "$310 off at Amazon, per 9to5Toys (23 Nov) — $60 cheaper than Best Buy.", cmp: "macbook-air-m5-13" },
  { id: "d04", name: "HP OmniBook 5 14-inch 2K OLED Touch, 8GB / 256GB", store: "Best Buy", cat: "Laptops", sale: 449.99, was: 799.99, q: "HP+OmniBook+5+14-inch+2K+OLED+Touch", src: "bee-bb", sig: "strong", ev: "$350 off — the deepest laptop cut in Best Buy's release." },
  { id: "d05", name: "Apple AirPods Pro 3", store: "Amazon", cat: "Audio", sale: 149, was: 249, q: "AirPods+Pro+3", src: "bee-9to5", sig: "new-low", ev: "Amazon's lowest price ever, per 9to5Toys (23 Nov).", cmp: "airpods-pro-3" },
  { id: "d06", name: "Apple AirPods Pro 3", store: "Walmart", cat: "Audio", sale: 179, was: 249, q: "AirPods+Pro+3", src: "neeshu-retail", sig: "strong", ev: "Same earbuds, $30 more than Amazon's $149.", cmp: "airpods-pro-3" },
  { id: "d07", name: "Bose QuietComfort Headphones", store: "Amazon", cat: "Audio", sale: 169, was: 359, q: "Bose+QuietComfort+headphones", src: "neeshu-retail", sig: "strong", ev: "53% off the flagship noise-cancelling headphones." },
  { id: "d08", name: "Sony WH-1000XM5 Noise-Cancelling Headphones", store: "Best Buy", cat: "Audio", sale: 169, was: 398, q: "Sony+WH-1000XM5", src: "bee-bb", sig: "strong", ev: "Best Buy release price — $229 off." },
  { id: "d09", name: "Sony WH-1000XM6 Noise-Cancelling Headphones", store: "Amazon", cat: "Audio", sale: 348, was: 459, q: "Sony+WH-1000XM6", src: "tro", sig: "strong", ev: "Sony's current flagship, $111 off list." },
  { id: "d10", name: "Apple AirPods 4", store: "Walmart", cat: "Audio", sale: 99, was: 129.99, q: "AirPods+4", src: "tro", sig: "routine", ev: "A modest 24% off — AirPods 4 often sell near $99." },
  { id: "d11", name: "Apple Watch Series 12, GPS, 42mm", store: "Amazon", cat: "Wearables", sale: 299, was: 399, q: "Apple+Watch+Series+12+GPS+42mm", src: "bee-9to5", sig: "strong", ev: "Price seen 23 Nov, per 9to5Toys — $100 off." },
  { id: "d12", name: "Google Pixel Watch 5, 41mm", store: "Amazon", cat: "Wearables", sale: 300, was: 400, q: "Google+Pixel+Watch+5+41mm", src: "g9to5", sig: "strong", ev: "25% off the 41mm model, per 9to5Google." },
  { id: "d13", name: "Apple iPad mini, A20 Pro OLED, 128GB", store: "Amazon", cat: "Tablets & e-readers", sale: 599, was: 699, q: "iPad+mini+A20+Pro+128GB", src: "bee-9to5", sig: "strong", ev: "$100 off the new A20 Pro mini." },
  { id: "d14", name: "Amazon Kindle Paperwhite", store: "Amazon", cat: "Tablets & e-readers", sale: 129, was: 199, q: "Kindle+Paperwhite", src: "tro", sig: "strong", ev: "35% off Amazon's best-selling e-reader." },
  { id: "d15", name: "Amazon Kindle Colorsoft", store: "Amazon", cat: "Tablets & e-readers", sale: 169, was: 289, q: "Kindle+Colorsoft", src: "tro", sig: "strong", ev: "42% off the colour e-reader." },
  { id: "d16", name: "Ring Battery Doorbell 2K", store: "Amazon", cat: "Smart home", sale: 40, was: 100, q: "Ring+Battery+Doorbell+2K", src: "top10", sig: "strong", ev: "60% off — the doorbell's Black Friday price." },
  { id: "d17", name: "Google Home Speaker", store: "Best Buy", cat: "Smart home", sale: 79.99, was: 100, q: "Google+Home+Speaker", src: "g9to5", sig: "new-low", ev: "Lowest price ever, per 9to5Google." },
  { id: "d18", name: "Amazon Echo Spot", store: "Amazon", cat: "Smart home", sale: 44, was: 109, q: "Echo+Spot", src: "tro", sig: "strong", ev: "60% off the smart alarm clock with Alexa." },
  { id: "d19", name: "Amazon Fire TV Stick 4K Plus", store: "Amazon", cat: "Smart home", sale: 29, was: 69, q: "Fire+TV+Stick+4K+Plus", src: "tro", sig: "strong", ev: "58% off the 4K streaming stick." },
  { id: "d20", name: "Nintendo Switch 2 + Mario Kart World Bundle", store: "Amazon", cat: "Gaming", sale: 499.99, was: 549.99, q: "Nintendo+Switch+2+Mario+Kart+World+bundle", src: "bee-nin", sig: "modest", ev: "The only console discount of 2026 — bundle only, no standalone Switch 2 cut. Includes 3 months of Switch Online." },
  { id: "d21", name: "LEGO Pokémon Iconic Trainer Moments Poké Ball", store: "Amazon", cat: "Gaming", sale: 225, was: 300, q: "LEGO+Pokemon+Poke+Ball", src: "bee-lego", sig: "strong", ev: "25% off the 2,386-piece set, price seen 20 Nov per 9to5Toys." },
  { id: "d22", name: "Dyson V9 Motorbar", store: "Amazon", cat: "Home", sale: 270, was: 600, q: "Dyson+V9+Motorbar", src: "cnn", sig: "strong", ev: "55% off, per CNN Underscored." },
  { id: "d23", name: "Shark PowerDetect Speed Cordless Vacuum (IA1121)", store: "Best Buy", cat: "Home", sale: 199.99, was: 499.99, q: "Shark+PowerDetect+Speed+cordless+vacuum", src: "bee-bb", sig: "strong", ev: "60% off Best Buy's featured cordless vacuum." },
  { id: "d24", name: "iRobot Roomba 105 Combo", store: "Amazon", cat: "Home", sale: 169, was: 319.99, q: "iRobot+Roomba+105+Combo", src: "top10", sig: "strong", ev: "47% off the vacuum-and-mop combo." },
  { id: "d25", name: "Ninja Kitchen System with BlendSense", store: "Amazon", cat: "Kitchen", sale: 179, was: 249, q: "Ninja+Kitchen+System+BlendSense", src: "neeshu-retail", sig: "strong", ev: "28% off the BlendSense kitchen system." },
  { id: "d26", name: "Keurig K-Express Single Serve Coffee Maker", store: "Amazon", cat: "Kitchen", sale: 59, was: 89, q: "Keurig+K-Express", src: "neeshu-retail", sig: "strong", ev: "34% off the single-serve brewer." },
  { id: "d27", name: "Ninja Air Fryer Pro 4-in-1", store: "Amazon", cat: "Kitchen", sale: 79, was: 129, q: "Ninja+Air+Fryer+Pro+4-in-1", src: "tomsg-6nov", sig: "new-low", ev: "Lowest price ever, per Tom's Guide (6 Nov)." },
  { id: "d28", name: "AMD Ryzen 7 9800X3D Processor", store: "Amazon", cat: "PC parts", sale: 400, was: 479, q: "AMD+Ryzen+7+9800X3D", src: "gg", sig: "new-low", ev: "Lowest in 90 days vs a $444 average, per GameGavel's price-history check. Coupon price." },
  { id: "d29", name: "AMD Ryzen 5 9600X Processor", store: "Amazon", cat: "PC parts", sale: 169, was: 187, q: "AMD+Ryzen+5+9600X", src: "gg", sig: "routine", ev: "Only $18 under its 90-day average — a small cut." },
  { id: "d30", name: "AMD Ryzen 9 9900X Processor", store: "Amazon", cat: "PC parts", sale: 331, was: 499, q: "AMD+Ryzen+9+9900X", src: "gg", sig: "strong", ev: "34% off the $499 list price." },
  { id: "d31", name: "Apple AirTag (2nd generation)", store: "Amazon", cat: "Accessories", sale: 23, was: 29, q: "Apple+AirTag", src: "cnet", sig: "routine", ev: "21% off — AirTags go on sale this often." },
  { id: "d32", name: "Logitech MX Master 3S Mouse", store: "Amazon", cat: "Accessories", sale: 80, was: 100, q: "Logitech+MX+Master+3S", src: "cnet", sig: "routine", ev: "20% off — a regular sale price for this mouse." },
  { id: "d33", name: "Anker Soundcore Select 4 Go Speaker", store: "Amazon", cat: "Accessories", sale: 23, was: 36, q: "Anker+Soundcore+Select+4+Go", src: "cnet", sig: "strong", ev: "36% off the portable speaker." },
  { id: "d34", name: "Baseus MagSafe Power Bank", store: "Amazon", cat: "Accessories", sale: 50, was: 70, q: "Baseus+MagSafe+power+bank", src: "cnet", sig: "routine", ev: "29% off for Prime members, per CNET." },
  { id: "d35", name: "Apple TV+", store: "Apple", cat: "Streaming", sale: 6.99, was: 14.99, unit: "/mo", q: "https://www.apple.com/apple-tv-plus/", src: "tomsg-stream", sig: "strong", ev: "53% off for 6 months, new and returning subscribers." },
  { id: "d36", name: "Paramount+ Premium", store: "Paramount+", cat: "Streaming", sale: 2.99, was: 13.99, unit: "/mo", q: "https://www.paramountplus.com/", src: "tomsg-stream", sig: "strong", ev: "79% off for 2 months — then back to $13.99/mo." },
  { id: "d37", name: "Peacock Premium", store: "Peacock", cat: "Streaming", sale: 8.99, was: 12.99, unit: "/mo", q: "https://www.peacocktv.com/", src: "tomsg-stream", sig: "routine", ev: "31% off the monthly plan." }
];

// Expand the compact rows into the full deal objects the page renders.
// The store search URL is built from the store + query; the three
// streaming rows already carry a full service URL in q, so they pass
// through unchanged.
function storeUrl(store, q) {
  if (q.indexOf("https://") === 0) return q;
  if (store === "Amazon") return "https://www.amazon.com/s?k=" + q;
  if (store === "Best Buy") return "https://www.bestbuy.com/site/searchpage.jsp?st=" + q;
  if (store === "Walmart") return "https://www.walmart.com/search?q=" + q;
  return q;
}

window.FROST_DEALS = ROWS.map(function (r) {
  var d = {
    id: r.id,
    name: r.name,
    store: r.store,
    category: r.cat,
    sale: r.sale,
    was: r.was,
    url: storeUrl(r.store, r.q),
    checked: CHECKED,
    source: SOURCES[r.src],
    signal: r.sig,
    evidence: r.ev
  };
  if (r.unit) d.unit = r.unit;
  if (r.cmp) d.compare = r.cmp;
  return d;
});
