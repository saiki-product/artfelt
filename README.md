# ArtFelt website

One page where customers design a place map and send the order on WhatsApp.

- Change the WhatsApp number and prices in `config.js`.
- Photos and sample designs are in `img/`.
- After changing a `.js` or `.css` file, raise its `?v=` number in `index.html` so visitors get the new one.
- No build step. GitHub Pages serves the files as they are.

Map tiles: OpenFreeMap © OpenMapTiles, data from OpenStreetMap (openstreetmap.org/copyright). City list: OpenStreetMap, ODbL.
Fonts: Montserrat, Akaya Kanadaka, Kalam, Kavivanar, Akaya Telivigala and Chilanka, SIL Open Font License. Phrases for each language are in `words.js`. Lettering in `img/words/` is artwork; add a phrase by adding an image there and its name to `ART` in `app.js`. Map library: MapLibre GL JS, see `vendor/maplibre-LICENSE.txt`.
