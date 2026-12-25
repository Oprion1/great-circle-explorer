# Levels: what the job makes, and how a page reads it

Every place's page gets levels: India › Economy of India › Trade in India. The levels are English Wikipedia's own categories ("shelves" here). The job writes one folder, `wiki-levels/`. Text from Wikipedia, CC BY-SA 4.0.

## Loading

`wiki-levels/` is packed exactly like `wiki-packs/` (index.json plus .bin packs, same bytes), so `riff/story-pack.js` can read it with a second base address. A record is asked for only when it is needed.

    box(id)  = id[0] + (sum of the character codes of id) % 8        c-india -> "c0"
    place    : folder "levels", key  box(id) + "/" + id               the first thing a page loads
    part     : folder "levels", key  box(id) + "/" + id + "~" + part  one shelf's content, with a few others
    towns    : folder "levels", key  "towns/" + lat + "_" + lon       lat, lon: the square's floor, as in wiki-cells
    names    : folder "names",  key  the same as the place's or the part's

`null` from any of them means: no such record.

## A place: which id

- Country, state, region, river, lake, sea: the id the page has now (`c-india`, `s-lagos`, `m-coral-sea`).
- **Town or city:** no id today. Load `towns/<lat>_<lon>` for the square of the label (and its neighbours if the label is near an edge) and take the nearest row with that name:
  `[[name, lat, lon, id, km], ...]`, for example `["Lagos", 6.4561, 3.3936, "t85232", 20]`. `name` is the article's title without ", Texas" or " (city)". The row's `id` is then used like any other.
  The list comes from our own pins: articles pinned as a city whose one-line description says city, town, village ... `km` is its reach: city 20, 12 or 8 by the length of its article, town 6, village 3. **Use this `km` for the circle and the sentence**, not the page's REACH, or the numbers will not agree.
- No row, or `null`: a hamlet with fewer than five articles around it, a peak, a small bay. The page stays as it is today.

## The place's record

    {
      "v": 1,
      "cat":  "India",            the place's own category, "" when it has none
      "n":    55476               articles pinned here
      "own":  5                   articles standing on the place itself, on no shelf below it
      "a":    [article, ...]      the longest of those
      "sub":  [shelf row, ...]    the first step: Wikipedia's shelves
      "topics": [shelf row, ...]  what Wikipedia's own shelves for this place do not reach, under our topics
      "st":   {"story id": ["shelf id", ...], ...}   our stories and their shelves, the most particular first; [] when it has none
      "parts": 74                 how many parts, or 0: then "s" is in this record already
      "s":    {"shelf id": shelf, ...}               only when parts is 0
    }

**shelf row**: `[id, name, n, stories, steps below, [story id, ...]]`, for example `["812", "Disasters in India", 143, 2, 9, ["bengal-famine-1943", "bhopal-gas-1984"]]` (made-up ids) — `n` counts different articles on the shelf and under it; `stories` counts ours, and the list at the end names them, so their dots can take their colours; without stories the row ends after `steps below`; `steps below` is how many shelves stand directly under it. For a topic, `name` is its topic word (`"war"`); the page has the label.

**shelf**:

    {
      "name": "Trade in India",
      "up":   [["700", "Economy of India"]]     the way down to it from the place, without the place itself
      "also": [["812", "Foreign relations of India"]]    other shelves of this place it stands on too; left out when none
      "n":    297, "own": 12,
      "a":    [article, ...],     the longest standing on this very shelf, 60 at most (fewer if the whole grew too big: "rows" in about.json); own says how many there are
      "more": [article, ...],    for the globe only, see below; left out when not needed
      "sub":  [shelf row, ...],
      "st":   ["story id", ...]   left out when none
    }

**article**: `[title, year, topic, bytes, lat, lon]`. `year` is 0 when unknown, minus for BC. `topic` is the menu's word (`"war"`, `"town"` ...), so its colour. **Without a pin the row is `[title, 0, "", bytes]`**: list it, draw no dot. Rows come longest first; the page sorts by year as it does now.

**more**: when fewer than 40 of the articles in `a` have a pin, the longest pinned ones from the shelves below, up to 40 pins in all. Draw their dots; do not list or count them: `a`, `own` and `n` do not include them. None of them is in `a`. The place's own record has no `more`: its globe shows the pins of `wiki-places` or `wiki-cells`, as today. If the whole grew too big, 20 or 10 instead of 40.

## Opening a shelf

`id` is a string that never changes: Wikipedia's own number for the category (it survives a renaming), so it can stand in the address. Under a topic it is `topic.number`, and a topic itself is its word: `"war"`, `"war.700"`.

    part(id) = (number in the id, or 0 for a bare topic word) % parts

So a link straight to a step needs two records: the place, and that one part. `up` in the shelf gives the ladder, with names. An id that is gone after a new run: open the place.

## The rule

1. Start from the articles pinned in the place. Take their categories; leave out hidden ones, stubs, births, deaths, "established in" and single years (centuries, decades and named events stay).
2. A place's own category is the one with its article's title that holds the article. A shelf belongs to the place when it stands at most **four** steps below it, by the shortest way. Each category stands once, so loops cannot happen.
3. A shelf shows when two or more articles (or stories) are on it or under it. Otherwise what it holds moves up one shelf, unless it stands on another shelf below that one already.
4. Articles filed straight in the place's own category count too, pinned or not (the Battle of the Coral Sea has no pin).
5. Past the fourth step Wikipedia's shelves leak. Our own stories one step past it go to the nearest shelf above; other articles go to 6.
6. What reaches no shelf of the place goes under our topic for it, on its own nearest shelf when two or more here share it.

## Names in twelve languages

`names` records: `{"fr": {"700": "Économie de l'Inde", "812": ["Ports", 1]}, "de": {...}}`, by the category's number alone, without the topic. One names record goes with each place and each part, and covers every shelf named in it. A plain string is that language's own category name. `[name, 1]` is its name for the shelf without the place ("Ports and harbours"), used when the full one is missing. Not in the record: show the English name, marked as English. Load it only when the page is not in English. Languages: ar de es fr hi id it ja pt ru zh. **zh is one list**: Chinese Wikipedia mixes both scripts, so zh-Hans and zh-Hant share it.

## Sizes

Two practice runs at full size (our own articles, places and towns, made-up categories): 143 MB with few shelves, 318 MB with many (which the job would then shrink), names included, no pack over 14 MB; `more` and the story ids are 8 and 20 MB of that; about 65,000 places, 57,000 of them towns. Wikipedia's real categories have not been through it yet, so expect 130 to 300 MB; above 300 the job lists fewer articles on each shelf (40, 20, then 10) and keeps the true counts. The three-place run shows India's real size first. A place's first record: about 0.4 KB as a middle value, 15 KB at most. One part: about 11 KB, 38 KB at most. So India costs its first record and one part for each step opened, instead of 1 MB. `about.json` holds the real numbers after a run.

## How it runs and gets out

`levels.yml` goes to `.github/workflows/`, is started by hand and only calls `run.sh`. The finished folder is put on a branch of its own, `levels` (or `levels-small` for the three-place run), as one commit without a past; no other branch is written. A Release would not do: a page on another address may not read its files.

The site serves `main`, so a publish copies `wiki-levels/` from the branch into `main`. **A later publish must keep `wiki-levels/` in `main`, and must not delete the branch `levels`.**

**What it reads from this repo:** `wiki-packs/` (articles, places), `riff/atlas-data.js` (stories). **What had to be added:** `inputs/inside.bin.gz` (0.9 MB: which article lies in which place, by the full borders; the public shapes are thinned and have no holes) and `inputs/towns.tsv.gz` (0.25 MB). Both are made by `make_inputs.py`, again whenever `wiki-cells` changes; the job refuses old ones.

**What it streams, three at a time at most, keeping none of it:** English Wikipedia's page (2.5 GB), linktarget (1.5), categorylinks (2.6), the category tree (0.1), and for the names Wikidata's wb_items_per_site (1.9).
