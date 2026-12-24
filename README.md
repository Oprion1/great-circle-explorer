# Atlobe

A globe you can read. Pick a city, a river, a range or a country and see what happened there, or pick a topic and watch where
its stories fall. 1,246,332 Wikipedia articles sit on the map, and 110 longer stories run through 1,158 events, place by place.

Open it: https://oprion1.github.io/great-circle-explorer/

## Languages

It opens in your browser's language if we have it, and in English if not. Atlobe's menus and buttons are in English, Arabic, French, German, Hindi, Indonesian, Italian, Japanese, Portuguese, Russian, Simplified Chinese, Spanish and Traditional Chinese.
Our longer stories are written in English.
The language button also offers others, 76 in all, for the names on the map and for Wikipedia's articles in that language, with the menus still in English.

When Wikipedia has an article in your language, that is the one you read. When it does not, the article can be translated inside your browser, where the
browser can do that (Chrome and Edge can), and is shown in the original otherwise. A machine translation is always marked as one.

## Run it yourself

It is plain files, with nothing to build or install. Serve this folder with any web server, for example `python3 -m http.server`,
and open the address it prints. It needs the internet: articles, map squares, fonts and libraries are fetched as you go.

## What it knows about you

There is no account, no tracking code and no server of ours. The list of what you have read stays in your own browser, with your
settings, and is never sent anywhere. Clearing this site's data in your browser removes it. Translating is done by your browser, not by a service of ours.

What you open does have to be fetched. Wikipedia and Wikimedia are asked for the article and its pictures, Wikidata for a place's
article, OpenFreeMap and Amazon S3 for the map in view, Google Fonts and cdnjs for the type and the libraries, and GitHub serves the
page itself. Each sees that request, as any website you visit does.

## Where it all comes from

- Articles, and the shortened text in the longer stories: [Wikipedia](https://en.wikipedia.org/), by its authors, under
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Every event links to its article. Text taken from Wikipedia is shared here
  under the same licence. The places on the map come from English Wikipedia's own data (enwiki-20261201).
- Pictures in articles come from Wikimedia as you read, and each keeps its own licence.
- Facts: [Wikidata](https://www.wikidata.org/) ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). Cities: [GeoNames](https://www.geonames.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- The drawn map: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL), in [OpenMapTiles](https://www.openmaptiles.org/) form, served by
  [OpenFreeMap](https://openfreemap.org/). Its hills and sea floor: [Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), whose sources are listed there.
- Coastlines, borders, rivers and ranges: [Natural Earth](https://www.naturalearthdata.com/) (public domain). US states: [us-atlas](https://github.com/topojson/us-atlas) (ISC).
- Satellite pictures: NASA Earth Observatory, Blue Marble Next Generation and Black Marble 2016. NASA does not endorse this project.
- Type: Space Grotesk, Inter and IBM Plex Mono (SIL Open Font License).
- Libraries: [three.js](https://threejs.org/) (MIT), [D3](https://d3js.org/) and [TopoJSON](https://github.com/topojson/topojson) (ISC).
