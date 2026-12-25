(() => {
"use strict";
const $ = id => document.getElementById(id), C = window.ARTFELT, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const shot = new URLSearchParams(location.search).has("shot"); if (shot) document.body.classList.add("shot");
const state = { lat: 12.9763, lng: 77.5929, km: 6, place: "Cubbon Park, Bengaluru" };
let map = null, cities = {};
const MAX_WORDS = 4, MAX_CHARS = 24; // one line on the print
const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter() : null, letters = v => seg ? [...seg.segment(v)].map(x => x.segment) : Array.from(v); // counts ಮೊ as one letter
function limit(v) { const s = v.replace(/\s+/g, " ").replace(/^ /, ""), w = s.split(" "); return letters(w.length > MAX_WORDS ? w.slice(0, MAX_WORDS).join(" ") : s).slice(0, MAX_CHARS).join(""); }
const lang = () => $("lang").value, inScript = (v, l) => new RegExp(`\\p{Script=${WORDS[l].script}}`, "u").test(v);
function chips() { $("chips").replaceChildren(...WORDS[lang()].say.filter(Boolean).map(t => { const b = document.createElement("button"); b.type = "button"; b.lang = lang(); b.textContent = t; b.onclick = () => { $("words").value = t; draw(); }; return b; })); }
function detect() { const l = Object.keys(WORDS).find(k => WORDS[k].script && inScript($("words").value, k)); if (l && l !== lang()) { $("lang").value = l; chips(); } }

/* read a saved design from the link */
(() => { const q = new URLSearchParams(location.hash.slice(1)), p = (q.get("p") || "").split(",").map(Number);
  if (p.length === 3 && p.every(Number.isFinite) && Math.abs(p[0]) <= 80 && Math.abs(p[1]) <= 180) { state.lat = p[0]; state.lng = p[1]; state.km = Math.min(60, Math.max(.6, p[2])); state.place = (q.get("n") || "").slice(0, 60); }
  if (q.has("t")) $("words").value = limit(q.get("t"));
  if (WORDS[q.get("l")]) $("lang").value = q.get("l");
  if (/^\d{4}-\d\d-\d\d$/.test(q.get("d") || "")) $("date").value = q.get("d");
  const s = q.get("s"); if (["a4", "a3", "digital"].includes(s)) document.querySelector(`[name=size][value=${s}]`).checked = true; })();

const MONTHS = "January February March April May June July August September October November December".split(" ");
const dateText = () => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec($("date").value); return m ? `${MONTHS[m[2] - 1]} ${+m[3]}, ${m[1]}` : ""; };
const coordText = () => `${Math.abs(state.lat).toFixed(4)}° ${state.lat < 0 ? "S" : "N"} / ${Math.abs(state.lng).toFixed(4)}° ${state.lng < 0 ? "W" : "E"}`;
const printName = () => { // the short name printed above the coordinates
  const p = state.place.replace(/^near /, ""); if (["", "Pinned place", "My location", "see Google Maps link"].includes(p)) return "";
  const parts = p.split(",").map(x => x.trim()).filter(Boolean); return letters(parts.length > 2 ? parts[0] : parts.join(", ")).slice(0, 48).join("").trim();
};
const size = () => document.querySelector("[name=size]:checked");
const link = () => location.origin + location.pathname + "#" + new URLSearchParams({ p: [state.lat.toFixed(5), state.lng.toFixed(5), state.km.toFixed(2)].join(","), t: $("words").value.trim(), d: $("date").value, s: size().value, l: lang(), n: state.place });

const ART = ["where we met", "you said yes", "happy place", "our first home", "weekend run", "home", "where it all began", "just married"]; // drawn in ArtFelt's own lettering
function draw() {
  const say = $("words").value.trim(), l = lang(), t = $("pt"), art = ART.find(a => a + "." === say.toLowerCase());
  if (l === "en") {
    $("pi").style.display = ""; t.textContent = "";
    $("pi").setAttribute("href", `img/words/${(art || "your words here").replace(/ /g, "-")}.png`);
    $("whint").hidden = !!art || !say; $("whint").textContent = `We'll letter “${say}” in this handwriting and send it to you to approve.`;
  } else {
    const live = inScript(say, l);
    $("pi").style.display = "none"; t.textContent = live ? say : WORDS[l].hint; t.setAttribute("lang", l); t.style.fontFamily = `L-${l},Montserrat,sans-serif`; t.setAttribute("font-size", 66);
    const w = t.getComputedTextLength(); if (w > 560) t.setAttribute("font-size", (66 * 560 / w).toFixed(1));
    $("whint").hidden = live; $("whint").textContent = say ? `We'll write “${say}” in ${WORDS[l].name} and send it to you to approve.` : `Type in ${WORDS[l].name}. No keyboard for it? Type it in English letters and we'll write it for you.`;
  }
  $("count").textContent = `${MAX_WORDS} words max, ${Math.max(0, MAX_CHARS - letters($("words").value).length)} letters left`;
  const d = dateText(); $("pd").textContent = d.toUpperCase(); $("pd").setAttribute("y", 850); $("pc").textContent = state.loose ? "" : coordText(); $("pc").setAttribute("y", d ? 960 : 940);
  const n = $("pn"), name = printName(); n.textContent = name; n.setAttribute("y", d ? 918 : 898); n.setAttribute("font-size", 28); const nw = name && n.getComputedTextLength(); if (nw > 600) n.setAttribute("font-size", (28 * 600 / nw).toFixed(1));
  const msg = ["Hi ArtFelt! I'd like to order a place map.", "", `Place: ${state.place || "see map link"}`, ...(state.mapsLink ? [`Google Maps: ${state.mapsLink}`] : []), state.loose ? "Coordinates: not set yet, please find the spot for me" : `Coordinates: ${coordText()}`, `Name on print: ${printName() || "none"}`, `Words: ${$("words").value.trim() || "(not decided yet)"}`, `Language: ${WORDS[l].name}`, `Date on print: ${d || "none"}`, `Size: ${size().dataset.name}${C.prices[size().value] ? ` (${C.prices[size().value]})` : ""}`, "", `My design: ${link()}`, "", "Please tell me the total price and delivery date."].join("\n");
  document.querySelectorAll("[data-order]").forEach(a => a.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`);
}

/* map */
const span = z => $("map").clientWidth * 78271.517 * Math.cos(state.lat * Math.PI / 180) / 2 ** z / 1000;
const zoomFor = (km, lat) => Math.log2($("map").clientWidth * 78271.517 * Math.cos(lat * Math.PI / 180) / (km * 1000));
function style() {
  const k = Math.max(.5, $("map").clientWidth / 300), src = { source: "o" }, round = { "line-cap": "round", "line-join": "round" };
  const road = (id, cls, color, a, b) => ({ id, type: "line", ...src, "source-layer": "transportation", filter: ["match", ["get", "class"], cls, true, false], layout: round, paint: { "line-color": color, "line-width": ["interpolate", ["exponential", 1.4], ["zoom"], 9, a * k, 16, b * k] } });
  return { version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf", sources: { o: { type: "vector", url: "https://tiles.openfreemap.org/planet" } }, layers: [
    { id: "bg", type: "background", paint: { "background-color": "#4f5f59" } },
    { id: "park", type: "fill", ...src, "source-layer": "park", paint: { "fill-color": "#3f4f49" } },
    { id: "green", type: "fill", ...src, "source-layer": "landcover", filter: ["match", ["get", "class"], ["wood", "grass"], true, false], paint: { "fill-color": "#3f4f49", "fill-opacity": .6 } },
    { id: "ww", type: "line", ...src, "source-layer": "waterway", paint: { "line-color": "#25292b", "line-width": .9 * k } },
    { id: "water", type: "fill", ...src, "source-layer": "water", paint: { "fill-color": "#25292b" } },
    { id: "rail", type: "line", ...src, "source-layer": "transportation", filter: ["==", ["get", "class"], "rail"], paint: { "line-color": "#25292b", "line-width": .7 * k } },
    road("r1", ["minor", "service"], "#7e8e87", .2, 1.6), road("r2", ["tertiary"], "#93a29b", .4, 2.2), road("r3", ["secondary"], "#b4bfba", .5, 2.8), road("r4", ["primary", "trunk", "motorway"], "#b4bfba", .8, 3.6),
    { id: "n1", type: "symbol", ...src, "source-layer": "transportation_name", minzoom: 13, layout: { "symbol-placement": "line", "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]], "text-font": ["Noto Sans Regular"], "text-size": 11, visibility: "none" }, paint: { "text-color": "#fff", "text-halo-color": "#22352f", "text-halo-width": 1.4 } },
    { id: "n2", type: "symbol", ...src, "source-layer": "place", layout: { "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]], "text-font": ["Noto Sans Regular"], "text-size": 13, visibility: "none" }, paint: { "text-color": "#fff", "text-halo-color": "#22352f", "text-halo-width": 1.6 } }] };
}
function names(on) { $("pin").style.display = on ? "" : "none"; if (map && map.getLayer("n1")) ["n1", "n2"].forEach(l => map.setLayoutProperty(l, "visibility", on ? "visible" : "none")); }
function go(lat, lng, km, place) {
  Object.assign(state, { lat, lng, km, place, mapsLink: "", loose: false }); draw();
  if (innerWidth <= 900) document.querySelector(".stage").scrollIntoView({ block: "center" });
  if (map) map[still ? "jumpTo" : "flyTo"]({ center: [lng, lat], zoom: zoomFor(km, lat), ...(still ? {} : { duration: 2200 }) }, { auto: true });
}
try {
  map = new maplibregl.Map({ container: "map", style: style(), center: [state.lng, state.lat], zoom: zoomFor(state.km, state.lat) - (still || shot ? 0 : 1.6), attributionControl: false, scrollZoom: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxZoom: 17, minZoom: 6, canvasContextAttributes: { preserveDrawingBuffer: shot } });
  map.dragPan.disable(); map.dragPan.enable({ maxSpeed: 0 });
  map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
  map.getCanvas().setAttribute("aria-label", "Map in your print. Drag or use the arrow keys to move it.");
  map.once("load", () => { names($("names").checked); if (!still && !shot) map.easeTo({ zoom: zoomFor(state.km, state.lat), duration: 1800 }, { auto: true }); });
  map.on("moveend", e => { if (e.auto) return; const c = map.getCenter(); if (e.originalEvent && state.loose) state.loose = false; else if (e.originalEvent && Math.hypot((c.lat - state.lat) * 111, (c.lng - state.lng) * 108) > state.km / 2) state.place = near(c.lat, c.lng); state.lat = c.lat; state.lng = c.lng; state.km = span(map.getZoom()); draw(); });
  let w = $("map").clientWidth; new ResizeObserver(() => { const n = $("map").clientWidth; if (n && Math.abs(n - w) > 2) { w = n; map.resize(); const km = state.km; map.jumpTo({ center: [state.lng, state.lat], zoom: zoomFor(km, state.lat) }); map.setStyle(style()); map.once("styledata", () => names($("names").checked)); } }).observe($("map"));
} catch (e) { map = null; $("map").style.background = "center/171% url(img/where-we-met.jpg)"; $("hint").textContent = "The live map can't run in this browser. Type your place and we'll design it with you on WhatsApp."; }

function near(lat, lng) { let b = "", d = 60; for (const n in cities) { const [a, o] = cities[n], k = Math.hypot((a - lat) * 111, (o - lng) * 111 * Math.cos(lat * Math.PI / 180)); if (k < d) { d = k; b = n; } } return b ? "near " + b : ""; }
fetch("cities.json").then(r => r.json()).then(j => { cities = j; }).catch(() => {});
const ALIAS = { bangalore: "Bengaluru", bombay: "Mumbai", mysore: "Mysuru", mangalore: "Mangaluru", madras: "Chennai", calcutta: "Kolkata", cochin: "Kochi", poona: "Pune", trivandrum: "Thiruvananthapuram", gurgaon: "Gurugram", delhi: "New Delhi", goa: "Panaji", panjim: "Panaji", pondicherry: "Puducherry", simla: "Shimla", baroda: "Vadodara", vizag: "Visakhapatnam", allahabad: "Prayagraj", benares: "Varanasi", banaras: "Varanasi", calicut: "Kozhikode" };

function off(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = r; } return p[b.length]; }
const say = t => { $("hint").textContent = t; };
const memo = new Map(); let turn = 0;
function results(list) { $("found").replaceChildren(...list.map(x => { const b = document.createElement("button"), s = document.createElement("span"); b.type = "button"; b.textContent = x.name; s.textContent = x.area || ""; b.append(s); b.onclick = x.pick; return b; })); $("found").hidden = !list.length; }
function choose(lat, lng, km, label, msg) { turn++; state.mapsLink = ""; $("place").value = label; results([]); go(lat, lng, km, label); say(msg || "Found it. Drag the map if you'd like to shift it."); }
function cityFor(text) {
  const t = text.trim().toLowerCase(), keys = Object.keys(cities), exact = keys.find(n => n.toLowerCase() === (ALIAS[t] || t).toLowerCase()); if (exact) return exact;
  if (t.length < 5 || /[\s,]/.test(t)) return "";
  const best = [...keys.map(n => [n.toLowerCase(), n]), ...Object.entries(ALIAS)].map(([k, n]) => [off(t, k), n]).sort((a, b) => a[0] - b[0])[0];
  return best && best[0] <= (t.length > 7 ? 2 : 1) && cities[best[1]] ? best[1] : "";
}
function point(v) { // coordinates, or a full Google Maps link
  const d = decodeURIComponentSafe(v), m = /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/.exec(d) || /[?&](?:q|ll|query|destination)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/.exec(d) || /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/.exec(d) || /^\s*\(?(-?\d{1,2}\.\d+)\s*°?\s*N?\s*[, /]\s*(-?\d{1,3}\.\d+)\s*°?\s*E?\)?\s*$/i.exec(d);
  return m && Math.abs(m[1]) <= 80 && Math.abs(m[2]) <= 180 ? [+m[1], +m[2]] : null;
}
async function ask(text) { // Photon: free place search on OpenStreetMap data, for light use. Only called when someone searches.
  const key = text.toLowerCase(); if (memo.has(key)) return memo.get(key);
  const url = extra => C.search + "?" + new URLSearchParams({ q: text, limit: 6, lang: "en", lat: state.lat.toFixed(2), lon: state.lng.toFixed(2), ...extra });
  const get = async u => { const c = new AbortController(), k = setTimeout(() => c.abort(), 8000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return (await r.json()).features || []; } finally { clearTimeout(k); } };
  let f = await get(url({ bbox: "68,6,97.5,36" })); if (!f.length) f = await get(url({}));
  const seen = new Set(), out = [];
  for (const { properties: p, geometry: g } of f) {
    const name = p.name || [p.housenumber, p.street].filter(Boolean).join(" ") || p.city; if (!name) continue;
    const area = [...new Set([p.name && (p.street || "").length <= 40 && p.street, p.locality || p.district, p.city || p.county, p.state, p.countrycode === "IN" ? "" : p.country].filter(x => x && x !== name))].slice(0, 3).join(", ");
    if (seen.has(name + area)) continue; seen.add(name + area);
    out.push({ name, area, lat: g.coordinates[1], lng: g.coordinates[0], km: ["city", "town"].includes(p.type) || ["city", "town"].includes(p.osm_value) ? 8 : ["district", "locality"].includes(p.type) ? 4 : 2.5 });
  }
  const at = x => { const i = key.indexOf(x.name.toLowerCase()); return i < 0 ? 999 : i; };
  if (key.includes(",")) out.sort((a, b) => at(a) - at(b));
  memo.set(key, out); return out;
}
async function find() {
  const raw = $("place").value.trim(); if (!raw) return say("Type a place or address, or paste a Google Maps link.");
  const at = point(raw), short = /https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|share\.google)\/[\w\-/?=&.]+/i.exec(raw), named = /\/maps\/(?:place|search)\/([^/@?]+)/.exec(raw);
  const title = named ? decodeURIComponentSafe(named[1].replace(/\+/g, " ")).slice(0, 60) : "";
  if (at) return choose(at[0], at[1], 2.5, /[a-z]{3}/i.test(title) ? title : near(at[0], at[1]) || "Pinned place", "That's your exact spot. Zoom out to show more of the area.");
  let text = (title || raw).replace(/https?:\/\/\S+/g, " ").replace(/\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/gi, " ").replace(/\s*\n\s*/g, ", ").replace(/\s+/g, " ").replace(/^[\s,]+|[\s,]+$/g, "");
  if (!text && short) { state.mapsLink = short[0]; state.loose = true; state.place = "see Google Maps link"; results([]); draw(); return say("Got your link. It will go with your order and we'll set the exact spot. To see it here now, type the place name."); }
  if (!text) return say("We couldn't read that link. Type the place name or address instead.");
  const city = cityFor(text); if (city) return choose(...cities[city], 8, city, "Now add a street or place name for an exact spot, or drag the map.");
  const mine = ++turn; results([]); say("Looking…"); $("find").disabled = true;
  try {
    let list = [], rest = text.split(",").map(x => x.trim()).filter(Boolean), tries = 0;
    while (rest.length && !list.length && tries++ < 4) { list = await ask(rest.join(", ")); if (!list.length) rest.shift(); }
    if (mine !== turn) return;
    if (!list.length) { state.loose = true; state.place = text.slice(0, 80); state.mapsLink = short ? short[0] : ""; draw(); return say("We couldn't find that one. Try a nearby landmark or area. Or just order: what you typed goes with your message."); }
    const link = short ? short[0] : "", keep = x => { choose(x.lat, x.lng, x.km, x.area ? `${x.name}, ${x.area}` : x.name); state.mapsLink = link; draw(); };
    if (list.length === 1 && tries === 1) return keep(list[0]);
    results(list.map(x => ({ ...x, pick: () => keep(x) }))); say(tries > 1 ? "No exact match. These are the closest:" : "Which one?");
  } catch { if (mine === turn) { state.loose = true; state.place = text.slice(0, 80); state.mapsLink = short ? short[0] : ""; draw(); say("Search isn't answering right now. Type your city and drag the map, or just order: what you typed goes with your message."); } }
  finally { $("find").disabled = false; }
}
function suggest() { // built-in city names, no request made
  const t = $("place").value.trim(), low = t.toLowerCase(); turn++; $("find").disabled = false; if (low.length < 3 || /https?:|\n/.test(t)) return results([]);
  const hits = Object.keys(cities).filter(n => n.toLowerCase().startsWith(low)); if (ALIAS[low] && !hits.includes(ALIAS[low])) hits.unshift(ALIAS[low]);
  results([{ name: `Search for “${t.slice(0, 40)}”`, area: "Places, streets and addresses", pick: find }, ...hits.filter(n => cities[n]).slice(0, 3).map(n => ({ name: n, area: "City", pick: () => choose(...cities[n], 8, n, "Now add a street or place name for an exact spot, or drag the map.") }))]);
}
function here() {
  if (!navigator.geolocation) return say("This browser can't share your location."); say("Finding you…");
  navigator.geolocation.getCurrentPosition(p => choose(p.coords.latitude, p.coords.longitude, 2.5, near(p.coords.latitude, p.coords.longitude) || "My location", "That's where you are now. Drag the map if you'd like to shift it."), () => say("We couldn't get your location. Check that location is allowed for this site, or type the place."), { enableHighAccuracy: true, timeout: 12000 });
}
function decodeURIComponentSafe(s) { try { return decodeURIComponent(s); } catch { return s; } }

$("find").onclick = find; $("here").onclick = here; $("place").oninput = suggest;
$("place").onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); find(); } else if (e.key === "Escape") results([]); };
$("place").onpaste = e => { const t = (e.clipboardData || window.clipboardData).getData("text").trim(); if (t.length > 8) { e.preventDefault(); $("place").value = t.replace(/\s*\n\s*/g, ", ").slice(0, 600); find(); } };
$("form").onsubmit = e => e.preventDefault(); $("form").addEventListener("input", e => { if (e.target.id === "words" && !e.isComposing) { const v = limit(e.target.value); if (v !== e.target.value) e.target.value = v; detect(); } draw(); });
$("words").addEventListener("compositionend", e => { e.target.value = limit(e.target.value); detect(); draw(); });
$("in").onclick = () => map && map.zoomIn(); $("out").onclick = () => map && map.zoomOut(); $("names").onchange = e => names(e.target.checked);
$("lang").onchange = () => { const v = $("words").value.trim(), i = Object.values(WORDS).map(w => w.say.indexOf(v)).find(n => n >= 0); chips(); const same = i >= 0 && WORDS[lang()].say[i]; if (i >= 0) $("words").value = same || WORDS[lang()].say[0]; else if (v && [...Object.keys(WORDS)].some(k => k !== lang() && WORDS[k].script && inScript(v, k))) $("words").value = ""; draw(); if (lang() !== "en") document.fonts.load(`66px L-${lang()}`, WORDS[lang()].hint).then(draw); };
document.querySelectorAll("[data-idea]").forEach(b => b.onclick = () => { const [la, ln, km, n, t] = b.dataset.idea.split("|"); $("words").value = t; $("lang").value = "en"; chips(); $("place").value = n; $("names").checked = false; names(false); $("make").scrollIntoView(); go(+la, +ln, +km, n); });
document.querySelectorAll("[data-price]").forEach(s => s.textContent = C.prices[s.dataset.price] || "price on WhatsApp");
if (window.IntersectionObserver) new IntersectionObserver(x => $("bar").classList.toggle("off", x[0].isIntersecting)).observe($("send"));
chips(); draw(); if (document.fonts) document.fonts.addEventListener("loadingdone", draw);
/* swipe the words on the print */
(() => {
  const zone = $("swipe"), g = $("say"); let id = null, x0 = 0, t0 = 0, dx = 0, busy = false, own = null;
  const put = (x, o, ms) => { g.style.transition = ms ? `transform ${ms}ms ease-out,opacity ${ms}ms ease-out` : "none"; g.style.transform = x ? `translateX(${x}px)` : ""; g.style.opacity = o; };
  function step(dir) {
    const cur = $("words").value.trim(), says = WORDS[lang()].say.filter(Boolean);
    if (cur && !says.includes(cur)) own = { l: lang(), t: cur }; // keep what they typed in the rotation
    const list = own && own.l === lang() ? [...says, own.t] : says, i = list.indexOf(cur), next = list[i < 0 ? 0 : (i + dir + list.length) % list.length];
    if (still) { $("words").value = next; put(0, 1, 0); return draw(); }
    busy = true; put(-dir * 420, 0, 150);
    setTimeout(() => { $("words").value = next; draw(); put(dir * 300, 0, 0); g.getBoundingClientRect(); put(0, 1, 220); busy = false; }, 160);
  }
  zone.onpointerdown = e => { g.classList.remove("nudge"); if (busy || id !== null || e.button) return; id = e.pointerId; x0 = e.clientX; t0 = e.timeStamp; dx = 0; zone.setPointerCapture(id); };
  zone.onpointermove = e => { if (e.pointerId !== id) return; dx = e.clientX - x0; const w = zone.clientWidth; put(dx * 777.78 / w, Math.max(.25, 1 - Math.abs(dx) / w), 0); };
  zone.onpointerup = e => { if (e.pointerId !== id) return; id = null; const fast = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > .4; Math.abs(dx) > 45 || (fast && Math.abs(dx) > 18) ? step(dx < 0 ? 1 : -1) : put(0, 1, 160); };
  zone.onpointercancel = e => { if (e.pointerId === id) { id = null; put(0, 1, 160); } };
  if (!still && !shot && innerWidth <= 900) g.classList.add("nudge");
  addEventListener("load", () => ART.forEach(a => { new Image().src = `img/words/${a.replace(/ /g, "-")}.png`; }));
})();
addEventListener("hashchange", () => location.reload());
window.__artfelt = { map: () => map, state };
})();
