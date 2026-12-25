(() => {
"use strict";
const $ = id => document.getElementById(id), C = window.ARTFELT, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const shot = new URLSearchParams(location.search).has("shot"); if (shot) document.body.classList.add("shot");
const state = { lat: 12.9763, lng: 77.5929, km: 6, place: "Cubbon Park, Bengaluru" };
let map = null, cities = {};
const MAX_WORDS = 4, MAX_CHARS = 24; // one line on the print
function limit(v) { const s = v.replace(/\s+/g, " ").replace(/^ /, ""), w = s.split(" "); return Array.from(w.length > MAX_WORDS ? w.slice(0, MAX_WORDS).join(" ") : s).slice(0, MAX_CHARS).join(""); }

/* read a saved design from the link */
(() => { const q = new URLSearchParams(location.hash.slice(1)), p = (q.get("p") || "").split(",").map(Number);
  if (p.length === 3 && p.every(Number.isFinite) && Math.abs(p[0]) <= 80 && Math.abs(p[1]) <= 180) { state.lat = p[0]; state.lng = p[1]; state.km = Math.min(60, Math.max(.6, p[2])); state.place = (q.get("n") || "").slice(0, 60); }
  if (q.has("t")) $("words").value = limit(q.get("t"));
  if (/^\d{4}-\d\d-\d\d$/.test(q.get("d") || "")) $("date").value = q.get("d");
  const s = q.get("s"); if (["a4", "a3", "digital"].includes(s)) document.querySelector(`[name=size][value=${s}]`).checked = true; })();

const MONTHS = "January February March April May June July August September October November December".split(" ");
const dateText = () => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec($("date").value); return m ? `${MONTHS[m[2] - 1]} ${+m[3]}, ${m[1]}` : ""; };
const coordText = () => `${Math.abs(state.lat).toFixed(4)}° ${state.lat < 0 ? "S" : "N"} / ${Math.abs(state.lng).toFixed(4)}° ${state.lng < 0 ? "W" : "E"}`;
const size = () => document.querySelector("[name=size]:checked");
const link = () => location.origin + location.pathname + "#" + new URLSearchParams({ p: [state.lat.toFixed(5), state.lng.toFixed(5), state.km.toFixed(2)].join(","), t: $("words").value.trim(), d: $("date").value, s: size().value, n: state.place });

const ART = ["where we met", "you said yes", "happy place", "our first home", "weekend run", "home", "where it all began", "just married"]; // drawn in ArtFelt's own lettering
function draw() {
  const say = $("words").value.trim(), art = ART.find(a => a + "." === say.toLowerCase());
  $("pi").setAttribute("href", `img/words/${(art || "your words here").replace(/ /g, "-")}.png`);
  $("whint").hidden = !!art || !say; $("whint").textContent = `We'll letter “${say}” ${/[^\u0000-\u024f\u2010-\u2026]/.test(say) ? "for you" : "in this handwriting"} and send it to you to approve.`;
  $("count").textContent = `${MAX_WORDS} words max, ${Math.max(0, MAX_CHARS - Array.from($("words").value).length)} letters left`;
  const d = dateText(); $("pd").textContent = d.toUpperCase(); $("pc").textContent = coordText(); $("pc").setAttribute("y", d ? 986 : 940);
  const msg = ["Hi ArtFelt! I'd like to order a place map.", "", `Place: ${state.place || "see map link"}`, `Coordinates: ${coordText()}`, `Words: ${$("words").value.trim() || "(not decided yet)"}`, `Date on print: ${d || "none"}`, `Size: ${size().dataset.name}`, "", `My design: ${link()}`, "", "Please tell me the total price and delivery date."].join("\n");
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
  Object.assign(state, { lat, lng, km, place }); draw();
  if (innerWidth <= 900) document.querySelector(".stage").scrollIntoView({ block: "center" });
  if (map) map[still ? "jumpTo" : "flyTo"]({ center: [lng, lat], zoom: zoomFor(km, lat), ...(still ? {} : { duration: 2200 }) });
}
try {
  map = new maplibregl.Map({ container: "map", style: style(), center: [state.lng, state.lat], zoom: zoomFor(state.km, state.lat) - (still || shot ? 0 : 1.6), attributionControl: false, scrollZoom: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxZoom: 17, minZoom: 6, canvasContextAttributes: { preserveDrawingBuffer: shot } });
  map.dragPan.disable(); map.dragPan.enable({ maxSpeed: 0 });
  map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
  map.getCanvas().setAttribute("aria-label", "Map in your print. Drag or use the arrow keys to move it.");
  map.once("load", () => { names($("names").checked); if (!still && !shot) map.easeTo({ zoom: zoomFor(state.km, state.lat), duration: 1800 }); });
  map.on("moveend", e => { const c = map.getCenter(); if (e.originalEvent) state.place = near(c.lat, c.lng); state.lat = c.lat; state.lng = c.lng; state.km = span(map.getZoom()); draw(); });
  let w = $("map").clientWidth; new ResizeObserver(() => { const n = $("map").clientWidth; if (n && Math.abs(n - w) > 2) { w = n; map.resize(); const km = state.km; map.jumpTo({ center: [state.lng, state.lat], zoom: zoomFor(km, state.lat) }); map.setStyle(style()); map.once("styledata", () => names($("names").checked)); } }).observe($("map"));
} catch (e) { map = null; $("map").style.background = "center/171% url(img/where-we-met.jpg)"; $("hint").textContent = "The live map can't run in this browser. Type your place and we'll design it with you on WhatsApp."; }

function near(lat, lng) { let b = "", d = 60; for (const n in cities) { const [a, o] = cities[n], k = Math.hypot((a - lat) * 111, (o - lng) * 111 * Math.cos(lat * Math.PI / 180)); if (k < d) { d = k; b = n; } } return b ? "near " + b : ""; }
fetch("cities.json").then(r => r.json()).then(j => { cities = j; for (const n in j) $("cities").append(new Option(n)); }).catch(() => {});
const ALIAS = { bangalore: "Bengaluru", bombay: "Mumbai", mysore: "Mysuru", mangalore: "Mangaluru", madras: "Chennai", calcutta: "Kolkata", cochin: "Kochi", poona: "Pune", trivandrum: "Thiruvananthapuram", gurgaon: "Gurugram", delhi: "New Delhi" };

function find() {
  const v = $("place").value.trim(), say = t => $("hint").textContent = t; if (!v) return say("Type a city, or paste a Google Maps link or coordinates.");
  const m = /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/.exec(v) || /[?&](?:q|ll|query)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/.exec(decodeURIComponentSafe(v)) || /^(-?\d{1,2}(?:\.\d+)?)\s*°?\s*N?\s*[, /]\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*E?$/i.exec(v);
  if (m && Math.abs(m[1]) <= 80 && Math.abs(m[2]) <= 180) { go(+m[1], +m[2], 3, near(+m[1], +m[2])); return say("There it is. Drag the map to fine-tune."); }
  if (/goo\.gl/.test(v)) { return say("Short links can't open here. In Google Maps, press and hold your spot, then copy the coordinates into this box."); }
  const low = v.split(",").pop().trim().toLowerCase(), first = v.split(",")[0].trim().toLowerCase(), keys = Object.keys(cities);
  const hit = keys.find(n => n.toLowerCase() === (ALIAS[first] || first).toLowerCase()) || keys.find(n => n.toLowerCase() === (ALIAS[low] || low).toLowerCase()) || keys.find(n => first.length > 2 && n.toLowerCase().startsWith(first));
  if (!hit) { state.place = v; draw(); return say("We don't have that one in the list. Drag the map there, or just order: we've added the name to your message."); }
  go(...cities[hit], 8, hit === v ? hit : v); $("names").checked = true; names(true); say("Now drag the map to your exact spot. The dot marks the centre.");
}
function decodeURIComponentSafe(s) { try { return decodeURIComponent(s); } catch { return s; } }

$("find").onclick = find; $("place").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); find(); } };
$("form").onsubmit = e => e.preventDefault(); $("form").addEventListener("input", e => { if (e.target.id === "words" && !e.isComposing) { const v = limit(e.target.value); if (v !== e.target.value) e.target.value = v; } draw(); });
$("words").addEventListener("compositionend", e => { e.target.value = limit(e.target.value); draw(); });
$("in").onclick = () => map && map.zoomIn(); $("out").onclick = () => map && map.zoomOut(); $("names").onchange = e => names(e.target.checked);
document.querySelectorAll("[data-words]").forEach(b => b.onclick = () => { $("words").value = b.textContent; draw(); });
document.querySelectorAll("[data-idea]").forEach(b => b.onclick = () => { const [la, ln, km, n, t] = b.dataset.idea.split("|"); $("words").value = t; $("place").value = n; $("names").checked = false; names(false); $("make").scrollIntoView(); go(+la, +ln, +km, n); });
document.querySelectorAll("[data-price]").forEach(s => s.textContent = C.prices[s.dataset.price] || "price on WhatsApp");
if (window.IntersectionObserver) new IntersectionObserver(x => $("bar").classList.toggle("off", x[0].isIntersecting)).observe($("send"));
draw();
addEventListener("hashchange", () => location.reload());
window.__artfelt = { map: () => map, state };
})();
