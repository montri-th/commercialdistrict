# CityMETER Commercial District — verification

**Release 0.25.1 (2027-01-01, cache tag `20270101-r5`):** citymeter-shell 0.16.0. The menu lists Condo for Sale, Condo for Rent and House for Sale, a link to a condominium or an estate of theirs opens it, and the list of what opens, grows or closes near a place names the place itself “here”. Otherwise this page looks and works as before. This demo's own tests pass.

**Release 0.25.0 (2027-01-01, cache tag `20270101-r4`):** The round of January counts all 39 datasets again in all 1,022 neighbourhoods, each from the file of its own demo. Fifteen kinds of shops and the places to learn open with their names and pins; restaurant chains are a set of their own in all 77 provinces; two sets that are largely the same shops are no longer read as “come together”. Where the map of restaurants does not reach, the page says so instead of zero. New cards say where a neighbourhood leans on one centre, which centre or store near it closed, and how far the visits of its province fell in 2020–2022. citymeter-shell 0.15.0. A map that cannot start says why in plain words, a part of the page whose files a site does not hold leaves itself out, the market section says where a register does not reach, and a new block in it lists what opens, grows or closes near the place, each row with its year and the page it was read from. This demo's own tests pass.

**Release 0.24.1 (2027-01-01, cache tag `20270101-r3`):** Eight rows in the lists of places of seven neighbourhoods read as in the demo they come from, without a private person's name. No outline, count or ranking changes. This demo's own tests pass.

**Release 0.24.0 (2027-01-01, cache tag `20270101-r2`):** a commercial neighbourhood is read in three levels. A wide neighbourhood tells the places of shops inside it, numbered on the map (176 in 66 neighbourhoods); 471 places outside every outline are drawn as proposals; 46 along commercial streets joined the registry with draft outlines, 1,022 in all (`data/areas.json`, DATA_METHOD section 33). This demo's own tests pass.

The earlier 976 against the release before: people files, packs, weeks, roads and nearby evidence equal in every one; the profile and the character counted again and equal; ranks and highlights worked out again among 1,022. The 46: every one holds at least twenty places, has a province, a district and a subdistrict, and every outline holds its reference point. A code the registry held whose outline comes this way leaves the counts of codes without one, and a second batch between two data rounds adds to the first where the page says «not counted yet».

**Release 0.23.2 (2027-01-01, cache tag `20270101-r1`):** citymeter-shell 0.14.0. The line under the answer that says use is counted also names the page of terms of use of the data. Otherwise shared code only: this page looks and works as before. This demo's own tests pass.

**Release 0.23.1 (2026-12-31, cache tag `20261231-r7`):** citymeter-shell 0.13.0. Optical Shops joins the kinds of business that are read together: 26 kinds, 141 neighbourhoods gain it. This demo's own tests pass.

**Release 0.23.0 (2026-12-31, cache tag `20261231-r5`):** citymeter-shell 0.12.0: how much the page is used is counted in totals, without knowing who; a line under the answer says what is counted and turns it off. 69 neighbourhoods where business gathers join the registry and the page, with a draft outline along their buildings and the figures of the others; 18 datasets say «not counted yet» for them until the next round. This demo's own tests pass.

The earlier 907 against the release before: people files, packs, weeks, roads and nearby evidence equal in every one; the profile and the character counted again and equal; ranks and highlights worked out again among 976. The 69: every one holds three kinds of business or more, has a province, a district and a subdistrict, and every outline holds its reference point. Six hundred evidence cards of the earlier 907 changed with the size of the comparison and with company and road-access figures of today.

**Release 0.22.0 (2026-12-31, cache tag `20261231-r1`):** citymeter-shell 0.11.0: a name typed opens what it means, every view has a short link to send, a place can be kept and set beside another, and the market section says its findings as cards with the people who live round a point. Each neighbourhood says which of 25 kinds of business gather there, what they stand with and where it is heading, and the places the registry does not have are drawn as proposals (`data/gatherings.json`). This demo's own tests pass.

## Release 0.21.0 — live (2026-12-25)

- **GitHub Pages:** `npm run handoff:manifest`, then `npm run verify:live` **1,856 ok, 0 failed** at `01a91b8`
- **citymeter.pages.dev:** `release.json` commercialdistrict `01a91b8` · `20261225-r33` · Administrative Area 0.17.0 `0a0898a` · Shopping Center 0.27.0 `45f2545`; deploy run 479 passed every step
- **The owner's Chrome, รังสิต–ฟิวเจอร์พาร์ค (CMN-TH-XE4EE678023):** 17% of the 3 km circle can drive to a typical place of the neighbourhood, in the bottom fifth of 903; «จังหวัดนี้เทียบ 77 จังหวัด» shows 65 figures in six groups
- **The methods tab of the registry** names 0.21.0 (DV-33 and DV-34), 12 cells read back as written; the other 35 tabs did not change
- Not checked: a real phone, Safari, Firefox

## Release 0.21.0 — 25 ธ.ค. 2569: access by road, Bangkok's survey places and household spending join the cards (local)

- `npm test` — **367/367 passed** (merged with 0.20.4), with `--check` of `data/nearby-proxies.json` and `data/lens-cards.json`
- **6,785 cards** (3,890 opportunities, 1,080 obstacles, 1,815 risks) at 907 neighbourhoods · `drive-high` 171 · `drive-low` 184 · `one-way` 170 · `junction-high` 13 → 110 · `tight` 177 · every other card as in 0.20.2
- **Access by road** is read from CityMETER Road Accessibility's own files, checked against the SHA-256 its release lists: 904 of 907 neighbourhoods have a reading; Walking Street in South Pattaya reads 0 (the source has no way for cars) and has no card
- **The three demos read alike:** flooding, household income and household spending equal Administrative Area 0.17.0's page of the unit that holds the neighbourhood
- **Drawn locally** (headless Chromium): รังสิต–ฟิวเจอร์พาร์ค at 390 px and สยาม at 390 px in English and the dark theme — no sideways scroll, no text under 12 px, no word left untranslated; «จังหวัดนี้เทียบ 77 จังหวัด» with 6 groups
- The live page: above

## Release 0.20.2 — live (2026-12-25)

- **GitHub Pages:** `npm run handoff:manifest`, then `npm run verify:live` **1,850 ok, 0 failed** at `1f3aac0`
- **citymeter.pages.dev:** `release.json` commercialdistrict 0.20.2 · `1f3aac0` · `20261225-r30` · Administrative Area 0.16.0 · Shopping Center 0.26.2; deploy run 51774470061, 300 of 300 checks of the live pages passed
- **The owner's Chrome, a neighbourhood of อำเภอศรีราชา (CMN-TH-22C5D916FC):** the projection card reads +5.8 %, range 345,000–358,000, among the opportunities · 6 opportunities, 1 obstacle, 2 risks · 55 figures in six groups under «จังหวัดนี้เทียบ 77 จังหวัด» · nothing untranslated, no console error · the same card on github.io
- **The methods tab of the registry** names 0.20.2 (DV-33 brought up to date, DV-34 new), read back cell by cell
- Not checked: a real phone, Safari, Firefox

## Release 0.20.2 — 25 ธ.ค. 2569: the projection cards follow Administrative Area 0.16.0 (local)

- `node scripts/build-lens-cards.mjs --admin ../administrativearea` — against Administrative Area as published (0.15.0) `--check` gives the same bytes; built on the corrected projection, only the `ahead-*` cards change, at 601 of 907 neighbourhoods; every other card is the same · 5,986 cards (3,622 opportunities, 549 obstacles, 1,815 risks)
- **Districts whose middle figure changes:** บางละมุง (37 neighbourhoods) +16.2 % → +7.3 % · ศรีราชา (5) −2.6 % → +5.8 %, from a risk to an opportunity · เมืองชลบุรี (7) +2.6 % → +2.8 % · เมืองกาญจนบุรี (4) −3.8 % → −2.5 % · ปลวกแดง (3) +20.6 % → +20.9 % · บ้านฉาง (3) +3.4 % → +3.6 % · นิคมพัฒนา (1) +31.3 % → +22.6 % · บ้านค่าย (1) +3.7 % → +3.9 % · เกาะสีชัง (1) +8.9 % → +9.2 % · สามร้อยยอด (1) −2.6 % → −2.5 % · ท่าม่วง (1) now a card, −2.8 % · บางแก้ว (1) and แกลง (1) no card any more: the wider range no longer says which way
- `npm test` — **352 passed, 1 skipped** (no checkout of the sibling demos for `nearby-proxies`)

## Releases 0.20.0 and 0.20.1 — live (2026-12-25)

- **GitHub Pages:** `npm run handoff:manifest` 1,950 files at `1e4aaca` · `npm run verify:live` **1,850 ok, 0 failed** (0.20.1 is citymeter-shell 0.8.2 on 0.20.0; two earlier runs had one 503 each)
- **citymeter.pages.dev:** `release.json` commercialdistrict 0.20.1 · `1e4aaca` · `20261225-r9` · Administrative Area 0.15.1 · Shopping Center 0.26.1; deploy run 51767193573 published, and its check of the delivered bytes failed because the cache still served the release before
- **390 × 744 (an iframe on the live page), นิมมาน–เมญ่า, English:** 11 cards, the panel and the page do not scroll sideways, `window.__citymeterI18n.missing` empty
- Not yet checked: the light theme on the live page, a real phone

## Release 0.20.0 — 25 ธ.ค. 2569: flooding and household income join the cards; districts alike per person too (local)

- `npm test` — **353/353 passed** · `tests/lens-cards.test.js` (12), with `--check` of both files and the comparison with the page of the unit in Administrative Area 0.15.0
- **The three demos read alike:** the flooding and the household-income card of every neighbourhood equal those on Administrative Area's page of the unit that holds it, except on a border where the neighbourhood stands in another district than its unit (34 of 904; two of them read another flooding card), and there each card names its own area
- **`data/lens-cards.json`:** 907 neighbourhoods, 5,980 cards (3,618 opportunities, 549 obstacles, 1,813 risks); flooding at 200, household income up at 129 and down at 59; fewer than the districts alike 100 → 80, more 278 → 187
- **Drawn locally** (headless Chromium): รังสิต–ฟิวเจอร์พาร์ค at 390 px, นิมมาน–เมญ่า at 1440 px in English and at 390 px in the dark theme — no sideways scroll, no text under 12 px, no word left untranslated; «จังหวัดนี้เทียบ 77 จังหวัด» with 6 groups and 55 rows
- Not yet checked: the live page (not published yet)

## Release 0.19.1 — live (2026-12-25)

- Published on GitHub Pages, and on citymeter.pages.dev with 0.19.2 (deploy run 51760762729, publish and verify passed)

## Release 0.19.1 — 25 ธ.ค. 2569: the cards and the chosen data set no longer share a name (local)

- **Found on the live page of 0.19.0** (the owner's Chrome, สยาม): the address read `m=[object Object]`. The cards' file sat in `state.lens`, which holds the data set that colours the outlines. Read again locally with `metric=hotel`: the block was missing (0 cards instead of 19).
- **Fixed:** the cards have their own place in the page state; a test keeps `state.lens` an id or nothing
- `npm test` — **352/352 passed** · headless Chromium, สยาม with no data set and with `metric=hotel`: 19 cards both times, the address clean, the data set kept, no page error
- Not yet checked: the live page (not published yet)

## Release 0.19.0 — live (2026-12-25)

- **GitHub Pages:** `npm run handoff:manifest` at `04bd40a` · `npm run verify:live` **1,850 ok, 0 failed** (a first run had one 503)
- **citymeter.pages.dev:** deploy run 51754890101 (publish and verify passed) · `release.json` commercialdistrict 0.19.0 · `04bd40a` · `20261225-r5`
- **The owner's Chrome (dark theme as he set it), สยาม:** the block opens the context with 9 opportunities, 1 obstacle and 6 risks, Thai and English, `window.__citymeterI18n.missing` empty; at 390 px (an iframe on the live page) the page does not scroll sideways
- **Defect found:** the address read `m=[object Object]` — fixed in 0.19.1

## Release 0.19.0 — 25 ธ.ค. 2569: opportunities, obstacles and risks (local)

- `npm test` — **351/351 passed** · `tests/lens-cards.test.js` (10), with `--check` of both files against the checkouts of Administrative Area and the sibling demos
- **`data/lens-cards.json`:** 907 neighbourhoods, every one with a card, 5,703 cards (3,509 opportunities, 640 obstacles, 1,554 risks)
- **`data/nearby-proxies.json`:** a counted road of 10,000 vehicles a day or more within 200 m of the outline at 277 neighbourhoods, a Bangkok junction at 21, stations being built within 1 km at 61, an expropriation decree in term within 200 m at 37, a new road being built within 5 km at 65; 345 districts
- **Found and fixed before the release:** the first reader joined the counts to the road lines by `row`, which is the sheet's row, and put Buriram's Highway 24 beside Lat Phrao; the join is by record id, with a test at Rangsit (Highway 1)
- **Drawn locally** (headless Chromium): สยาม and รังสิต–ฟิวเจอร์พาร์ค at 390 and 1440 px, Thai and English — no text under 12 px in the block, every fold 44 px tall or more, no word left untranslated; two wide tables that pushed the panel by 4 and 62 px now scroll in their own box
- Not yet checked: the live page (not published yet)

## Release 0.18.0 — live (2026-12-25)

- **GitHub Pages:** `npm run handoff:manifest` 1,941 files at `1e20642` · `npm run verify:live` **1,845 ok, 0 failed**
- **citymeter.pages.dev:** deploy run 51732452115 (publish and verify passed) · `release.json` commercialdistrict 0.18.0 · `1e20642` · `20261225-r3` · Administrative Area 0.11.0 `f690c22` `20261225-r7` (the province figures file: schema `/2`, 77 provinces, 29 figures)
- **The owner's Chrome (dark theme as he set it, 1710 px), รังสิต–ฟิวเจอร์พาร์ค:** «จังหวัดนี้เทียบ 77 จังหวัด» between «พื้นที่ที่ย่านตั้งอยู่» and «พื้นที่นี้เปลี่ยนไปอย่างไร»; the lead line “ไฟฟ้าบ้านต่อคน · อันดับ 4 · GPP · อันดับ 5 · ธุรกิจจดใหม่ต่อพันคน · อันดับ 5 · ผู้มีงานทำ · อันดับ 6”; four groups (10 · 5 · 6 · 8), the first two open; the link into Administrative Area's Pathum Thani
- **English:** “This province among the 77 provinces”, 29 rows, `window.__citymeterI18n.missing` empty with every fold open, Thai source names inside `lang="th"`
- **390 × 744 (an iframe on the live page, the sheet full, every fold open):** the panel does not scroll sideways; no text under 12 px; group heads 44 px tall
- Not checked: the light theme on the live page (checked locally; the owner's theme is left as it is), a physical phone

## Release 0.18.0 — 25 ธ.ค. 2569: the province among the 77 provinces (local)

- `npm test` — **321/321 passed** · new `tests/province-context.test.js` (6): the file's contract, the figure text, the lead line, the rows and folds, the English page, and the module's bytes equal to Shopping Center's
- **Drawn locally** (headless Chromium, with Administrative Area's 0.11.0 file beside it): รังสิต–ฟิวเจอร์พาร์ค, English — the block between “The area the neighbourhood sits in” and the trends; four groups (10 · 5 · 6 · 8 figures), the first two open; `window.__citymeterI18n.missing` empty
- **390 × 744, every fold open:** the panel does not scroll sideways; no text under 12 px; group heads 44–45 px tall
- Not yet checked: the live page (not published yet)

## Release 0.17.0 — live (2026-12-25)

- **GitHub Pages:** `npm run handoff:manifest` 1,939 files at `90a0a65` · `npm run verify:live` **1,844 ok, 0 failed**
- **citymeter.pages.dev:** `release.json` commercialdistrict 0.17.0 · `90a0a65` · `20261225-r2`
- **The owner's Chrome (dark theme as he set it):** รังสิต–ฟิวเจอร์พาร์ค, desktop 1710 px, English — “The area the neighbourhood sits in · In Administrative Area: เทศบาลนคร รังสิต · Pathum Thani”, both links with `lang=en`, `__citymeterI18n.missing` empty · 390 × 744 (an iframe on our own page), Thai: at rest the sheet shows its head only, as every section; opened full, «พื้นที่ที่ย่านตั้งอยู่» stands right before «พื้นที่นี้เปลี่ยนไปอย่างไร» on one line of links, and `#panel` does not scroll sideways
- Not checked: the light theme (the owner's theme is left as it is), a physical phone

## Release 0.17.0 — 25 ธ.ค. 2569: the area the neighbourhood sits in (local)

- `npm test` — **315/315 passed** · new `tests/admin-units.test.js` (4): the file's contract, 904 of 907 neighbourhoods each in one unit of its own province (the three islands without), รังสิต–ฟิวเจอร์พาร์ค → เทศบาลนคร รังสิต (`PTE/M/03130301`), a khwaeng with its word
- Not yet checked: the live page (not published yet)

## Release 0.10.3 — live (2026-11-30)

- Merged as pull request #73, merge commit `e24c4e0`, 01:03.
- GitHub Pages: 0.10.3 served by 01:04. `npm run verify:live` against a manifest made at `e24c4e0` (4,638 files): 4,550
  ok and 3 answered 503 (two logo files and one people file), each fetched again and equal byte for byte.
- Cloudflare: run 46293629403 (workflow_dispatch, publish, 01:09–01:10): Commercial District at `e24c4e0`, 16,396 files,
  release SHA-256 `17bb1d36…`; the family check passed staged and live (19 demos, shell 0.6.6); 120 / 120 live checks.
- Per code, against the ledger of 261 items (the 66, PR #69 with the 3 old codes that lead into it, the 16 cases, the 160
  codes still held from earlier rounds): GitHub Pages read from this sandbox, citymeter.pages.dev in the owner's Chrome
  (its `data/neighborhoods.json` the same bytes, `87c7ed4e…`, 907 rows, 182 held); on both, every coded item as the
  ledger has it — 70 served with their name and area in ไร่, 6 aliases leading to their code, 182 held. The ledger is the
  Google Sheet `02-CityMETER__commercialdistrict-0-10-3-per-code-ledger__v1__2026-11-30` (Drive, 03_OUTPUTS_AND_EXAMPLES),
  read back cell for cell.
- citymeter.pages.dev in the owner's Chrome (1,531 × 784, dark), cache tag `20261129-r7`: `?at=BKK&f.neighborhood=CMN-TH-0011`
  opens ช่องนนทรี, area tile “331 ไร่”; CMN-TH-36E117BB01 opens สาทร, 116 ไร่, «ใหม่ในรุ่นนี้»; CMN-TH-CE16AB755E rewrites
  the address to CMN-TH-BAA1364947 and opens สีลม–มเหสักข์, 83 ไร่; CMN-TH-3E5C526AF0 opens สามยอด, 58 ไร่; CMN-TH-8595659CB9
  opens เสาชิงช้า, 104 ไร่. Searched in the box: «สาทร–ช่องนนทรี» → ช่องนนทรี, «มเหสักข์–สีลม» → สีลม–มเหสักข์,
  «เสาชิงช้า–ราชดำเนิน» → เสาชิงช้า, «ท่าเตียน–ปากคลองตลาด» → ปากคลองตลาด, «ผ่านฟ้าลีลาศ» → ผ่านฟ้า, each one neighbourhood;
  CMN-TH-8BC5AC59E3 (held) → no outline, listed under «ชื่อที่ยังไม่มีขอบบนแผนที่». English (`lang=en`, สาทร): «New in this
  release», the price level “High 85/100”, the English harvest empty. The national line: luxury brands 253 of 345 inside
  907 neighbourhoods, 0.071 % of the country.
- Playwright Chromium on the live GitHub Pages site at 393 × 852: ช่องนนทรี in Thai (dark) and สามยอด in English (light),
  the outline, its records and the sheet's head; MapLibre 5.6.2 from its npm package (this sandbox refuses unpkg and the
  basemap, so the page reports the basemap missing).
- Not verified by Claude: Safari, a real phone.
- Registry after the release (the owner's 22:52 request: differences go to ChatGPT to write and read back): ChatGPT
  wrote at 01:28 `10_DEMO_BOUNDARIES` to 0.10.3 (B 5 rows, D 119, E 146, K 1,019; 74 codes appended, rows 1021–1094),
  `01_NEIGHBOURHOODS` K396 «ช่องนนทรี» and K408 «บางรัก», and `30_DEMO_DATAVIZ_METHODS` (9 rows, 43 cells) with
  `00_README` B133. Claude's own read-back on the export of 01:30 against the one of 23:45: every written cell as briefed,
  no other cell of `01_NEIGHBOURHOODS` or of the 1,019 existing rows changed, the tabs the same.

## Release 0.10.3 — 30 พ.ย. 2569: the 66 admitted, PR #69 and the 16 cases (the review's r26–r28)

The owner's words are in `AGENTS.md` (0.10.3): 22:52, approved admission of all 66 proposals (admit the 66) and the attached request.

- Review: three core zips from ChatGPT, every file of each `SHA256SUMS.txt` checked. r26 (`43b9a5ab…`, 1,087 features): the
  66 written to `01_NEIGHBOURHOODS` rows 1100–1165 and the crosswalk 371–436, 3 codes of the cases in 1166–1168, read back
  cell by cell (`registry-readback-r26.json`, the rows before untouched); 36 of the 66 and 10 cases drawn. r27
  (`2d8f2c73…`, 1,092): PR #69 whole — 4 new codes (rows 1169–1172), สามยอด on CMN-TH-3E5C526AF0 again, CMN-TH-CE16AB755E
  merged, 5 renamed, the seams redrawn. r28 (zip `538e6be4…`, GeoJSON `b780b3f0…`, 1,092): 8 more of the 66; 1,084
  features byte for byte r27's; no sheet write.
- Claude's own checks on each round (`qa_r26.py`): added, changed and identical features against the round before, the
  served count with every gate, overlaps over 1 m² among served outlines (none), names against the registry and start
  points inside their outline (no issue). `check_axis_fit.py` (Geofabrik 24 Nov, `62b496bf…`) on every new or widened
  outline gave the review's own figures (r26: 40 pass, a median of 0.77; r28: 8 pass, 0.955); PR #69's groups measured on
  the ground they add (เสาชิงช้า 0.56 there, the group 0.61, Wat Suthat and Lan Khon Mueang taken whole). Every changed
  outline seen on a render with the OpenStreetMap buildings, roads and the review's axes.
- Registry: exported 23:45 (`27733d02…`) after r27's writes; 1,100 codes (1,089 principal + 10 collection names + 1
  removed), 71 aliases. Two alias rows still name their target as it was (row 396 เซนต์หลุยส์ → «สาทร–ช่องนนทรี», row 408
  สะพานตากสิน → «บางรัก–สะพานตากสิน»): the build reads the code, so both open the right neighbourhood; the names go to
  ChatGPT with `10_DEMO_BOUNDARIES` (its version column, and the area of 5 codes, as of 0.10.2).
- Data: the delivered build (`--base`, r28 with `--review-prior`, the owner's overrides, the OpenStreetMap file, the
  registers of 21:07–21:08, `--former-names` 0.10.2, `--search-words` PR #69 at `2eeab50`, `--built-on 2026-11-29`): 907
  outlines (534 base, 373 review; 32 revised), 182 held (75 declined, 44 gated, 63 without an outline), 80 trading sites,
  365.67 ตร.กม.; display: no shape crosses itself, no pair overlaps by more than 0.01 m² (largest 0.0035 m²). Record files:
  53 new, 11 changed, 1 removed (CMN-TH-CE16AB755E), the others byte for byte 0.10.2's.
- People: residents and context for the 154 outlines whose display differs from 0.10.2, in three runs (r26 139, r27 22,
  r28 10; 122 · 22 · 10 used), merged with each run's frame and checked against this build's frames; the people files of
  the 753 others come from 0.10.2. Character, around, profile and logos built again (6 logo files added, 1 dropped).
- Tests: 254 pass (a new one for PR #69: CMN-TH-0011 opens ช่องนนทรี at 331 ± 1 ไร่, สาทร its own code, the merged and
  returned codes, the old names and PR #69's words found); LDS parity 145 ok.

## Release 0.10.2 — live (2026-11-29)

- Merged as pull request #70, merge commit `bcef4d2`, 21:45.
- GitHub Pages: 0.10.2 served by 21:46. `npm run verify:live` against a manifest made at `bcef4d2` (4,424 files): 4,339
  ok, 0 failed.
- Cloudflare: run 46275095693 (workflow_dispatch, publish, 21:51–21:52): Commercial District at `bcef4d2`, 16,178 files,
  release SHA-256 `82ce21d8…`; the family check passed staged and live (19 demos, shell 0.6.6); 120 / 120 live checks.
- citymeter.pages.dev in the owner's Chrome (read through the page and its data; the window gave no screenshot): cache tag
  `20261129-r6`; 855 rows, 161 held (171 names with the 10 collection names), the review's `49edfcc9…`; ถนนศรีอยุธยา–ดุสิต
  48.5 ไร่, «ใหม่ในรุ่นนี้», price level กลาง 40/100, 4 datasets present, 166 neighbourhoods in Bangkok. English:
  ถนนพัทยาใต้–บางละมุง «New in this release», price level “Fairly high 65/100”; the harvest finds Thai only in
  neighbourhood names and two record names as the source spells them (7-Eleven ธาราพัทยา, CJ More พัทยาใต้), none in
  the page's own words or attributes.
- Playwright Chromium on the live GitHub Pages site at 393 × 852: ถนนเจ้าฟ้าตะวันตก–เมืองภูเก็ต in Thai (dark) and
  ซอยนวมินทร์ 14–บางกะปิ in English (light), the outline along its street, its records and the sheet's head; MapLibre
  5.6.2 from its npm package (this sandbox refuses unpkg and the basemap).
- Not verified by Claude: Safari, a real phone.

## Release 0.10.2 — 29 พ.ย. 2569: held codes along their trading streets (the review's r25)

What the owner asked for is in `AGENTS.md` (0.10.2): 21:04, update the page with ChatGPT's further work.

- Review r25: the full zip (12.7 MB) is over the Drive connector's 10 MB; ChatGPT packed the core files byte for byte into
  `02-CityMETER__commercialdistrict-national-review-core__v25__2026-11-29.zip` (SHA-256 `cba6d325…`, 4.45 MB), every file of
  its `SHA256SUMS.txt` checked; `national-commercial-district-review.geojson` `49edfcc9…` (1,018 features), the receipt's
  own hash. Against r22: 9 features added (the codes the registry admitted on 29 Nov, all held), 17 changed (gated
  physical drafts drawn again along their trading streets), the other 992 the same in geometry and properties.
- Claude's run of `check_axis_fit.py` (Geofabrik 24 Nov, `62b496bf…`) with the 17 held shapes taken out of the baseline,
  so the whole outline is measured: all pass; the 12 the review opened at 0.68–0.98, a median of 0.85, no overlap over
  1 m² (the sliver of 0.022 m² in จันทบุรี as before); each of the 12 seen on a render with the OpenStreetMap buildings,
  roads and the review's axes. The same figures as ChatGPT's `axis-check-r24.txt` and `axis-check-r25.txt`.
- Registry: exported 21:07 (`621717e7…`), no code added since 13:13; 26 rows of `01_NEIGHBOURHOODS` changed their outline
  status (r23–r25) and 98 notes of `10_DEMO_BOUNDARIES`.
- Registers: the 18 masters exported from Drive at 21:07–21:08: salon and barber 298 of 667 placed (249 at 12:51), massage
  125 of 508 (126); the 16 others place the same records as at 12:51.
- Data: the delivered build (`--base`, r25 with `--review-prior`, the owner's overrides, the OpenStreetMap file, the
  registers; no `--allow-unreviewed`, 0 unreviewed): 855 outlines (534 base, 321 review; 22 revised), 161 held (75
  declined, 44 gated, 42 without an outline), 80 trading sites, 365.49 ตร.กม. No outline of 0.10.1 moved; its 843 record
  files and 843 people files are byte for byte 0.10.1's.
- People: residents within 5 km run from production for the 12 new outlines only (population month 2026-10; 194
  subdistricts compared with the register, 0 differ; without ferries), after the dry people build drew their frames; the
  context map for the same 12. Character (855), around (855 rings; 505 centres, 582 near pairs), profile (price level in
  503 of 855), logos (855 shards, 641 with a logo).
- Not on the page: ChatGPT's 66 new proposals (its set new-66 after r25), REVIEW codes not in the registry.

## Release 0.10.1 — live (2026-11-29)

- Merged as pull request #67, merge commit `aefccf5`, 14:07.
- GitHub Pages: 0.10.1 served by 14:08. `npm run verify:live` against a manifest made at `aefccf5` (4,376 files): 4,291
  ok, 0 failed.
- Cloudflare: run 46237067595 (workflow_dispatch, publish, 14:14–14:15): Commercial District at `aefccf5`, 16,130 files,
  release SHA-256 `6bbda31b…`; the family check passed staged and live (19 demos, shell 0.6.6); 120 / 120 live checks.
- citymeter.pages.dev in the owner's Chrome (read through the page and its data; the window gave no screenshot): cache tag
  `20261129-r5`; 843 rows, 173 held; ตลาดบางปะกอก 29.7 ไร่ and a neighbourhood with peers (its head: price level 25/100,
  people), ถนนรางน้ำ–ราชเทวี 37.5 ไร่, กิ่งแก้ว–บางนาตราด กม.12 revised 29 Nov at 22.8 ไร่, วชิรา–ถนนทะเลหลวง 27.4 ไร่;
  พระตำหนัก ซอย 5–6 a held name in ชลบุรี, not under the review's kind. English: ประตูน้ำ at 400 m names สวนราชเทวีภิรมย์ and
  สวนรมย์ราชเทวี in Thai (`lang="th"`) with “(about 21 rai in all)”; ประตูน้ำ and ตลาดบางปะกอก with an empty harvest.
- Playwright Chromium on the live GitHub Pages site at 393 × 852: ตลาดบางปะกอก in Thai (dark) and สวนพลู–สาทร 3 in English
  (light), the outline along its street and the sheet's head; MapLibre 5.6.2 from its npm package (this sandbox refuses
  unpkg and the basemap).
- Not verified by Claude: Safari, a real phone.

## Release 0.10.1 — 29 พ.ย. 2569: the single-market outlines along their streets, held codes drawn

What the owner asked for is in `AGENTS.md` (0.10.0 and 0.10.1) and `DATA_METHOD.md` §2g: 09:47 (the single-market
outlines), and 12:4x on how ChatGPT reads the map's roads.

- Claude's check of r12–r17 (the review's first widening of 166 single-market outlines): `check_axis_fit.py` on the
  Geofabrik file of 24 Nov (`62b496bf…`) — a median of 0.34 of the added ground inside the 3W band of named streets, 22
  pass and 144 fail; 18 renders, most of them discs of about 400 m round the market; the owner's areas of r11, 0.88. Not
  used: r18 took them back to r11 byte for byte. The pack ChatGPT checks with,
  `02-CityMETER__commercialdistrict-r04-g1-axis-check__v1__2026-11-29.zip` (Drive, SHA-256 `e0bd460d…`, read back byte for
  byte); its first form with the roads (3.6 MB) was over the connector's limit and was not sent — the owner's 12:4x
  answer: ChatGPT reads OpenStreetMap from its own split files.
- Review r22: the zip from Drive, SHA-256 `075cfed3…`, every file of its `SHA256SUMS.txt` checked;
  `national-commercial-district-review.geojson` `3795e11b…`; against r18, 119 outlines changed (55 trading sites, 42
  outlines, 15 of 0.7.10, 7 gated drafts), and against r11 the 24 held codes of r16–r17 and วชิรา–ถนนทะเลหลวง (row 82 of the
  tick tab: «ตามข้อเสนอ»). Claude's run of `check_axis_fit.py` on the 119: all pass, a median of 0.99, no overlap over 1 m²
  (one sliver of 0.022 m² between two outlines of 0.7.10 in จันทบุรี); 27 renders and the 24 held codes on renders.
- Registry: exported 13:13 (`f11f3819…`); rows 2 and 84 of the tick tab carry the owner's answers of 10:55
  (no change; left out); 9 principal codes admitted after the review was cut (rows 1091–1099) are held names
  (`--allow-unreviewed`).
- Registers: the 18 masters exported from Drive at 12:51: massage 126 of 508, pets 153 of 359, nail salons 65 of 131; the
  15 others place the same records as at 11:07.
- Data: the delivered build (`--base`, r22 with `--review-prior` r01, the owner's overrides, the OpenStreetMap file, the
  registers, `--allow-unreviewed`): 843 outlines (534 base, 309 review; 22 revised), 173 held (75 declined, 51 gated, 38
  without an outline, 9 unreviewed), 80 trading sites, 365.08 ตร.กม.
- People: residents within 5 km run again from production for the 144 outlines added or changed (population month
  2026-10; 681 subdistricts compared with the register, 0 differ; without ferries), on the frames of their new people
  files (a first run before the dry people build drew วชิรา's grid on its old frame; `scripts/build-people.py` refused it),
  the context map for the same 144; the other 699 keep 0.10.0's residents. Character (843), around (843 rings; 505 centres,
  572 near pairs), profile (price level in 493 of 843), logos (843 shards).
- The methods tab of 0.10.0, read back from the registry's export of 12:52: 12 rows at 0.10.0 naming `756d3e7`
  (DV-03, 04, 06, 08, 11, 13, 17, 20, 23, 25, 27, 28), `00_README` B133 naming 0.10.0; its note on §2g's trading-site
  sentence (the fingerprint the page stopped drawing in 0.9.0) is fixed in this release.
- `npm test` 253 / 253 (the English harvest now loads the park names: 30 Thai strings before the fix, 0 after);
  `npm run check:lds` against LDS 0.9.7 (`d3085cbc…`) 145 ok, 0 failed.

## Release 0.10.0 — live (2026-11-29)

- Merged as pull request #65, merge commit `756d3e7`, 12:09.
- GitHub Pages: 0.10.0 served by 12:19. `npm run verify:live` against a manifest made at `756d3e7` (4,277 files): 4,192 ok,
  0 failed.
- Cloudflare: run 46229093911 (workflow_dispatch, publish, 12:25–12:26): Commercial District at `756d3e7`, 16,028 files,
  release SHA-256 `badb1485…`; the family check passed staged and live (19 demos, shell 0.6.6); 120 / 120 live checks.
- citymeter.pages.dev in the owner's Chrome, desktop: cache tag `20261129-r4`; สาทร–ช่องนนทรี 490 ไร่, «ขอบปรับตามผลตรวจของทะเบียน»;
  สุขุมวิท 24–26 drawn with its records, «ระดับราคามาจากอะไร» ending with the dates of its seven readings; the merged codes
  `CMN-TH-FF7CB37602` and `CMN-TH-9123473121` open วังหิน and รัชดาภิเษก–สุทธิสาร. English: สยาม and สาทร–ช่องนนทรี with an empty
  harvest («Data as of: Lodging 8 Nov 2026 · …»); หนองมน at 800 m names ศูนย์การค้าแหลมทอง บางแสน in Thai (`lang="th"`, the
  link's title “of this center”). The harvest there lists one Thai string, a park without an English name and its area in
  one text, «สวน 50 ปี เทา-ทอง (about 3 rai in all)» — so since 0.8.0 (`js/indicators.js` parksText); for the next release.
- Playwright Chromium on the live GitHub Pages site at 393 × 852: สี่พระยา in Thai (light) and รัชดาภิเษก–สุทธิสาร in English
  (dark), the outline, its records and the sheet's head; MapLibre 5.6.2 served from its npm package (this sandbox refuses
  unpkg and the basemap; the page's own banner says the basemap is missing).
- Not verified by Claude: Safari, a real phone.

## Release 0.10.0 — 29 พ.ย. 2569: the owner's areas, merged codes, the registers of 11:07

What the owner asked for is in `AGENTS.md` (0.10.0) and `DATA_METHOD.md` §2g: 09:38 (his areas), 09:47 (the
single-market outlines, not in this release) and 10:55 keep the name instead of Sathorn and leave Surasak separate.

- Review r11: the zip from Drive, SHA-256 `374ca5ef…`, every file of its `SHA256SUMS.txt` checked;
  `national-commercial-district-review.geojson` `eaf16f9a…` (1,009 features, 819 served); its receipt lists 8 new codes and
  2 merged, its topology check 0 overlaps over 0.01 m².
- Registers: the 18 masters exported from Drive at 11:07: cinemas and theatres 293 of 358 (91 own, 202 at a centre's point),
  play places 269 of 438 (39 · 230), arts and learning 53 of 88 (47 · 6), nail salons 51 of 132; the 14 others place the
  same records as at 04:20.
- Sources: Shopping Center `1c15945` (`venues.json` `ea22d6d7…`, 6,523 records, 6,254 located, 505 centres in the locale set)
  and Office `e3eb5ce` (`offices.json` `4d225abb…`) by worktree; the 16 other dataset sources at the commits of 0.9.1.
- Data: the delivered build (`--base`, r11 with `--review-prior` r01, the owner's overrides, the OpenStreetMap file, the
  registers): 819 outlines (534 base, 285 review; 7 revised), 188 held, 135 trading sites, 2 merged (aliases 71); 805
  outlines keep 0.9.1's counting area.
- People: residents within 5 km run again from production for the 24 outlines added or changed (population month 2026-10;
  190 subdistricts compared with the register, 0 differ; without ferries, D-19), the context map for the same 24; the other
  795 keep 0.9.1's residents, and every file counts its places again (1c15945's centres within reach, the visit map,
  the levels among the 395). Character (819, matches the people files), around (819 rings; 505 centres, 510 near
  pairs), profile (price level in 473 of 819), logos (819 shards).
- `npm test` 253 / 253; `npm run check:lds` against LDS 0.9.7 (`d3085cbc…`) 145 ok, 0 failed.

## Release 0.9.1 — live (2026-11-29)

- Merged as pull request #62, merge commit `1509715`, 05:05.
- GitHub Pages: deployment 8136308852 of `1509715`, success 05:05:55. `npm run verify:live` against a manifest made at
  `1509715` (4,235 files): 4,150 ok, 0 failed.
- Cloudflare: run 46195290087 (workflow_dispatch, publish, 05:10–05:11): Commercial District at `1509715`, 15,909 files,
  release SHA-256 `5afa9c13…`; the family check passed staged and live (19 demos, shell 0.6.6); 120 / 120 live checks.
- Playwright Chromium on the live GitHub Pages site: Thai at 1,440 × 900 and English at 393 × 740 — ตลาดตาคลี–สถานีบ้านตาคลี
  (new in r02), ปุณณวิถี and สยาม: cache tag `20261129-r3`, release 0.9.1, the rule's words “(ไม่นับเรือข้ามฟาก)” / “ferries not
  counted”, สยาม's cinemas and theatres 6, sections 370 / 365 px, `#panel` not scrolling sideways, English harvest empty, no
  page error (the basemap cannot load from this sandbox; the panel reads without it).
- Not verified by Claude: citymeter.pages.dev in the owner's Chrome (the extension could not reach his computer from 04:10;
  this sandbox's network refuses that host), Safari, a real phone.
- The methods tab (AGENTS.md 0.8.2), 29 Nov 09:4x, once the owner's Chrome was back (the 0.9.0 instruction the other session
  had typed was no longer in the composer, so one instruction covered 0.9.0 and 0.9.1): ChatGPT brought
  `30_DEMO_DATAVIZ_METHODS` to 0.9.1 · `1509715` — 16 rows changed, DV-27 «ใครคือคนหลักของย่าน» and DV-28 «ระดับราคาในย่าน»
  added (rows 28–29), DV-09, DV-15 and DV-21 kept and marked retired in 0.9.0; A1:T29 read back, 580 cells, SHA-256
  `ad48bddc…`. Claude read it back from an export of the registry at 09:57: 28 rows, 14 naming `1509715` and 14 `7d6f165`,
  the last change 0.9.1 on 14 rows and 0.9.0 on 4; `00_README` B133 names 0.9.1 (commit `1509715`). Its notes, to fix in the
  next release: §2g's held paragraph still counts 283; the alike list says «คล้ายทั้งสามด้าน» where a pair without a price
  level is alike on two; «ใครคือคนหลักของย่าน»'s provenance line calls the weeks «อนุมาน» where §22 and the cards call them a
  hypothesis, and its words say «มากกว่า 80%» where «ชัดมาก» starts at 80; the price level names no date for the lodging
  prices it reads.

## Release 0.9.1 — 29 พ.ย. 2569: the review's r02, the registers of 04:20 and no ferries

What the owner asked for is in `AGENTS.md` (0.9.1) and `DATA_METHOD.md` §2g, §17, §20: 01:29 item 3 confirms all 168 draft recommendations in the sheet, item 2 allowed on the cinema register's host links, and exclude boats (D-19). Built on 0.9.0 (#59,
#60), which another session released while this one had built the same data on 0.8.2 (#61, closed unmerged).

- Review r02: `02-CityMETER__commercialdistrict-national-review__v2__2026-11-29.zip` from Drive, SHA-256 `368cc8df…`, every file
  of its `SHA256SUMS.txt` checked; `national-commercial-district-review.geojson` `e62ac46e…` (1,001 features, 811 served).
- Registers: the 18 masters exported from Drive at 04:20 and built with 0.9.0's `scripts/build-registry-points.py`: cinemas and
  theatres 237 of 358 (64 own, 173 at a centre's point; 63 provinces, 74 inside 61 outlines), nail salons 50 of 132, the 16
  others with the inside counts of 0.9.0 in every outline.
- Data: the delivered build (`--base`, r02 with `--review-prior` r01 `7d329907…`, the owner's overrides, the OpenStreetMap file,
  the registers): 811 outlines, 190 held, 137 trading sites; the 718 outlines of 0.9.0 byte for byte; against 0.9.0 their rows
  differ only where cinemas (545) and nail salons (12) count, and in the ranks, highlights and pairs that follow.
- D-19 without ferries, from the rivers cache of `thailand-261124.osm.pbf` (`62b496bf…`): residents within 5 km run again from
  production (population month 2026-10; 988 subdistricts compared with the register, 0 differ) for 219 outlines — the 132 with
  a ferry crossing within 5.3 km and the 93 new; the 87 new ones without a ferry give the same figures and cells as the run
  with ferries. The people build took the 592 others from 0.9.0 after its check that none has a ferry within reach (it stops
  on ปุณณวิถี when that one is left out). Context of the round maps for all 811: the 718 equal to their people files'.
  ปุณณวิถี within 5 km: 434,994 residents (451,583 with the ferries), no crossing drawn.
- `data/around.json` without ferries: 24,119 figure pairs; 245 of 23,056 (cinemas and nail aside) differ from the build with
  ferries, in 27 neighbourhoods. `data/profile.json` with the river rule: a price level for 465 of 811, 493 alike lists.
- Figures that moved (tests updated): count highlights 810, 644 shared by at least 3; 397 without a highlight; highlights
  1,059 in the build's rule, 944 on the page, 414 neighbourhoods with one; centres inside 186, near 441; luxury points inside
  249 of 345; the neighbourhoods' share of Thailand's area 0.07 %; the screen's codes drawn by the review 43, without an outline
  45; lodging codes without an outline 39.
- `npm test` 253 / 253 · `check:lds` (LDS 0.9.7 `d3085cbc…`) 145 ok.

## Release 0.9.0 — live (2026-11-29)

What the owner asked for is in `AGENTS.md` (0.9.0) and `DATA_METHOD.md` §22: 00:41, five items; his answers
exclude boats and «ตรวจผ่านแล้ว publish เลย (แนะนำ)».

- Built on 0.8.2 (#58, released by another session while this one was being built): the recount of the 18 registers on
  0.8.2's exact outlines reproduced all 10,306 demo-dataset counts; cinemas 0 → 4 and nail salons 49 → 51 placed, every
  other count equal. `data/around.json`: 0.8.2's build, cinema and nail patched (`meta.patch`); the other 16 registers'
  new exports give 8,857 of 8,857 straight figures equal and 39 lower only by the river rule. `data/profile.json`: a price
  level for 427 of 718, 444 alike lists; leads checked on สยาม, สีลม, สำเพ็ง, ข้าวสาร, อโศก, ศิริราช.
- `npm test` 253 / 253. Local walk (Playwright Chromium, map library from the pinned npm package): Thai and English at
  1,440 px and 393 px, `#panel` not scrolling sideways, no fingerprint cell or matrix, the English harvest empty.
- Merged as pull request #59, merge commit `7d6f165`. GitHub Pages: deployment 8134617660, success 19:38:33 UTC (02:38
  ICT). `npm run verify:live` against a manifest made at `7d6f165` (3,861 files): 3,776 ok, 0 failed.
- Cloudflare: run 46182626621 (workflow_dispatch, publish) success 19:44:12 UTC. citymeter.pages.dev in the owner's Chrome
  at 1,710 px, ศูนย์ฯ สิริกิติ์–พระราม 4: cache tag `20261129-r2`, the head reads «ระดับราคาในย่าน สูง 83/100» and three people,
  «ใครคือคนหลักของย่าน» and «ย่านที่คล้ายกัน» present, no fingerprint cell, `#panel` not scrolling sideways.
- montri-th.github.io at 393 × 852 (Playwright Chromium): สำเพ็ง (Thai) and สยาม (English) — tag `20261129-r2`, no sideways
  scroll in the panel or any section, no fingerprint or matrix, English harvest empty, no page error (the basemap cannot
  load from this sandbox; the panel reads without it).
- Not done in this session: (1) the methods tab `30_DEMO_DATAVIZ_METHODS` — the instruction for 0.9.0 (DV-09, DV-15 and
  DV-21 retired; DV-12, DV-17, DV-20, DV-22, DV-23 and DV-25 changed; DV-27 and DV-28 new) is typed in the ChatGPT chat of
  Project 02 CityMETER «เขียนแท็บวิธีทำ Dataviz», not sent: this session's guard refused to send a message on the owner's
  behalf, so the owner sends it (or a session allowed to); the tab still names 0.8.2 until then. (2) D-19, ferries no
  longer counted: needs the rivers cache from the OpenStreetMap file of D-14, which this session could not reach.
- Not verified by Claude: Safari, a real phone.

## Release 0.8.2 — live (2026-11-29)

- Merged on the owner's words of 01:29: pull request #58, merge commit `4bbe09a`, 02:25.
- GitHub Pages: deployment 8134483312 of `4bbe09a`, success 02:26:29. `npm run verify:live` against a manifest made at
  `4bbe09a` (3,858 files): 3,775 ok, 0 failed.
- Cloudflare: run 46181538293 (workflow_dispatch, publish, 02:30–02:31): Commercial District at `4bbe09a`, 15,532 files,
  release SHA-256 `b01ac6cd…`; the family check passed staged and live (19 demos, shell 0.6.6); 120 / 120 live checks.
- citymeter.pages.dev in the owner's Chrome (desktop, ตลาดโรงเกลือ–บ้านคลองลึก with คลองสาน–ไอคอนสยาม in the comparison):
  cache tag `20261129-r1`, the panel naming release 0.8.2, the outline drawn at 5,626 ไร่ “ปรับเพิ่ม 24 พ.ย. 2569”, the last
  line counting 36 CityMETER datasets and naming OpenStreetMap (Geofabrik 24 พ.ย. 2569), the comparison's own line; English:
  `__citymeterI18n.missing` empty; no console error after a reload; `#panel` not scrolling sideways.
- Playwright Chromium on the live GitHub Pages site at 393 × 740: sections 365 px, `#panel` not scrolling sideways, the
  comparison's line 373 px wide and on screen, no page error.
- The methods tab (AGENTS.md 0.8.2, the standing rule): ChatGPT brought the registry's `30_DEMO_DATAVIZ_METHODS` to 0.8.2 ·
  `4bbe09a` (64 cells in 14 rows; A1:T27 read back, SHA-256 `b7c1022c…`; `00_README` B133); Claude read it back from an
  export of the registry: 14 rows name `4bbe09a`, all 26 dated 2026-11-29. Its two remaining notes — §14's fingerprint
  paragraph still counting 16 datasets, and the spending section's line naming OpenStreetMap without the extract's day —
  concern views 0.9.0 took off the panel (the fingerprint, and «ใคร ใช้จ่ายกับอะไร» for «ใครคือคนหลักของย่าน»).
- Not verified by Claude: Safari, a real phone.

## Release 0.8.2 — 29 พ.ย. 2569: the owner's outline choice, OpenStreetMap named, the comparison's provenance

What the owner asked for is in `AGENTS.md` (0.8.2) and `DATA_METHOD.md` §2g: 01:29 item 1 sets Khlong San Icon at 426 rai and Rong Kluea Market at 5,626 rai, and the methods tab with its standing rule.

- Data: `scripts/build-data.py` in the delivered mode with `--review-overrides amendments/review-overrides-2026-11-29.json`
  and `--osm-file thailand-261124.osm.pbf` (SHA-256 `62b496bf…`, the file both OpenStreetMap datasets were counted from):
  718 outlines, 6 `revised`; ตลาดโรงเกลือ–บ้านคลองลึก 5,626 ไร่ with `amended` 2026-11-24, every dataset count it held in
  0.7.10 equal; the records, the outlines and the private members file byte for byte the build without `--osm-file`, which
  only adds `meta.osm` and the two datasets' `source.osm` and `dates.asOf` (2026-11-24).
- People: rebuilt with the 0.7.10 people file reused for ตลาดโรงเกลือ (its `map` equal, its inside counts equal but for the
  0.8.0 datasets it lacked); the 683 other files differ only in `p`, the percentiles among the peers, which one changed
  member moves. Character, logos and «รอบย่านนี้» rebuilt for the release.
- Figures that moved with the outline (tests updated): highlights 966 in the build's rule (962), 877 on the page (873), 371
  neighbourhoods with one (370); count highlights 748 (745), 584 shared by at least 3 (581); 347 without a highlight (348);
  the neighbourhoods' share of Thailand's area 0.063 % (0.062 %).
- Provenance: `tests/provenance-osm.test.js` — the comparison ends with one line of four parts; every neighbourhood's last line
  counts 36 CityMETER datasets and names OpenStreetMap (Geofabrik 24 พ.ย. 2569); the surroundings line names it where the
  province holds parks or places of worship; a lens on either names OpenStreetMap, never “CityMETER Parks”.

## Release 0.8.1 — live (2026-11-28)

- Merged as the fix of the 0.8.0 publish the owner asked for (19:36): pull request #56, merge commit `9715d2c`, 22:50.
- GitHub Pages: deployment 8131819460 of `9715d2c`, success 22:50:52. `npm run verify:live` against a manifest made at
  `9715d2c` (3,856 files): 3,774 ok, 0 failed.
- Cloudflare: run 46162335138 (workflow_dispatch, publish, to 22:55): Commercial District at `9715d2c`, 15,532 files, release
  SHA-256 `d6496fd5…`; the family check passed staged and live (19 demos, shell 0.6.6); 120 / 120 live checks.
- citymeter.pages.dev in the owner's Chrome at 1,440 × 900, สิริกิติ์–พระราม 4: cache tag `20261128-r2`, the panel naming
  release 0.8.1, `#panel` 439 px wide with nothing to scroll sideways, sections 407 px, the fingerprint in wrapped rows.
- Playwright Chromium on the live GitHub Pages site at 393 × 740 with the sheet full: สิริกิติ์–พระราม 4 (Thai), สยาม
  (English) and the overview — sections 365 px, `#panel` not scrolling sideways, no page error (the basemap cannot load
  from this sandbox; the panel reads without it).
- Not verified by Claude: Safari, a real phone.

## Release 0.8.1 — 28 พ.ย. 2569: the panel no wider than itself

Found on the live site right after the 0.8.0 publish (Playwright Chromium on montri-th.github.io at 393 × 740 with the
sheet full, and the desktop panel): with 38 datasets the Location row of fingerprint cells (24 cells, 473 px) and the
matrix (38 columns, 630 px, its headers' screen-reader words positioned outside its scroll wrap) made `#panel` scroll
sideways, cutting the right edge of every section. Fix: one panel column `minmax(0, 1fr)`, wrapping fingerprint rows,
`.mx-wrap` positioned. Checked locally at 393 × 740 and 1,440 × 900 (สิริกิติ์–พระราม 4, สยาม in English, the overview):
sections 365 / 370 px, `#panel` not scrolling sideways, no page error; the overview's `mix-row` keeps its 4 px hover bleed by
design. `tests/panel-width.test.js` holds the CSS.

## Release 0.8.0 — live (2026-11-28)

- Merged on the owner's word of 19:36 (publish the Commercial District demo): pull request #55,
  merge commit `b76cbf4`, 22:27.
- GitHub Pages: deployment 8131549707 of `b76cbf4`, success 22:27:59. `npm run verify:live` against a manifest made at
  `b76cbf4` (3,855 files): 3,774 ok, 0 failed.
- Cloudflare: run 46160359124 (workflow_dispatch, publish, 22:32–22:33): Commercial District at `b76cbf4`, 15,532 files,
  release SHA-256 `dc49c1ae…`; the family check passed staged and live (19 demos, shell 0.6.6); 120 / 120 live checks.
- citymeter.pages.dev in the owner's Chrome at 1,440 × 900, สิริกิติ์–พระราม 4: cache tag `20261128-r1`, the panel naming
  release 0.8.0, «ใคร ใช้จ่ายกับอะไร และเมื่อไร» present, the green row “สวนสาธารณะราว 489 ไร่ … สวนป่าเบญจกิติ · สวนเบญจกิติ ·
  อุทยานเบญจสิริ”, the history row “ศาสนสถาน 9 แห่ง …”; English: `__citymeterI18n.missing` empty; no console error. The
  window could not be narrowed to 393 px in his Chrome; the phone check ran in Playwright (above, 0.8.1).
- Not verified by Claude: Safari, a real phone.

## Release 0.8.0 — 28 พ.ย. 2569: the registry's national review, 38 datasets and «ใคร ใช้จ่ายกับอะไร และเมื่อไร»

What the owner asked for is in `AGENTS.md` (0.8.0) and `DATA_METHOD.md` §2g, §20, §21: 19:36 the update and publish,
20:00 the codes still without an outline (to ChatGPT), 20:12 parks and the 44 datasets, 21:21 the registers' readiness (to
ChatGPT) and “ได้” on downloading the temple register's tab.

Checked before the merge (local, not proof of the live site):

- `npm test`: 241 / 241. `npm run check:lds -- --lds Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…`): 145 ok, 0 failed.
- Outlines: the review set `national-commercial-district-review.geojson` (`7d329907…`); 718 served (534 of 0.7.10, 184 new,
  7 redrawn), 283 held (135 owner review · 38 without an outline · 110 gated), 124 trading sites without peers; codes
  1,012 = 1,001 principal + 10 collections + 1 removed; the commercial screen's 228 = 139 drawn + 21 drawn by the review + 67
  names + 1 removed. The 534 rows of 0.7.10 keep their counts of the 16 old datasets; their outlines are byte for byte the
  base's except the 7 redrawn.
- Counted-only datasets: `scripts/build-registry-points.py` run again with `--worklist` gave the 18 point files byte for
  byte (Shopping Center venues of `3711e6e`); parks 150,267 squares (ไร่) from `thailand-261124.osm.pbf` (`62b496bf…`);
  places of worship 25,611 (`scripts/build-worship.py`, deterministic: two runs byte-identical); the temple register's tab
  `01_PLACES` downloaded through the owner's Chrome on his approval to download the temple register (53,045 rows, `7da6b760…`, no point in any row), kept
  outside the repository.
- People: residents run for the 191 new or redrawn neighbourhoods (`--reach 5000`, 191 · population month 2026-10); the
  people build reuses 0.7.10's residents and context for the other 527 (`--previous`, `--recompute`), whose files changed
  only by the counts of Housing Estate and Tourism and by levels shifted with the 7 redrawn outlines of the reference
  set. `data/character.json` matches the people files (`--check`). Logos rebuilt for 718 shards (481 with a logo, 466 files).
- Conflict reported to the owner: three outlines his rule drew on 24 Nov (ตลาดศาลเจ้า–ตีเหล็ก–วัดไทร, คลองสาน–ไอคอนสยาม,
  ตลาดโรงเกลือ–บ้านคลองลึก) are the review's on the page; restoring an amendment waits for his word.
- Briefs sent to ChatGPT in the owner's Chrome (project 02 CityMETER): the 283 codes (20:0x) and the registers' readiness
  (21:39, `02-CityMETER__research-master-data-readiness-chatgpt-brief__v1__2026-11-28.md` in the owner's Drive, with its
  worklist and the temple–OSM candidate list; none of them in this repository).

## Release 0.7.10 — live (2026-11-27)

- Merged on the owner's word (19:13: approved merging and publishing): pull request #53, merge commit `63898cf`, 19:14.
- GitHub Pages: deployment 8109495662 of `63898cf`, success at 19:15. `npm run verify:live` against a manifest made at
  `63898cf` (3,107 files, 55,991,051 bytes): 3,027 ok, 2 failed — `assets/logos/6a08fb0728fec98e1151.svg` and
  `data/people/CMN-TH-D8434E6568.json` answered 503; fetched again at 19:20 both answered 200 with the manifest's bytes
  (files this release did not change).
- Cloudflare: run 45997114412 (workflow_dispatch, publish, 19:15–19:16): 19 sources from their latest GitHub Pages
  deployments, Commercial District at `63898cf`, 14,779 files, release SHA-256 `dd47ac56…`; the family check passed
  before upload and live; 120 / 120 live checks.
- Claude in Chrome did not answer two calls after the publish, so citymeter.pages.dev was not walked in the owner's
  Chrome. In its place, Playwright Chromium on the live GitHub Pages site (montri-th.github.io/commercialdistrict) at
  19:21–19:22, ปุณณวิถี, cache tag `20261127-r8`, the panel naming release 0.7.10 — Thai and English at 1,440 × 900 and
  Thai at 393 × 740 with the sheet full: the sections in the order of the release record, the triangle 300 × 259 px with
  no url(#…), corners 88 · 82 · 67 (อยู่ · เที่ยว · ค้าขาย / Live · Visit · Trade), 168 cells, the busiest line จ.–พฤ.
  17:00–18:00, 19:00–20:00 น. · ศ. 17:00–20:00 น., the workers' rule ปานกลาง / moderate with 7 places, the provenance's
  words of the fix, no page error, no horizontal overflow, `__citymeterI18n.missing` empty.
- Not verified by Claude: citymeter.pages.dev in a browser (its deploy's live checks only), Safari, a real phone.
- The owner, 23:40: now viewable, approved to merge immediately — read by Claude as his check on his iPhone of the link sent
  after the publish (ปุณณวิถี on citymeter.pages.dev, 0.7.10 with the 0.7.9 round map): the page shows. Owner-stated;
  Claude did not see the phone, and which views he opened is not recorded.

## Release 0.7.10 — 27 พ.ย. 2569: «ความเป็นย่าน» and «ช่วงไหนน่าจะคึก»

The owner's words: 18:04 แผงข้างยังไม่มีแผนภาพความร้อนรายวันและชั่วโมงแบบ 7×24; 18:05 ขอวิธีปรับกราฟ XY ให้สื่อ 3 แกน ทั้งความน่าอยู่ ความน่าเที่ยว และความน่าค้าขาย; his answers to Claude's three questions, received by 18:23:
option 1 styled like Shopping Center (D-V10), use residents, visitors, and centres and markets (D-V11),
use a tiered triangle (D-V12). Method: `DATA_METHOD.md` §18–§19.

- New: `js/character.js` (the triangle under the tiles), `js/daypart.js` (the 7 × 24 hypothesis after the topic rows),
  `scripts/build-character.py` → `data/character.json` (534 neighbourhoods, 88,472 bytes, SHA-256 `b5e9f480b48b2bac…`;
  `--check` matches the people files); both modules in the import map; their styles at the end of `styles.css`.
- `npm test`: 241 of 241 pass (0.7.9's 233 and the 8 of `tests/character.test.js` and `tests/daypart.test.js`). LDS parity
  (`check:lds`, LDS 0.9.7 `d3085cbc…`): 145 ok, 0 failed. `data/around.json` and `data/people/meta.json` differ from main
  only in the release field.
- The figures of this release, from `data/character.json` at 1 km (534 drawn): ครบสามด้าน 136 · อยู่ + เที่ยว 15 · อยู่ +
  ค้าขาย 49 · เที่ยว + ค้าขาย 19 · ย่านอยู่ 46 · ย่านเที่ยว 42 · ย่านค้าขาย 24 · เบาบาง 203; inside the outline 8 have no
  triangle (7 without a building of Building V4, 1 without a figure of overnight visitors). The 534 grids hold 45 different
  busiest-of-the-week lines; their 89,712 cells read levels 1–5 as 33,759 · 15,602 · 19,221 · 16,137 · 4,993.
- The page served locally (Playwright Chromium; ปุณณวิถี at 1 km; 393 × 740 with the sheet expanded and 1,440 × 900, light
  and dark): the sections in the order «ใครอยู่ตรงนี้» → «ความเป็นย่าน» → the round map → น่าอยู่ · น่าเที่ยว · น่าค้าขาย →
  «ช่วงไหนน่าจะคึก»; the triangle 300 × 259 px with no url(#…), its corners อยู่ 88 · เที่ยว 82 · ค้าขาย 67 as the tiles print,
  “ครบสามด้าน” with 136 of 534, five nearest; 168 cells, the busiest line จ.–พฤ. 17:00–18:00, 19:00–20:00 น. · ศ.
  17:00–20:00 น.; no
  horizontal overflow, no page error. English (`lang=en`), three neighbourhoods at inside, 1 and 5 km with every fold open:
  `__citymeterI18n.missing` empty.
- Preview of `d72dcd2` (Cloudflare preview deployment, run 45993131657, 120 / 120 checks), walked in Chrome in Thai and
  English at desktop and in a 393 × 740 frame of the same origin: both blocks as above. It found two wordings that said
  more than the method, fixed in the next commit: the fold called 3–9 places of a kind แรง and 1–2 ปานกลาง (the steps
  0.66 and 0.33 sat on the words' cut points), so the steps are now a quarter, half and the whole shift (เล็กน้อย ·
  ปานกลาง · no word, `tests/daypart.test.js` holds the three words); and the provenance line said “กฎแบบหน้าศูนย์การค้า”,
  now “หน้าตาแบบหน้าศูนย์การค้า ใช้กฎของหน้านี้เอง”. The figures above are after the fix.
- Not verified before the merge: the live site (above), Safari and a real phone.
- The roadmap's V7-08 moves to 0.7.11.

## Release 0.7.9 — live (2026-11-27)

- Merged on the owner's choice «แก้แบบกันไว้ก่อนเลย» (its option ended with his test on his iPhone once live): pull
  request #51, merge commit `7637696`, 16:54.
- GitHub Pages: deployment 8106814514 of `7637696`, success at 16:55. `npm run verify:live` against a manifest made at
  `7637696` (3,101 files, 55,797,044 bytes): 3,025 ok, 1 failed — `data/records/CMN-TH-F2FFCDDB3B.json` answered 503;
  fetched again at 17:00 it answered 200 with the manifest's bytes (a file of 0.1.3, unchanged since).
- Cloudflare: run 45977726994 (workflow_dispatch, publish, 16:55–16:56): 19 sources from their latest GitHub Pages
  deployments, Commercial District at `7637696`, 14,774 files, release SHA-256 `f2d0e3e7…`; the family check passed
  before upload and live; 120 / 120 live checks.
- Claude in Chrome on citymeter.pages.dev, cache tag `20261127-r7`, his Chrome at 1,710 px in dark: โขงเจียม–ภู่กำชัย–
  แก้วประดิษฐ์ in Thai — the panel names release 0.7.9, the map carries no url(#…), its frame's fill equals the panel's
  background, the hatch in the map and in the key; ปุณณวิถี at 5 km in English — the same, the key's words “Across the
  river …”, `__citymeterI18n.missing` empty; ปุณณวิถี at 5 km in Thai in a 393 × 740 frame of the same origin with the
  sheet expanded — the map 361 × 369 px, the same checks, no horizontal overflow.
- Not verified: Safari, a real iPhone. The owner's test on his phone is the check; he was asked after the publish.
  His answer came after 0.7.10 went live (23:40, in that release's live record).

## Release 0.7.9 — 27 พ.ย. 2569: the round map without url(#…) references

The owner's words: 16:10 check the missing heatmap on mobile Safari on the live site; he chose
«แก้แบบกันไว้ก่อนเลย» in Claude's question (the option: the map stops depending on clip-path and pattern referenced
through url(#…), he tries it on his iPhone once it is live, and this may not be the cause).

- Before the change, on citymeter.pages.dev (0.7.8) in Claude in Chrome: at 393 px the map draws once the sheet is
  expanded; at rest the sheet hides the section, by design. Cause in Safari not confirmed. Hypotheses: the clip past the
  5 km line and the hatch were url(#…) references, which can stop resolving after a page rewrites its address (this page
  calls history.replaceState right after drawing the panel); the inline map had a viewBox but no width or height.
- `js/people.js`: no `<defs>`, `<clipPath>` or `<pattern>`; a frame (`.pm-frame`, a rectangle round the map with the
  5 km line as its hole, `fill-rule="evenodd"`) in the panel's paper `--surface-card` covers what lies past the line,
  over the cells and the context, under the lines; the hatch of 0.7.5 drawn as its 45° lines square by square
  (`hatchSquare`), the same lines as the pattern (4.2 units apart on the map, 3 in the key); `width` and `height` equal
  to the viewBox; `fitMapNames` takes a failing `isPointInFill` as “not on the outline”. `styles.css`: `.pm-frame`, and
  the hatch's stroke moves to `.pm-cross-out`.
- `npm test`: 233 of 233 pass (0.7.8's 230 and the 3 of `tests/round-map-refs.test.js`, which draws 2,961 maps — every
  tab with data of the 534 neighbourhoods at 5 km, and in · 1 km · 5 km for the 227 with a crossing — none with a
  reference, 1,716 of them hatched, every crossed-out cell hatched). LDS parity (`check:lds`, LDS 0.9.7 `d3085cbc…`):
  145 ok, 0 failed. `data/around.json` and `data/people/meta.json` differ from main only in the release field.
- Old against new in headless Chromium (Playwright; main's markup with main's CSS, this tree's with its own; 9 maps, light
  and dark, at 2×): the same size; pixels apart by more than 24 levels 0 to 0.43 % of a map, all on the hatch lines,
  none along the 5 km line.
- The page served locally (Playwright Chromium; โขงเจียม–ภู่กำชัย–แก้วประดิษฐ์, อุบลราชธานี, at 1 km; 393 × 740 with
  the sheet expanded and 1,440 × 900, light and dark): no url(#…) in the section; the map 365 × 350 px on the phone and
  370 × 355 on desktop; the frame's fill equal to the panel's background (rgb(252, 252, 250) light, rgb(32, 41, 45)
  dark); the hatch in the map and in the key; no page error (only the outside requests the container cannot reach).
- Preview: deploy run 45977210851 (16:51–16:52, Commercial District at `8690169` as the override): family check pass,
  120 / 120 live checks on preview.citymeter.pages.dev. There, in the owner's Chrome (1,710 px, and a 393 × 740 frame of
  the same origin in dark with the sheet expanded): cache tag `20261127-r7`, no url(#…) in the map's section, the frame's
  fill equal to the panel's background, the hatch in the map and in the key, no horizontal overflow.
- Not verified: Safari or any WebKit (not installable here), a real iPhone. The owner's test on his iPhone is the check.
- The roadmap's V7-08 moves to 0.7.10.

## Release 0.7.8 — live (2026-11-27)

- Merged on the owner's word of that morning (the option he chose: «ส่งต่อแชท 0.7.x (แนะนำ)», whose text ended review and publish after handoff): pull request #49, merge commit `a3c68ea`, 14:17.
- Preview first: deploy run 45956822440 (14:12–14:13, Commercial District at `c31e367` as the override): family check pass
  (hub 19, shell 0.6.6), 120 / 120 live checks on preview.citymeter.pages.dev. There, in the owner's Chrome: ตลาดแม่กลอง
  (cut to 1 km) in Thai on desktop — the outline words “ตัดเหลือในวง 1 กม. จากจุดอ้างอิง ตามที่เจ้าของติ๊ก 27 พ.ย. 2569”,
  «ใครอยู่ตรงนี้» at 1 km with the line “อีกฝั่งแม่น้ำแม่กลอง 16% … วัดระยะผ่าน เรือข้ามฟาก (90 ม.)”, the residents map; ย่านตลาดไท
  in English, `__citymeterI18n.missing` empty; CMN-TH-33E737E0D0 in the address opens no neighbourhood and “พหลโยธิน 94”
  finds none; ชุมชนตลาดขลุง in a 393 × 740 frame of the same origin at 5 km, no horizontal overflow.
- GitHub Pages: deployment 8104116604 of `a3c68ea`, success at 14:18. `npm run verify:live` against a manifest made at
  `a3c68ea` (3,100 files, 55,782,097 bytes): 3,025 ok, 1 failed — `assets/logos/91824921ae70b5430943.svg` answered 503;
  fetched again it answered 200 with the manifest's bytes (a logo of 0.5.0, unchanged since).
- Cloudflare: run 45957892276 (workflow_dispatch, publish, 14:21–14:22): 19 sources from their latest GitHub Pages
  deployments, Commercial District at `a3c68ea`, 14,774 files, release SHA-256 `41e895ca…`; the family check passed before
  upload and live (hub 19, shell 0.6.6); 120 / 120 live checks.
- Claude in Chrome on citymeter.pages.dev, cache tag `20261127-r6`: ชุมชนตลาดบ้านนา (cut to 1 km) in Thai on desktop — the
  outline words with the owner's tick, «ใครอยู่ตรงนี้ รุ่น 0.7.8», about 11,000 residents within 1 km, level 43/100;
  ย่านตลาดไท in English in a 393 × 740 frame of the same origin at 5 km — about 180,000 living here, level 75/100,
  `__citymeterI18n.missing` empty, no horizontal overflow.
- Not verified: a real phone (393 px was a frame in desktop Chrome), browsers other than Chrome.

## Release 0.7.8 — 27 พ.ย. 2569: the owner's ticks on the commercial screen's outlines

The owner's words: 10:44 item 1 corrected in yellow cells, 2 accepted, 3 revise, 4 delete, on Claude's four questions of 26 Nov
(`amendments/outline-new-choices-2026-11-27.json`, `owner.asked_th`); then, on Claude's questions that morning, «ส่งต่อแชท
0.7.x (แนะนำ)» (the session that built 0.7.4–0.7.6 rebuilds «รอบย่านนี้», the logos and «ใครอยู่ตรงนี้» with its caches),
«บันทึกช่อง «พี่ตัดสิน» (แนะนำ)» and, the column taking four words only, «เลือก «ไม่ใช่ย่าน» (แนะนำ)». Method: `DATA_METHOD.md` §2f.

### The sheets (his Chrome, read back)

- Tick sheet `02-CityMETER__outline-rule-screen-check__v1__2026-11-26`, tab «ติ๊กขอบ V4 (0.6.1)», read at 10:55: 66 rows,
  column «พี่ตัดสิน» “ตามข้อเสนอ” × 65 and remove it because it does not qualify as a commercial district × 1 (CMN-TH-33E737E0D0); the rows as read hash to
  `13f3f9c5…` (`sheet.readBack` of the ticks file).
- Registry, tab 05_REVIEW_QUEUE (“3 แก้”), 11:01: the row whose รหัสกลางที่รับ is CMN-TH-BAFFB5235F (checked in the row first):
  «จุดอ้างอิงย่าน» set to the OpenStreetMap point of ตลาดไท its outline starts from, «หมายเหตุ» a dated note with the old
  point (in the sheet only); read back, both cells as written, the rows above and below as in the export of 26 Nov.
- Registry, tab 05_REVIEW_QUEUE, about 11:55: the row of CMN-TH-33E737E0D0 (checked first): «พี่ตัดสิน» = «ไม่ใช่ย่าน» (his
  free words were refused by the column's list, nothing written, nothing spilled; the list itself not touched), his words
  and the date added at the end of «หมายเหตุ» (read back: the old note plus the new words, character for character); the
  notes of the rows above and below equal the export of 26 Nov (SHA-256 of both).

### Outlines and data (container, 27 Nov)

- `scripts/rule-outlines.py ticks` on `outline-new-2026-11-26-r2.geojson` (`e3430b30…`): use 13 · trimArms 11 · cut1km 41 ·
  remove 1; 139 outlines, every one applied, each holding its point; cut ones 992 m and trimmed ones at most 985 m from
  their 8 m seeds; the 74 of 0.6.1 unchanged. → `outline-new-2026-11-27-r3.geojson` (`769688ec…`), ticks file `ff7fe52a…`.
- `scripts/build-data.py` with the inputs of 0.6.1 (registry export of 26 Nov `3b9cabbd…`, the bundle, the 16 clones at
  the same commits) and `--screen` r3: 534 outlines (screen 139 drawn, 88 without an outline, 1 removed, none held or
  waiting); 14,513 records inside; 65 new records shards, the 469 others byte for byte unchanged, `data/boundaries.geojson`
  only grows by the 65. The same command with the r2 file gave main's `data/neighborhoods.json` again except `builtOn`,
  and main's `data/boundaries.geojson` and records byte for byte.
- `js/model.js#fixed` now rounds as Python's `round` (ties to even): the first exact tie of the data, 1 − 24/128, read
  0.813 on the page and 0.812 in the file. Checked on 326,407 values against Python: no difference.
- `npm test` before the rebuild of the people files: the tests of the outlines, the screen and the data pass; the 22 that
  read `data/around.json`, `data/rings/`, `data/logos/` and `data/people/` wait for them.

### «รอบย่านนี้», the logos and «ใครอยู่ตรงนี้» (the 0.7.x session, merged here)

- Built from `6cf2e28` in the session that made 0.7.4–0.7.6 (session_012D2wn48aQKvsMjMiuv91Wt), branch
  `release-0.7.7-people` (`f6666fc`, 13:48), on this release's prompt: around (`--crossing`), logos, residents
  (`--reach 5000 --crossing`), context maps and people, with the river cache of `thailand-261124.osm.pbf` (`62b496bf…`;
  cache `cd1e1442…`, as in 0.7.5). Added: 65 rings, 65 logo shards, 65 people files, one logo image (a Restaurant brand
  mark); rebuilt: `data/around.json`, `data/logos-report.json`, `data/people/meta.json`; pinned numbers in
  `tests/around.test.js` and `tests/logos.test.js`. Merged here in `dead6c4`.
- Where it went beside the prompt (its report, relayed by the owner at 13:56): the Shopping Center model of
  «ใครอยู่ตรงนี้» is `scripts/build-visitors-map.py` as main's meta records it (`e2218957…`), not the file at `dfcc6cd`
  (`dd9d0f9f…`) that `build-around.py` checks by its pin — 0.7.6 was built with the first, the second would change the
  model's figures; the pin did not move and Shopping Center 0.13.0 was not used. The context maps take their frames from
  the people files, which the 65 did not have: a first people build with the context of 0.7.6 gave the frames, the
  context was then drawn for all 534, then the final people build; the result is the prompt's order. Its OpenStreetMap
  cache and residents output stay outside the repository, in its container.
- Figures (Observed fact, from the files; main in brackets): residents for 534 outlines from 74,280 requests (59,219) over
  2,500 subdistricts (2,106), 8,044,674 buildings (7,213,960) of which 644 from parts (638), month 2026-10, the register's
  total equal to `popCount` in all 2,499 compared; within 5 km the fewest 41, the median 48,609.5 (60,830), the most
  1,010,475, the 65 new ones 8,986–179,961, each with residents inside. Across a river: 227 maps with land across (208),
  207 people files with a figure through the crossings (189), 195 dataset figures of `data/around.json` moved (178).
  Context maps with a main road 488 (423), rail 252 (234), stations 196 (189), a river 485 (428), water 508 (445), the sea
  136 (127). Logos: 3,700 of the 14,513 records inside (3,353 of 13,407), 166 of the 544 centre names around (166 of
  543), 459 files, no SHA-256 issue. Around: 534 rows, three centres added to its list (one inside a new outline, two
  nearest to one); the reference set of D-8 unchanged (395, `d9ae2a5b…`), 139 ranked against it.

### Checks on the merged tree (container, 27 Nov)

- The 469 against main `55187e2`: `data/rings/`, `data/logos/` and `data/people/` 469 of 469 byte for byte (git blob
  ids); `data/around.json` rows 469 of 469 equal, main's centres and their `byVenue` entries equal; in
  `data/people/meta.json` the frames of the 469 equal, the other fields that moved are counts over 534 and the release.
- `npm test`: 230 of 230 pass, the 22 that waited for the rebuild among them. LDS parity (`check:lds`, LDS 0.9.7
  `d3085cbc…`): 145 ok, 0 failed.
- The release number: main took 0.7.7 at 13:30 (citymeter-shell 0.6.6, below), so this release is 0.7.8 with cache tag
  `20261127-r6` (main's 0.7.7 serves r5), and the roadmap's V7-08 moves to 0.7.9.

## Release 0.7.7 — 27 พ.ย. 2569: citymeter-shell 0.6.6 (main, another session)

- Recorded from commit `a27559a` (PR #48, merged 13:30 from session_012D2wn6355CHPN75KZ8qKG7): the dataset picker lists
  Tourism (Location; montri-th/tourism), so the menu matches the 19 demos of the hub; `js/shell/datasets.js`, its
  manifest and `tests/shell.test.js`; cache tag `20261127-r4` → `20261127-r5`; the release field of `data/around.json`
  and `data/people/meta.json`; no count changes.
- 0.7.8 (above) was in progress when it landed: merged into it in `8dbad62`, the two release fields the only conflicts;
  the shell tests of 0.6.6 pass on 0.7.8.

## Releases 0.7.4 · 0.7.5 · 0.7.6 — live (2026-11-27)

- Merged on the owner's word (10:13: approved merging and publishing): pull requests #44 (0.7.4, merge `7b32e7a`, 10:14:25),
  #45 (0.7.5, `63262ee`, 10:14:31) and #46 (0.7.6, `879a4cf`, 10:14:38); citymeter-shell 0.6.5 in the 16 other demo
  repositories (10:14:42 – 10:15:27) and in the hub (montri-th/CityMETER #37, `5c6bde7`, 10:15:30). Pull request #43
  (the 0.7.3 live record and D-13) shows as merged at 10:14:27: #44 carried its commits (`fb1f363`).
- GitHub Pages: deployment 8100855570 of `879a4cf`, success at 10:15:29 (03:15:29 UTC). `npm run verify:live` against a
  manifest made at `879a4cf` (2,839 files, 51,704,836 bytes; the 74 files under `tests/` and `scripts/`, the dotfiles
  and `package.json` are not compared): 2,765 ok, 0 failed (10:21:48).
- Cloudflare: run 45933263316 (workflow_dispatch with publish, 10:17:05 – 10:18:07, success); 114 / 114 live checks
  passed; the demo family check passed on the site and live: 18 in the hub, every demo on citymeter-shell 0.6.5, this
  demo at `879a4cf`.
- Claude in Chrome on citymeter.pages.dev (10:22 – 10:28), cache tag `20261127-r4`; `js/shell/manifest.json` 0.6.5,
  `data/people/meta.json` and `data/around.json` release 0.7.6. ปุณณวิถี (`CMN-TH-FC9F0B73B3`) in Thai on desktop: the
  tiles read residents, overnight visitors, work and study, centres and markets; the residents tab pressed; at 5 km the
  residents tile “ราว 452,000 คน”, under the tiles “อีกฝั่งแม่น้ำเจ้าพระยา 4.1% ของคนอยู่ใน 5 กม. · วัดระยะผ่าน
  เรือข้ามฟากวัดบางน้ำผึ้งนอก - วัดบางนานอก (2.1 กม.)”, and in the fold «ข้ามแม่น้ำ: เทียบกับนับแบบเส้นตรง» residents
  452,000 through a crossing and 454,000 in a straight line.
- EN, a real click (the pointer onto the link, then a press): the English page at the same neighbourhood and 5 km,
  `__citymeterI18n.missing` empty, under the tiles “Across the Chao Phraya River: 4.1% of the residents within 5 km ·
  measured through Wat Bang Namphueng Nok - Wat Bang Na Nok Ferry (2.1 km)”; «ไทย» drops `lang`. Before the pointer
  reached it the link's address lacked the 5 km just chosen; the shell refreshes it on `pointerenter`, `focus`,
  `pointerdown` and `click`, and the English page opened at 5 km.
- A 393 × 740 frame of the same origin (Thai, 5 km): EN in the menu “Commercial District ▾” at 147, 65 (44 × 44 px); a
  click there opened the English page at the same neighbourhood and 5 km, `__citymeterI18n.missing` empty. In the
  frame the note «แผนที่แบบเบา» opened, and its text was the element at EN's centre until it was folded with «ย่อ», as
  at 0.7.3 (D-V9c in `handoff/visual/decisions.json`, open).
- Hotel (`/hotel/`): `js/shell/manifest.json` 0.6.5; a real click on EN opened “Rooms in Thailand · CityMETER”,
  `__citymeterI18n.missing` empty.
- Not checked: Safari, where the owner could not click EN (WebKit cannot be installed in the container), and phone
  browsers; the frames are desktop Chrome.

## Release 0.7.6 — 27 พ.ย. 2569: citymeter-shell 0.6.5

The owner's words: 08:23 กดปุ่ม EN บนเว็บไม่ได้; 08:47 เว็บ CityMETER ที่เปิดผ่าน Safari; he chose «แก้ทุกเดโมพร้อมกัน»
in Claude's question. On citymeter.pages.dev (0.7.3, Claude in Chrome, his Chrome at 1,710 px) a real click on EN opened the
English page; the link is the element at its own centre at every width from 768 to 1,710 px. The cause in Safari is the
shell's refresh of the link on `pointerdown`: it wrote the words “EN” again, Safari replaces a text node even for the same
text (WebKit bug 244559) and drops a click whose press landed on a text node removed before the release (WebKit bug
252810). Not reproduced in Safari here: WebKit could not be installed in the container.

- `js/shell/header.js` `updateLanguageLink`: only what changed is written; the words once, when they change. Manifest
  0.6.5; `tests/shell.test.js` (the family's file) gains the test of it. The same bytes in all 17 repositories and in
  `factory/industrialestate/`.
- `npm test` here: 229 tests, 229 pass, 0 fail (with 0.7.5 after its review); every other repository passed its own
  tests with 0.6.5 (Shopping Center after installing `pyahocorasick`, which two of its tests need).
  `data/people/meta.json` and `data/around.json` carry release 0.7.6 and nothing else new.
- The live site (0.6.4) in Chrome: a hover and a press on EN wrote its words twice (a counter on the link's
  `textContent`); on this tree with Playwright and Google Chrome, the same press wrote them 0 times and opened the English
  page at the same neighbourhood, at 1,440 px and in the phone's menu at 393 px.

## Release 0.7.5 — 27 พ.ย. 2569

What the owner asked for: 07:09, with his screenshot of ปุณณวิถี's residents map, question whether residents can cross the river from Bang Kachao to Punnawithi; on ferries, the option count boats as Shopping Center does (D-18, between 08:31 and 08:40); 08:57 “เรือขนได้
16,000 คนเลยเหรอ” (the river line now says the distance is measured through the crossing). The rule and the counts are in
`DATA_METHOD.md` §17.

### Data (container, 27 Nov; second build after the independent review)

- `scripts/crossing/rivers.py` on `thailand-261124.osm.pbf` (SHA-256 `62b496bf…2d24`, outside the repository): 1,277 named
  ways, 42 gap ways, 29 mouths, 3,264 crossings; the cache (SHA-256 `cd1e1442…69fc`) outside the repository.
- `scripts/crossing/parity.py` against `montri-th/shoppingcenter` `data/crossing/`: 267 centres; 73,187 of the 73,460
  published cells across a river found (99.63 %), 229 more here; distance equal to 10 m 94.50 %, within 20 m 99.55 %,
  294 farther, 35 reached through a crossing on one side only — the same numbers again after the home-bank change below
  (a centre is a point: it takes the bank of its own cell, as before).
- `build-residents.py --reach 5000 --crossing <cache>` (the same 59,219 requests and 62,196 responses as 0.7.3, their
  digest `acdfd81e…b2df` equal), `build-people.py --crossing`, `build-around.py --crossing`: 208 neighbourhoods with land
  across a barrier river in their 5 km map; residents lower than 0.7.3 in 70, 94, 100, 154 and 189 neighbourhoods at
  400 m, 800 m, 1, 3 and 5 km, higher in none; «ขอบเดินถึง»: 178 dataset figures lower in 65 neighbourhoods (222 values),
  none higher; `data/around.json` `meta.release` 0.7.5. The straight figures the build keeps — inside (469) and `st`
  (1,117 values over 400 m to 5 km) — equal 0.7.3's.
- ปุณณวิถี within 5 km: 453,771 in a straight line, 18,777 of them across the Chao Phraya, 16,588 counted through the
  crossings (the distance of 15,494 measured through เรือข้ามฟากวัดบางน้ำผึ้งนอก - วัดบางนานอก, way 40346702): 451,583.
  Built with `--crossing-kinds no-ferry --only CMN-TH-FC9F0B73B3` for the owner's question: 0 counted, 434,994 (not
  published).

### The independent review (27 Nov; a fresh agent, read-only) and what was done

- Must-fix: (1) «ขอบเดินถึง» named release 0.6.1 — `build-around.py` takes the page's release, a test holds it; (2) four
  riverside outlines took the far bank as home through a window round their edge — home banks now come from the cells
  inside the outline, slivers under 6 cells or 2 % left out (`banks.py` `_home`), checked on all 469 before the change:
  exactly those four; (3) wrong figures in the records — the counts above are read again from the second build, the 35
  worded as `parity.py` counts it, the crossing marks counted on the map only, `st` described as it is.
- Should-fix done: the map count's name (`acrossInMap`, not “a river within 5 km”); D-13 and D-18 say the scripts are
  this repository's reading of the rule (3,264 crossings against 3,411); stale straight-line words in
  `handoff/PRODUCT_BRIEF.md`, `handoff/around/contracts.json` (an amendment beside the contract's words),
  `handoff/around/README.md`, `llms.txt`, the docstrings and the V7-09 title; rivers listed nearest first, one entry per
  river, an English-only name kept on the Thai page; band 4 and the hatch read one rule in tens of metres (within the
  distance in a straight line, beyond it through the crossings; a rim cell stays band 3), with `map.x.k` carrying the
  straight distance; the records' wording of `u`; the limits of §17.
- Minor done: the crossing exclusions listed in full; diamonds “the nearest, up to 12”; −1 explained; the fold names
  English “… River” rivers and fords; the cache's SHA-256 checked before it is read; `updatedOn`; the README's kinds; a
  crossing the outline runs onto reads “ที่ขอบย่าน” instead of “0 ม.”.
- Not done: the sheet ledger `12_LAYER_RELEASES` row NLR-002 (`around_counts`) still describes straight-line counts; a
  new row waits for the owner's word (the registry is written only on his word). The pre-existing rim cells of
  `CMN-TH-FBBE98C253` past its frame stay filtered out as in 0.7.3.

### Local (container, 27 Nov)

- `npm test`: 228 tests, 228 pass, 0 fail (new in `tests/crossing.test.js`: band 4 ⇔ the hatch's test at 5 km for every
  cell of every map; one entry per river; no river line without a name; the hatch at 1, 3 and 5 km as the rule says;
  the around release).
- Playwright with Google Chrome on `python3 -m http.server` over this tree, cache tag `20261127-r3`, at 5 km, the fold
  opened, after the second build: ปุณณวิถี in Thai 1,440 light, English 1,440 dark, Thai 393 dark and English 393 light;
  สุรศักดิ์ in Thai 1,280 dark; ปากน้ำโพ–ถนนโกสีย์ in English 1,280 light; สายลวด in Thai 393 light; ธานี–ประเวศนคร สุโขทัย and
  CMN-TH-E184AACBEC in Thai 1,280 light. In every case: the tiles residents, visitors, commuters, centres; the residents
  map first; `__citymeterI18n.missing` empty; no element wider than its box; no page error.
  - ปุณณวิถี: “อีกฝั่งแม่น้ำเจ้าพระยา 4.1% ของคนอยู่ใน 5 กม. · วัดระยะผ่าน เรือข้ามฟากวัดบางน้ำผึ้งนอก - วัดบางนานอก (2.1 กม.)”;
    English “Across the Chao Phraya River: 4.1% of the residents within 5 km · measured through Wat Bang Namphueng Nok -
    Wat Bang Na Nok Ferry (2.1 km)”; the fold: about 452,000 through the crossings, 454,000 straight; 3 crossing marks,
    25 hatched cells.
  - สุรศักดิ์: 32 %, measured through a footbridge (750 m), 703,000 against 724,000, 12 marks, 48 hatched cells.
  - ปากน้ำโพ–ถนนโกสีย์: “Across the Ping River and the Chao Phraya River: 43% …”, the bridge of Phahon Yothin Road (1.9 km),
    75,000 against 89,000, 8 marks, 245 hatched cells.
  - สายลวด: 14 %, เรือข้ามฟากพระสมุทรเจดีย์-วิบูลย์ศรี (2.2 กม.), 239,000 against 258,000, 2 marks, 204 hatched cells.
  - ธานี–ประเวศนคร สุโขทัย: “อีกฝั่งแม่น้ำยม 54% …”, สะพานพระร่วง at the edge, 7 marks, 23 hatched cells; CMN-TH-E184AACBEC:
    “อีกฝั่งแม่น้ำน้อย 43% …” (one name; it read “แม่น้ำน้อย และ” before).
- Not checked: the live site (not published), Safari and phone browsers; the basemap does not load in the container, so
  the 3D map was not seen.

## Release 0.7.4 — 27 พ.ย. 2569

The owner's words: 07:15 order groups as Resident, Visitor, Commuter; enable the unresponsive English option; 08:23, after each of Claude's two questions, the EN control does not respond. The release is the order only;
Claude's first reading (English words beside the Thai names, tiles that open their maps; pull request #44 at `b6920fb`)
was taken out before release (D-V9 in `handoff/visual/decisions.json`).

### Local (container, 27 Nov)

- `npm test`: 220 tests, 220 pass, 0 fail (the order of the tiles in every neighbourhood and of the map tabs, the
  residents tab first, in the tests changed by `008749e`).
- Data: only `release` in `data/people/meta.json` changed (0.7.3 → 0.7.4); no other file under `data/`.
- Playwright with Google Chrome on `python3 -m http.server` over this tree, cache tag `20261127-r2`, ปุณณวิถี
  (`CMN-TH-FC9F0B73B3`), Thai 1,440 light, English 1,440 dark, Thai 393 dark, English 393 light: the tiles read
  residents, visitors, commuters, centres, with no control inside a tile; the tabs residents, visitors' places, work and
  study, the residents tab pressed on opening; a pointer click on the visitors' tab pressed it and wrote `f.map=visit`;
  `__citymeterI18n.missing` empty, no tile wider than its box, no page error.

### The EN link on citymeter.pages.dev (0.7.3 live, Claude in Chrome, 27 Nov 08:2x)

- The tab at 1,710 × 875 and same-origin frames at 768 × 1,024, 820 × 1,180, 1,024 × 768, 1,180 × 820, 1,280 × 720,
  1,280 × 800, 1,366 × 768, 1,440 × 900 and 1,536 × 864, ปุณณวิถี: the EN link (`a.lang-link`, 44 × 44 px in the header)
  is the element at its own centre.
- Frames at 393 × 740, 430 × 932 and 375 × 667 (portrait, below 761 px): EN sits in the menu “Commercial District ▾”, in
  the theme row at 147, 65 (44 × 44 px); with the menu open it is the element at its own centre while the note
  «แผนที่แบบเบา» is folded or absent. With the note open (393 × 740; the note opens once per tab when the map stops and
  restarts light), the note's body (8, 50, 377 × 142 px) lies over the menu's first row and its text is the element at
  EN's centre: EN cannot be tapped until the note is folded. Frames in desktop Chrome, not a phone's browser.
- The note and the menu belong to the shared shell (`navigation.css`, `js/shell/launch.js`, `js/shell/header.js`), so
  the fix is a shell release for every demo (D-V9b, open for the owner).

## Release 0.7.3 — live (2026-11-27)

- Merged on the owner's word (06:50: approved merging and publishing): pull request #42, merge commit `2c73636`.
- GitHub Pages: deployment 8098235319 of `2c73636`, success at 06:51 (23:51:20 UTC). `npm run verify:live` against a
  manifest made at `2c73636` (2,835 files, 50,048,951 bytes): 2,765 ok, 0 failed.
- Cloudflare: run 45913366195 (workflow_dispatch 06:51, success 06:52) published `2c73636`; the demo family check passed on
  the site and live; 114 / 114 live checks passed.
- Claude in Chrome on citymeter.pages.dev, cache tag `20261127-r1`: พร้อมพงษ์ in Thai on desktop, 5 km and the residents
  tab: the tile “ราว 565,000 คน ระดับเทียบ 87/100”, the lead “1,503 ช่องที่มี · มากสุด ราว 2,400 คนต่อช่อง”, no names
  overlapping; นิมมาน–เมญ่า in English in a 393 × 740 frame of the same origin (dark), 5 km: the map 363 px, the lead
  “about 860 people per cell”, the tile 147,000 with level 71/100, no names overlapping, `__citymeterI18n.missing` empty;
  zoomed in, roads, rail and the river lie over the residents cells (density.area).

## Release 0.7.3 — 27 พ.ย. 2569

The night run of V7-07 (scheduled 26 Nov 21:30 ICT; the plan as told to the owner: the buildings within 5 km, then the
residents within 1 · 3 · 5 km and the residents map). No answer from the owner on D-16, the guests per year or the
400/800 m barriers was found in the chat or on GitHub before the run; they stay open.

### Data (container, 26 Nov 21:37 – 27 Nov 01:47 ICT)

- `scripts/residents/build-residents.py --reach 5000` (pace 0.25 s, 4 then 8 workers, the same requests): 469 outlines,
  59,219 tile × subdistrict requests over 2,106 subdistricts, 62,196 responses kept by SHA-256 in the cache outside the
  repository; population month 2026-10, the register's total equal to `popCount` in all 2,105 subdistricts that carry
  one; 7,213,960 buildings (638 from parts), none without an estimated floor, no subdistrict without a floor-area total.
  Output 6,259,974 bytes. The plan now takes the subdistricts' extents as one array: for 1 km it gives the 10,697
  requests of the run of 26 Nov exactly, in 0.8 s.
- Against the 1 km file: the figures inside and within 400 m, 800 m and 1 km equal for all 469; every map frame equals
  `data/people/<id>.json` `map.cell`; every neighbourhood has residents within 3 and 5 km (fewest 41, median 61,603, most
  1,010,976 within 5 km, modelled) and a residents map (no empty one).
- People: `scripts/build-people.py` with `--residents <the 5 km file> --context <the context of 0.7.1> --built-on
  2026-11-27`: every file equal to 0.7.2's but the residents at 3 and 5 km, their levels and `map.res` (checked file by
  file); 469 files, 16,156,895 bytes (median 27 KB, largest 122 KB).

### Local (container, 27 Nov)

- `npm test`: 220 tests, 220 pass, 0 fail (new: the university wording and 36/100; the residents map's “ราว”, rounding,
  “ไม่ถึง 10” and “ยังไม่มีข้อมูลอาคารในระยะ 5 กม.”).
- `npm run check:lds -- --lds Landometer-Design-System-v0.9.7.md`: 145 ok, 0 failed. English harvest: 5,785 views, 0 left
  (the legend sentence of the residents map reads “under 10” through `js/lang-en.js`).
- Headless Chrome on the page served locally, the residents tab at 3 and 5 km: พร้อมพงษ์ Thai 1,440 px light, ป่าตอง
  English 1,440 px dark, คลองสาน–ไอคอนสยาม Thai 393 px dark, นิมมาน–เมญ่า English 393 px light, เกาะราชาใหญ่ Thai
  1,280 px light: the tab enabled, the lead with “ราว”, the tile with its figure and level, the provenance with the
  register's month, Building V4 and OpenStreetMap, no name overlapping another, no page error, no Thai left in English.
- Not checked here: the live release.

## Release 0.7.2 — live (2026-11-26)

- Merged on the owner's word (19:54: merge PR #41 and release version 0.7.2): pull request #41, merge commit `2948e16`.
- GitHub Pages: deployment of `2948e16` success at 19:55. `npm run verify:live` against a manifest made at `2948e16`
  (2,835 files, 43,807,001 bytes): 2,765 checks, all equal at the first fetch.
- Cloudflare: run 45824283714 (dispatched 19:56, success 19:59) published `2948e16`; the demo family check passed on the
  site and live; 114 / 114 live checks passed.
- Claude in Chrome on citymeter.pages.dev, frames of the same origin, cache tag `20261126-r8` in every one:
  หัวหิน–ตลาดโต้รุ่ง in English at a 1,280 px frame (map 325 px): 3 names, none hidden; คลองสาน–ไอคอนสยาม in Thai at
  1,024 px (294 px): 5 shown, 2 hidden (ทางพิเศษศรีรัช, ถ.พระรามที่ 4), all 7 back at 1,600 px (407 px); พร้อมพงษ์ in Thai
  at 820 px (247 px): 7 shown, 1 hidden (สถานีสยาม), all 8 back when widened; พร้อมพงษ์ in English at 360 px (330 px): 8
  names; จอมเทียน in Thai at 393 px (363 px): 5 names. No visible names overlapping by more than 2 px anywhere;
  `__citymeterI18n.missing` empty.

## Release 0.7.2 — 26 พ.ย. 2569

Found on the live check of 0.7.1 (below): the panel draws the round map 250–440 px wide, the build fits the names for
360 px. The page now fits them again at the width it draws (`js/people.js#fitMapNames`, through `watchMapNames` after
every panel render, on every change of the map's size and once the fonts load): a name that would cover an earlier one,
a ring label, the north mark or the outline, or leave the map, is hidden; 2 px of touching is allowed. Data unchanged:
`data/people/` equal to 0.7.1 file by file but the release in `meta.json`.

### Local (container, 2026-11-26)

- `npm test`: 218 tests, 218 pass, 0 fail (new: the fitting, with stand-in elements: a name covering an earlier one, one
  touching by 1 px, one off the map, one on a ring label, one on the outline, one only on a hidden name).
- `npm run check:lds -- --lds Landometer-Design-System-v0.9.7.md`: 145 ok, 0 failed. English harvest: 5,785 views, 0 left.
- Headless Chrome on the page served locally, 7 cases at windows 360–1440 px (maps 247–370 px): no visible names
  overlapping by more than 2 px; หัวหิน–ตลาดโต้รุ่ง keeps its three names at 316 and 325 px; คลองสาน–ไอคอนสยาม hides 2 of
  7 at 295 px, พร้อมพงษ์ 1 of 8 at 247 px; after widening the window to 1,600 px (map 407 px) every name is back.
- Not checked here: the live release.

## Release 0.7.1 — live (2026-11-26)

- Merged on the owner's word (18:46: approved merging and publishing): pull request #40, merge commit `ed11410`.
- GitHub Pages: deployment of `ed11410` success at 18:47. `npm run verify:live` against a manifest made at `ed11410`
  (2,835 files): 2,765 checks, 2,759 equal at the first fetch; the other 6 answered 503 and were equal byte for byte on a
  second fetch.
- Cloudflare: run 45813787175 (dispatched 18:47, success 18:54) published `ed11410`; the demo family check passed on the
  site and live; 114 / 114 live checks passed.
- Claude in Chrome on citymeter.pages.dev: ป่าตอง in Thai at 1,710 px (light): cache tag `20261126-r7`, the sea, water,
  roads and 5 names drawn, the key and the provenance line with “© ผู้ร่วมให้ข้อมูล OpenStreetMap (ODbL)” and “OpenStreetMap
  24 พ.ย. 2569”; คลองสาน–ไอคอนสยาม in English in a 393 × 740 frame of the same origin (dark): 7 names, the water
  `#18333E`, the provenance in English, `__citymeterI18n.missing` empty; พร้อมพงษ์ in Thai at 393 px: 8 names, none
  overlapping; หัวหิน–ตลาดโต้รุ่ง in English at a 1,280 px window: the map 325 px wide and “Sea” touching “Phetkasem Rd” —
  fixed in 0.7.2 (above). An estimate from the build's character widths (not a browser measurement) put names
  overlapping by more than 2 px on 56 maps at 340 px, 85 at 325 px and 257 at 300 px.

## Release 0.7.1 — 26 พ.ย. 2569

Owner 2026-11-26 17:51 ICT: consider showing roads, sea, waterways and terrain on radius maps as in Shopping Center; on the file, retrieve the file from the owner’s Mac (D-17 in `handoff/around/decisions.json`).

### Data (container, 2026-11-26)

- The file: `thailand-261124.osm.pbf` from the owner's Downloads folder, staged with his approval and kept outside the
  repository: 330,871,226 bytes, SHA-256 `62b496bf…2d24`, MD5 `522d459b…8988`, replication timestamp
  2026-11-24T21:21:23Z — the same SHA-256 and MD5 as `montri-th/shoppingcenter@4bb7522` `data/crossing/meta.json` `osm`
  (D-14). The build stops on any other file.
- Context: `python3 -I scripts/build-context-map.py --repo . --osm <the file> --cache <outside> --out <outside>`. One read of
  the extract (21 s): 56,186 ways (47,509 roads, 4,867 rivers, 2,398 rail, 1,412 coastline) and 14,664 water areas near the
  neighbourhoods. 469 maps: the sea on 127, water areas on 445, rivers on 428, roads on 423, rail on 234, stations on 189;
  names: 118 sea, 330 river, 1,132 road, 352 station; no sea dropped at a reference point. Output 4,484,380 bytes,
  SHA-256 `024b42fe…c388`; a second run from the cache and a run with a fresh read give the same bytes.
- People: `scripts/build-people.py` as in 0.7.0 with `--context <that file>`: every file equal to 0.7.0's but `map.ctx`
  (checked file by file), `meta.json` adds `context` (the source, the counts, no frames) and release 0.7.1. 469 files,
  9,961,659 bytes (5,513,843 before; median 14 KB, largest 91 KB).

### Local (container, 2026-11-26)

- `npm test`: 217 tests, 217 pass, 0 fail (new: `tests/context.test.js`, 4 tests — the file by SHA-256, the shape and
  name limits of every map, water under and lines over the cells with every cell unchanged and no colour but the
  stylesheet's tokens, the key and the provenance credit; `tests/around.test.js` holds D-17 and the owner's words).
- `npm run check:lds -- --lds Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…2d96`): 145 ok, 0 failed.
- English harvest (`tests/english-check.mjs 1`): 5,785 views, 0 Thai left but the names (a name OpenStreetMap gives only
  in Thai is kept Thai, `js/lang.js#registerPlaceNames`).
- Headless Chrome on the page served locally: ป่าตอง (Thai 1440 light, English 1440 dark), พร้อมพงษ์ (Thai 393 dark),
  คลองสาน–ไอคอนสยาม (English 393 light), หัวหิน–ตลาดโต้รุ่ง (Thai 1440 light, the work map): maps 365–370 px wide, no name
  overlapping another, a ring label or the north mark, none outside the map; the sea and water `#CFDDE7` light and
  `#18333E` dark, roads `#F6F7F3` on both themes; the key lists only what each map draws; the provenance line ends
  “© ผู้ร่วมให้ข้อมูล OpenStreetMap (ODbL)” and “OpenStreetMap 24 พ.ย. 2569”; `__citymeterI18n.missing` empty in English.
- Not checked here: the live release.

## Release 0.7.0 — 26 พ.ย. 2569

Owner 2026-11-26 14:03 ICT (in short in `handoff/around/decisions.json` and `handoff/visual/decisions.json`), his question
of 14:13 and his answers of 14:31–14:40 (D-12 … D-15); D-16 is Claude's reading of item 2.4 and waits for his check.

### Data (container, 2026-11-26)

- Residents: `python3 -I scripts/residents/build-residents.py --repo . --cache <outside> --out <outside> --built-on 2026-11-26`
  (reach 0: inside the outlines). Production API read only, paced at 4 requests a second: population month 2026-10, its
  register total equal to `popCount` in all 791 of the 792 subdistricts touched that carry one (0 differ); 3,665 tile × subdistrict requests,
  1,318,420 buildings (262 drawn from parts, with production's GFA weight), none without floors; 7 outlines hold no
  building (“ยังไม่มีข้อมูลอาคารในขอบนี้”). 4,952 responses, the SHA-256 of their list `86006747…` (`meta.residents.responses`);
  output SHA-256 `b2d72d04…b3b5` (kept outside the repository).
- Residents within 400 m · 800 m · 1 km: the same script with `--reach 1000`, 16:14–16:47: 10,697 tile × subdistrict
  requests over 1,063 subdistricts (1,062 with a register figure, 0 differ), 2,879,381 buildings (575 from parts), 12,568
  responses; the inside figures equal the first run's for all 469; the figures grow with the distance for every
  neighbourhood; one outline has no building within 400 m and 800 m. 3 and 5 km wait for the run over 5 km (59,219
  requests, planned for the night).
- Check of the method against the Shopping Center page (`montri-th/shoppingcenter@78cf457`, `data/residents`, 1 km):
  SC-000337 8,887 against 8,858 (+0.32 %) · SC-002835 15,178 against 15,132 (+0.30 %); 13 and 6 buildings fewer. Hypothesis:
  production's buildings changed between the runs (not checked).
- People (rebuilt after the review, see below): `python3 -I scripts/build-people.py --sources <16 pinned demo files> --office <office 8e8d8be> --shoppingcenter
  <montri-th/shoppingcenter@78cf457> --residents <the file above> --built-on 2026-11-26`: 469 files (about 5.4 MB) and
  `meta.json`; the inside figures equal `rows[].m` for every row (the script stops otherwise); the counts at
  400 and 800 m equal `data/around.json` for all 5,747 neighbourhood × dataset pairs; 6 lodging places outside every
  province left out.

### Local (container, 2026-11-26)

- `npm test`: 212 tests, 212 pass, 0 fail (new: `tests/people.test.js`; the glance, the axes' names, the decisions and the
  English harvest updated for 0.7.0).
- `npm run check:lds -- --lds Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…2d96`): 145 ok, 0 failed (`activity`
  added for the visitors' map).
- English harvest (`tests/english-check.mjs 1`, now with the people files at every scale and map): 5,785 views, 0 Thai left
  but the names.
- Headless Chrome on the page served locally (the map library cannot load here, the panel can): พร้อมพงษ์ in Thai and
  English, 1440 × 900 and 393 × 852, light and dark: the people block, the scale switch and the map tabs write
  `f.reach=3000&f.map=work` and keep the focus on the button pressed; no text in the people block or the axis rows under
  13 px after the `#panel small` override; the map's table fits the panel (365 px at 393 px wide).
- Not checked here: the map on the page (WebGL and the basemap need the live site), the live release.

### Independent review (2026-11-26, a reviewer that did not write the release; read only, on c9e33cc)

12 items: 3 must fix, 7 should fix, 2 groups of minor points. Handled in 137dbdc:

| # | Finding | Handling |
|---|---|---|
| 1 | Missing shown as 0: government staff, university students, rooms and guests where records carry no figure | Fixed: unknown parts are null with `<part>N` = [with a figure, all]; the tile says “ไม่มีตัวเลข (n แห่ง)” or how many carry one |
| 2 | Labels missing on the rows (แบบจำลอง, the star), datasets out of the province dropped from rows | Fixed: labels and stars on the rows; every dataset a row reads that does not reach the province is named |
| 3 | Provenance incomplete (centres, dates, the parts, the map, the axes' line) | Fixed: the people block and the map end with dataset · source · date · boundary; the axes' line names the register and the tourism figures |
| 4 | Wrong words while the people file loads or fails | Fixed: “กำลังโหลดตัวเลขคน” and “โหลดตัวเลขคนไม่สำเร็จ” |
| 5 | A level beside a measured 0; “<10” against “ไม่ถึง 10”; the at-least figure rounded up | Fixed: no level beside 0; “ไม่ถึง 10”; the at-least figure rounded down, without ราว |
| 6 | Counts without units; the Thai liveliness words; “มีครบ”; numbers wrapping from units | Fixed: units of each dataset, neutral words, “มี k จาก n”, number and unit kept together |
| 7 | The whole panel re-renders: folds close, focus lost | Fixed: the same view keeps open folds and the focused control; retry moves the focus to the section |
| 8 | The maps do not name the datasets the province lacks; “–” for a measured 0 | Fixed: named under the map; the table reads 0 |
| 9 | Guests a year, while option A of D-12 says a night | Kept a year (the table's unit; a night needs the length of stay); recorded in D-12 for the owner to confirm |
| 10 | Weak tests | Strengthened: units, labels, province gaps, loading and error states, unknown parts, provenance parts, no level beside 0 |
| 11 | Doc mismatches (792/791 subdistricts, cells beyond 5 km, text sizes, `data/people.json`, MB) | Fixed in DATA_METHOD.md, AGENTS.md, this file and the decisions |
| 12 | `f.map=res` kept while the tab is off; a version promised on a row; an unused argument; ties | Fixed |

## Release 0.6.1 — 26 พ.ย. 2569

Owner 2026-11-26 10:02 ICT: follow advice, use Building v4, retain shops through Iyara Market, clarify where to click — his answers to Claude's questions of about 08:10 (the fourth is about the Yolk session, not this release). `DATA_METHOD.md` §2e.

### Drawing (ICT, 2026-11-26)

- Where: the live demo on montri-th.github.io in the owner's Chrome through Claude in Chrome, OpenFreeMap tiles of build `20261122_124456_pt`, the rule script with the option `cm` and `lightLanduse: ['industrial']`: commit `ce411f8` (SHA-256 `005e4360…`) for the first 48 places of the 8 m drawing, `23a7005` (`6f7fe660…`: the V4 tiles of a box fetched 8 at a time, read in the same order) for the rest, the 40 m drawing and ย่านตลาดไท. Every other outline of the demo was in place, with the 14 outlines of 0.5.0 his first answer keeps (the trimmed one before its trim) and the screen's other codes as 8 m seeds; the seeds list of 141 codes had SHA-256 `83c90ad2…fe9f` and the page reported the same 16 digits.
- A first start at 10:14 without the industrial option was stopped and discarded; the drawing restarted at 10:28 with the options of §2c and §2d.
- Chrome was unreachable from about 10:55 to 11:25 (the computer asleep). Two places failed on a V4 tile (`CMN-TH-35C8354D32`, `CMN-TH-9F7E2ECA26`) and one was half drawn (`CMN-TH-DE7A4EE2C8`); all three were drawn again. From 11:26 each place was kept in the page's storage as it was drawn; from about 12:00 a V4 request in the page had a 20 s limit, then the script's own retries.
- From 8 m seeds: 141 places, 0 errors; export 213,657 bytes, SHA-256 `87750778…e512`: 57 grew alone, 7 shared, 32 into a city's fabric, 13 ran on, 32 unchanged (no seed fell between cells). From 40 m (the 32 unchanged): 19,612 bytes, `56462786…6660`. ย่านตลาดไท with its three limits: 1,065 bytes, `99f71d68…2a87`. Carried out at 13:19–13:21 in parts of 45,000 characters through a second tab of the same site, each part checked against the page's SHA-256 prefix; each joined export matched the page's SHA-256. The two V4 exports are kept privately (they locate codes the registry has not outlined); the market's is in `amendments/`.
- `scripts/rule-outlines.py revise`: the 56 of 0.5.0 as they were; 13 used; 3 set aside; ชุมชนซอยพหลโยธิน 94 trimmed to 298 ไร่, still 1,495 m from its point: waits for his look. V4: 5 within 1 km (4 from the 8 m seed, 1 from the 40 m one; 17 to 158 ไร่), 64 farther (230 to 6,258 ไร่, median about 1,390; 1,015 to 5,904 m, median about 2,075), 34 city, 13 run on, 24 without a building, 1 with too few. ย่านตลาดไท: 1,245 ไร่ over 1,124 V4 buildings, 1,040 m from its seeds: waits for his tick. 140 outlines in `amendments/outline-new-2026-11-26-r2.geojson` (2,119,373 bytes); every drawn outline holds its point (one waiting outline, คลองคาง–ตลาดท่าเรือ, passed 6.6 m off its point once rounded, so its 8 m seed joins it); the build stops on any overlap and found none.

### Local

- Build: `scripts/build-data.py` with the registry export of 2026-11-26 as in 0.5.0 and `--screen amendments/outline-new-2026-11-26-r2.geojson`, nothing held: 469 outlines; the screen 74 drawn, 66 waiting, 88 without an outline. The records shards of the 451 earlier neighbourhoods are unchanged byte for byte; 18 are new. `scripts/build-around.py`: the reference set of 0.4.0 (395) unchanged, release 0.6.1. `scripts/build-logos.py` with the family's checkouts at the commits of 0.5.1: 469 shards, the 451 earlier byte for byte, 6 new files (one University mark over 64 KB lossless saved at WebP quality 90, alpha kept, 49,256 bytes).
- The rebuild of 0.5.1's data, surroundings and logos from the same inputs (with `outline-new-2026-11-26.geojson` and the hold) reproduced every committed file byte for byte before this release's changes.
- `npm test` 196: 196 pass, 0 fail (195 with the pinned counts of 0.6.1, and one new test of the owner's answers).
- `node scripts/check-lds-parity.mjs --lds Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…2d96`): 130 ok, 0 failed.
## Release 0.6.0 — 26 พ.ย. 2569

Owner 2026-11-26 11:43 ICT: implement every proposal and publish — every recommended option of the proposal `02-CityMETER__commercialdistrict-visual-first-panel-proposal__v1__2026-11-26` (his earlier words of the day and Claude's reading of each decision in `handoff/visual/decisions.json`). Branch `release/0.6.0-visual-first` from `2155352` (0.5.1).

### Local (container, 2026-11-26)

- `npm test` 205 / 205 · `npm run check:lds -- --lds Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…2d96`): 130 ok, 0 failed.
- Headless Chrome at 1440 × 900 and 393 × 740 with touch, light and dark, Thai and English; the map library cannot load in the container, so the panel, the overview and the comparison were walked without the map: สยาม (inside and 800 m), ป่าตอง, ท่าเตียน–ปากคลองตลาด, ปุณณวิถี (English, dark, 400 m), the whole country, กรุงเทพมหานคร, a lens (Luxury Brands), a search and a comparison of four. Every new control at least 44 × 44 px (highlight cards, the axes' dataset buttons and demo links, the matrix's neighbourhood buttons — 42 of them in Bangkok's list at 393 px, narrowest 44 px — and the comparison's chips); a 3 px focus ring on each, and on a matrix cell after the arrow keys moved the focus there (one Tab stop per table in the markup; the readout follows the focus; End goes to the row's last cell); the matrix fits 393 px (scroll width 365 = client width).
- English: `tests/english-check.mjs` renders 1,961 views (every neighbourhood at every distance, with and without the surroundings file, every province's overview with and without a dataset, a comparison) and passes 16,656 Thai texts through the shell's own `translate()`: none left but the names kept in Thai; `window.__citymeterI18n.missing` empty on the views walked in Chrome.
- Measured on the code of 0.6.0 against 0.5.1 (`2155352`), all 451 neighbourhoods at the default view, panel 400 px, dark theme, visible characters without spaces (screen-reader words and closed parts left out), each version with its own stylesheet: median text 2,216 → 2,321 (+4.5 %; p10 −2.0 %, p90 +13.0 %; 101 of 451 shorter), median panel height 2,745 → 2,681 px (−2.9 %; 327 of 451 shorter); by part (medians): head 158 → 142, highlights 108 → 58, what comes together 93 → 108, the axes (the table before) 897 → 906, similar mixes 132 → 415. The 395 of the reference set: +4.3 % text, −2.4 % height. The proposal's mockup gave −5.2 % text and −16.0 % height for the axis cards: its whole-panel figures used a list for the similar mixes (the matrix of §4.5 is longer) and 30 px rows (the real rows are buttons, 44 px); before the review's fixes the code measured +3.1 % and −3.9 % (the units in the key, the visible evidence of a role, the keyboard's words under a matrix).

### Independent review (2026-11-26, before the merge)

An agent that did not write the code reviewed `2155352..5f44bfa` read-only from a snapshot (`npm test` 202 / 202 there): 1 must-fix, 6 should-fix, 5 minor. Claude re-ran its numbers with a script of its own before fixing (397 highlights of ranked datasets below level 75 in 228 neighbourhoods; 43 of 688 ranked cells at LUT index ≤ 6; shopping centres: 79 of 96 neighbourhoods ≥ 10 LUT samples apart between the glance tile and the dot, 70 by ≥ 2 of the five steps; บางลำพู–ข้าวสาร: the tile at sample 39, the dot at level 68.5, sample 27).

- Fixed: the head's few and starred cells keep a dot (in the top corner, beside the pictogram); a level's cell has a hairline edge and none a 2 px outline (on the light theme the level's edge and the outline of none had the same value) · the axes' line of datasets at level ≥ 75 reads “ระดับสูง:” — “เด่น” stays the highlights' word (D-V2), a different rule · every number of the fingerprint's key and of its image name carries ชุด / datasets · a role's evidence is visible, not only in a title · a matrix is one Tab stop and the arrows move through its cells, writing the readout (`js/app.js#matrixKeys`) · tests: the dots' colours are now checked (688 dots, the old pattern matched none), the highlight cards hold INV-03 and INV-04, `midPct` by fixed cases, the answer line where it must show, the roles' evidence, and the English page (`tests/english.test.js`); each new check was broken on purpose once and failed · `.mx-who` at least 44 px wide · one ink function (`js/scales.js#inkFor`) · the key's “thick ring” only where a ring is drawn · a matrix's sub-row spans from the corner · an axis's section and list named by the axis alone.
- Open for the owner (D-V1e, `handoff/visual/decisions.json#openForOwner`): the glance «ในย่านนี้» (0.4.0, its reference set by D-8) and the axes' dots colour a dataset on the same count LUT from two values. D-V1c named the fingerprint, the matrix, the comparison and the axes, not the glance, so this release keeps both.

## Release 0.5.1 — 26 พ.ย. 2569

Owner 2026-11-26 06:14 ICT: check logos across demos including Transit, mirror venue logos in Commercial District for key venues and POIs, fix easy cases first and list deferred issues with recommendations in Markdown; on merging and publishing (answered before the merges at 08:45 ICT): ให้รวมและเผยแพร่ครบ 3 รายการ (with Transit 0.4.0 and Office 0.6.0).

- Logos beside the names (`DATA_METHOD.md` §13): pull request #30 merged as `862069c` after main's own 0.5.0 (#31) was merged into it — the logos release took 0.5.1, cache tag `20261126-r3`, and its shards were rebuilt on the 451 neighbourhoods: 3,186 of 12,975 records inside the outlines, 163 of 537 centre names around them (73 of 270 distinct centres), 452 files, 0 SHA-256 issues; `npm test` 195 / 195.
- GitHub Pages deployment of `862069c` succeeded; publish run 45738071278 assembled the site at 01:47:33 UTC (`/release.json`: commercialdistrict `862069c` 0.5.1 `20261126-r3`, transit `76d4f83` 0.4.0, office `0cb883c` 0.6.0).
- `npm run verify:live` (manifest 2,286 files, commit `862069c`): 2,225 ok in each of two runs; the one other file answered GitHub Pages 503 once in each run (`data/building-units/PKN.json`, then `assets/logos/5a58da17d7253e917d1c.svg`) and matched its SHA-256 on a direct retry.
- On citymeter.pages.dev in the owner's Chrome, 26 พ.ย. 2569 08:49–08:52 ICT, desktop, light theme: ย่านสยาม opens on Luxury Brands — the 6 names on the map all carry their logo, every image loaded (Richard Mille, Greyhound, Frank., Freitag, Gentlewoman, and Rolex on “SIAM SWISS”, a Rolex point of sale of the Luxury Brands data); Grocery 10 / 10 names with a logo; Shopping Center: Siam Discovery, Siam Paragon, Siam Center and MBK Center with their logo, Siam Square without one (no venue logo in the family); «รอบย่านนี้» shows 4 centre logos. In English (`lang=en`): 6 / 6 names with a logo, 4 centre logos, `__citymeterI18n.missing` empty.
- Seen, not fixed: the Siam Center name overlaps the neighbourhood's own name chip a little (the record labels avoid the map's controls and the pins, not the area chips); Siam Discovery's light grey logo reads faintly on its `#E5E9E6` plate (Shopping Center's venue registry; proposal P11 of `02-CityMETER__logo-coverage-audit-and-proposals__v1__2026-11-26`).
- Not verified: 393 px on the live site (checked locally at 393 px, light and dark, before release), a real phone, browsers other than Chrome.

## Release 0.5.0 — 26 พ.ย. 2569

Owner 2026-11-26 06:09 ICT: proceed with all four recommended steps — Claude's four next steps: check the names of round 9 against Google Maps (read only), draw the outlines of the 228 new codes by his rule, make the Yolk import pack, update the web and merge pull request #25 once it reads the renamed tabs. Pull request #25 merged first (`d4393a0`). This release: branch `release-0.5.0-screen-areas` from `d4393a0`.

### Drawing (2026-11-26)

- Where: the live demo on montri-th.github.io in the owner's Chrome through Claude in Chrome, with the rule script of §2c (`scripts/draw-outline-rule.browser.js`, OpenFreeMap tiles of build `20261122_124456_pt`) and every other outline of the demo in place, seeded from the list of 228 codes (SHA-256 `51e04360…693f`; the page reported the same first 16 digits).
- From 40 m seeds: 228 places, 0 errors; export 118,493 bytes, SHA-256 `759ad29a…18fb`, carried out 06:53–06:57 ICT (the page stamps `drawnOn` with the UTC date: 2026-11-25 for a drawing before 07:00 ICT). From 8 m seeds: 228 places, 0 errors; export 111,748 bytes, SHA-256 `2dc47d3f…0cbd`, carried out 07:14–07:17 ICT. Each came out of the page byte for byte (gzip and base64 in 3,000-character slices, each slice checked against the page's SHA-256 prefix); both are in `amendments/`.
- Basemap check: at ตลาดแม่กลอง, one of the places left without buildings, the z14 tile had loaded in the page and holds 4 building features; the tile at สยาม holds 149. The places left without an outline lack OpenStreetMap buildings; their tiles did load.
- `scripts/rule-outlines.py new`: 56 apply (44 from the 8 m seed, 12 from the 40 m one), 17 review (over 1 km), 134 without a building (ย่านตลาดไท among them, held), 8 with too few (the 40 m outline under 2.5 times its circle), 8 city, 5 run on. All 73 drawn outlines hold their reference point; the build stops on any overlap and found none.

### Local

- Build: `scripts/build-data.py` with the registry export of 2026-11-26 (SHA-256 in `meta.registry`), the bundle as before, `--screen amendments/outline-new-2026-11-26.geojson`: 451 outlines; the counts inside the 395 earlier outlines are unchanged (`c`, `m`, `s` and areas equal to 0.4.1 row by row); ranks and highlights move with the larger universe. `scripts/build-around.py`: the reference set of 0.4.0 kept (its SHA-256 checked), 5,533 cells. The same script run on 0.4.1's data (`d4393a0`, built-on 2026-11-25) gave its 395 ring files byte for byte and its `data/around.json` equal apart from `meta.release` and the reference-set note (`meta.referenceSet.rule`, `.added`).
- `npm test` 191: 191 pass, 0 fail (184 + 7 in `tests/screen.test.js`).
- `node scripts/check-lds-parity.mjs --lds Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…2d96`): 130 ok, 0 failed.

### Preview (ICT, 2026-11-26)

- citymeter-pages-deploy, dispatched through the GitHub API with preview on, publish off and one override: run 194 (45729126461) at `89bb10e`, 07:29:42–07:30:42, success; the walk found the count sentence below. Run 195 (45729969879) at `3bf5b51`, 07:36:45–07:37:45, success: 18 sources (17 from GitHub Pages, `commercialdistrict` by hand), 114 / 114 live checks. `preview.citymeter.pages.dev/release.json`: Commercial District `3bf5b51`, 0.5.0, cache tag `20261126-r2`, shell 0.6.4.
- Desktop, Thai, the owner's Chrome (1710 × 819): the whole country reads 451 ย่าน · 212.1 ตร.กม. · 16 ชุดข้อมูล · 77 จังหวัด, the finding 69% of the luxury points of sale (239 of 345) in 0.041% of the country. The filter «ขอบร่างจากผลคัดย่านการค้า»: 56 ย่าน · 5.5 ตร.กม. · 29 จังหวัด; its list 56 rows, each marked «ผลคัดย่านการค้า» and «ใหม่». ท่าน้ำนนท์ (`CMN-TH-A901D04498`): «ย่านจากผลคัดย่านการค้า · นนทบุรี», the badge «ผลคัดย่านการค้า · ขอบร่างตามหลักของเจ้าของ», 77 ไร่ «0.12 ตร.กม. ตามขอบร่างที่วาดตามหลักของเจ้าของ», «ในย่านนี้» levels against 394 and 395 neighbourhoods (D-8), the outline «ขอบร่างตามหลักที่เจ้าของกำหนด วาดจากจุดอ้างอิงของผลคัดย่านการค้า 26 พ.ย. 2569 ทะเบียนยังไม่รับขอบนี้ ยังไม่ตรวจภาคสนาม», the name a draft. Unselected, the outline is dotted; selected, it takes the solid selection line as every outline does.
- Search: ตลาดแม่กลอง finds no outline and the name «ตลาดแม่กลอง สมุทรสงคราม · รหัสกลางจากผลคัดย่านการค้า ยังไม่มีขอบ»; เซ็นทรัลพระราม 2 «… ขอบที่วาดไกลจากจุดอ้างอิงเกิน 1 กม. รอเจ้าของตรวจ»; ตลาดไท only ตลาดไทยศิริ 1 (บ้านโนนขมิ้น), อุดรธานี. ย่านตลาดไท (`CMN-TH-BAFFB5235F`, held) is in neither the rows nor the names. No console error on load.
- Found at run 194 and fixed: the sentence of the data sources listed the registry's 677 codes by parts that added to 676 (the held code unnamed), with a double space. `3bf5b51` names it («· พักไว้รอเจ้าของตัดสิน 1», «1 awaiting the owner's decision») and the test reads the whole sentence; seen in Thai and English on run 195.
- English: the filter chip «Draft outlines from the commercial screen», the legend, the overview, ท่าน้ำนนท์ («Commercial screen · draft outline by the owner's rule», «New in this release») and the names without an outline («central code from the commercial screen, no outline yet»); `window.__citymeterI18n.missing` 0 on each.
- 393 px: a same-origin frame 393 × 740 in the same tab. The first frame opened the light map: the page it replaced never ended (no pagehide), so the shell read a page stopped on screen; with the tab's session mark cleared the frame opens the full map. The harness, not the release. Thai with the screen filter and ท่าน้ำนนท์'s sheet, English ท่าน้ำนนท์: scroll width 393, `missing` 0.
- Seen, not this release's: the hotel dataset names one record «Bed by Boat Hotel & Apartment 2.5 จากทั้งหมด 5.0» (a rating in the name as the source has it); it is listed in ท่าน้ำนนท์.

## Release 0.4.1 — 25 พ.ย. 2569

Owner 2026-11-25 23:01 ICT: proceed as proposed — Claude's table of 22:21: centre pins on top (D-11), «ขอบเดินถึง» and the service area for round 2 (D-10), pull request #27 first. Pull request #28, head `4088074`, stacked on pull request #27.

### Local

- `npm test` 184: 184 pass, 0 fail (182 + 2 in `tests/venue-pins.test.js`). Mutation checks: with `VENUE_LIFT` 0 the new test fails; with the 0.4.0 naming rule of `labelItems` it fails.
- `node scripts/check-lds-parity.mjs --lds Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…2d96`): 130 ok, 0 failed.
- No local render: this container cannot reach unpkg.com or tiles.openfreemap.org.

### Preview (UTC, 2026-11-25)

- preview.citymeter.pages.dev, preview mode (never production), override `commercialdistrict` → `4088074`: run 188 (45652099503), run in the owner's Chrome, publish off; assembled 16:15:34, 1 min 0 s, success. Commercial District 0.4.1, cache tag `20261125-r2`, shell 0.6.4; 114 / 114 live checks; the demo family check passed on the built site and live (hub 18, shell 0.6.4).
- The owner's Chrome, desktop, dark theme. ปุณณวิถี (`?at=BKK&f.neighborhood=CMN-TH-FC9F0B73B3`), all view: True Digital Park's pin on top of the pile at its point and named «ทรู ดิจิทัล พาร์ค» beside it. In the page: the centre's pin `sort` 2.5, icon `poi:s4:stack`, three other pins within 15 m, none at or above it. With only the centre's icon swapped for the quiet dot (then restored), the dot showed on top of the pile. The pointer on it lists สำนักงาน (อาคารทรู ดิจิทัล พาร์ค), ศูนย์การค้าและตลาด (ทรู ดิจิทัล พาร์ค), ฟิตเนส (True Digital Park) and ร้านอาหาร (Nittaya Grilled Chicken), then «ตรงนี้มีหลายชุดซ้อนกัน · กดเพื่อดูรายชื่อ», no count.
- Words, Thai: no «รอบย่าน» on the page; the lead «ขอบเดินถึง 800 ม. พบรายการ 10 จาก 16 ชุด»; the section «ขอบเดินถึง» with «ในย่าน · ขอบเดินถึง 400 ม. · ขอบเดินถึง 800 ม.» and the columns «ขอบ 400 ม. · ขอบ 800 ม.»; with 800 m chosen, the dashed line round the outline and the legend «แนวขอบเดินถึง 800 ม.».
- English: «Walkable edge 800 m» in the legend and the buttons, the section «The walkable edge», the lead «walkable edge 800 m: records of 10 of the 16 datasets»; the tip «Several datasets here · Click for the list»; the pin named «True Digital Park»; `window.__citymeterI18n.missing` 0.
- คลองสาน–ไอคอนสยาม (`CMN-TH-97C4FC0AAD`): it opens with its first highlight, แบรนด์หรู, chosen, whose pins stay above the centres (D-11). In the all view its six centres have `sort` 2.5 and are named on the map: ไอคอนสยาม, ไอซีเอส, เดอะ ล้ง 1919 ริเวอร์ไซด์, ตลาดท่าดินแดง, Phaya Mai Market, เดอะไลฟ์เฮ้าส์ เจริญนคร.
- 393 px: two same-origin frames 393 × 740 in one tab, ปุณณวิถี in Thai and English: the centre named beside its pin in both; the page does not scroll sideways (scroll width 393); the sheet's «ขอบเดินถึง» buttons on one row in Thai, two rows in English, nothing cut. The shell fell back to its light map in the frames (three maps in one tab), which is the harness, not the release.

### Not done

- Production: waits for the owner's word on pull requests #27 and #28 and the publish; `npm run verify:live` and the live walk follow.
- Light theme not walked on the preview; not walked on a phone itself.
- This section is the only change after `4088074`; the preview ran at `4088074`.

## Release 0.4.0 — 25 พ.ย. 2569

Owner 2026-11-25 08:15 ICT: update the demo as recommended and ask ChatGPT to reorganise the central neighbourhood registry tabs to match linked datasets and accommodate the changes. The web: the recommended option of each of D-1 … D-9 of the proposal (`handoff/around/decisions.json`). The sheet: below. Built on main after 0.3.0 (`24a3017`).

### Local

- `npm test` 182: 182 pass, 0 fail. `node scripts/check-lds-parity.mjs` against `Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…2d96`): 130 ok, 0 failed.
- Local renders: Thai and English at desktop and 393 px, light and dark (pull request #26).

### Independent review

- A read-only reviewer rebuilt `data/around.json` byte for byte, recomputed all 4,806 cells in UTM and checked the D-4 rule, the level rule, accessibility and English: 1 must-fix, 4 should-fix, 11 minor, all fixed in `93676c2`. The must-fix: Ekkamai Corner, 0.2 m outside เอกมัย, was listed inside while the table counted it around; it is near at under 1 m now (166 centres inside 93 outlines, 356 pairs near, 256 linked). The last three points of its re-check: `e1ae969`.

### Live (UTC, 2026-11-25)

- The owner at 11:08 ICT: approved merging and publishing. Pull request #26 merged 04:09:01 as `f72036b`. `npm run verify:live` (GitHub Pages) 04:15:00: 1206 ok, 0 failed. A first pass had 3 mismatches (`PRODUCT_STATEMENT.md`, `js/app.js`, `js/panel.js`) against a manifest built at `93676c2`; rebuilt at `f72036b`, 1206 / 1206.
- citymeter.pages.dev: this session's own access to the publisher was refused twice and not worked around. On the owner's word (11:31 ICT: authorise Claude to start the publishing workflow in Chrome), once he had signed in to GitHub in his Chrome (12:39 ICT), the workflow was run there by hand with publish on: run 185 (45555162326), 51 s, success; release assembled 05:40:32; the demo family check passed on the built site and live (hub = 18, shell 0.6.4).
- Chrome on citymeter.pages.dev, 05:41–05:51: `release.json` names `f72036b`, version 0.4.0, cache tag `20261125-r1`. Bytes against the manifest of `f72036b`, SHA-256 per file: `data/around.json`, `data/neighborhoods.json`, `data/boundaries.geojson` equal; `data/rings/` and `data/records/`, 395 files each, equal as one sha256sum list each (`5548fe62…`, `51f03665…`); `data/condo/` 227 and `data/building-units/` 77, their paths read from the live index files, equal as one list each; the other 81 published files equal as one list (about 06:44, after a first pass on the start of each hash). Three files are rewritten by the publisher's assembler (its README: modules under versioned `r/<digest>/` paths): `index.html` (88 versioned paths, the site's own origin), `js/shell/datasets.js` (the site's origin), `js/shell/launch.js` (the difference not examined). Not served there (served by GitHub Pages): `AGENTS.md`, `README.md`, `amendments/` (6), `docs/BUILD_CARD.md`, `handoff/` (15). The page sends a Content-Security-Policy and `X-Robots-Tag: noindex, nofollow`.
- Desktop, 1710 px window: สยาม in Thai and English — «ในย่านนี้» with four tiles (คนอยู่ ยังไม่ถึงรอบข้อมูล · นักเรียน ไม่พบ, สถานศึกษา 0 แห่ง · ห้องพัก 1,261 ห้อง, ที่พัก 7 แห่ง, with its level · ศูนย์และตลาด 5 แห่ง, with its level), the level line naming 394 and 395 neighbourhoods, the highlights with their links to the demos.
- 393 px: resizing the owner's window to 393 px cut the browser's connection (he brought it back at 13:39 ICT); the walk was then done in a same-origin frame 393 × 852 in one tab. สยาม in Thai (dark, then light) and English (light, then dark), the sheet expanded: «ในย่านนี้» with its four tiles in two columns and the level line; «รอบย่านนี้» with 800 m chosen and the inside column beside it (ที่พัก 7 · 105 · สำนักงาน* 2 · 14 · ศูนย์การค้าและตลาด 5 · 22); in English the three switch buttons wrap to two lines. Scroll width 393 every time; `__citymeterI18n.missing` 0. The demo's theme setting in his browser was put back to «auto», as it was.
- Desktop with `f.around=800`: the line at 800 m round สยาม in long dashes, under the outline, and the map framed to it.

### Registry sheet (ICT, 2026-11-25)

- The owner at 11:08: review complete, tab reorganisation approved (the condition of D-6: the candidate review no longer writes the sheet). Layout round: ChatGPT (Work mode, the 02 CityMETER project) from the brief `02-CityMETER__neighbourhood-registry-tab-layout-chatgpt-brief__v1__2026-11-25` (Drive, 03_OUTPUTS_AND_EXAMPLES), sent 11:20. It stopped once at its own check on nine display labels of links that still named old tabs (eight open by gid, one a PDF); Claude, who wrote the brief, answered that they are no stop condition, and it went on.
- Read back by Claude (about 11:47) through the sheet's own read-only view: 33 tabs, their names, gids and order as the brief; `00_README` rows 2–36 equal to the brief, row 37 the document-check label; `06_DATA_DICTIONARY` 32 × 6 equal; `12_LAYER_RELEASES` the header only; the other 30 tabs keep their row counts. ChatGPT reported 11,134 formulas checked and 369 references in `04_SOURCE_CROSSWALK` updated by Sheets on the rename (its report, not counted here).
- Ledger rows (NL-S1). The owner at 13:40 chose confirmed no concurrent writes, asked whether any other round would write the sheet before this job reported; the sheet's last change was then the layout round's (11:36:33). Brief `02-CityMETER__neighbourhood-registry-layer-release-rows-chatgpt-brief__v1__2026-11-25` (Drive), built at `f72036b` from the live check above, sent 13:42. ChatGPT reported that its T0 passed and that it stopped, its Sheets tool not writing USER_ENTERED. Claude answered: write RAW, with F and Q as the numbers 46350 and 46351 formatted yyyy-mm-dd. It wrote `12_LAYER_RELEASES` A2:S5 (Drive last modified 13:47:04; its report: a batch update with updateCells and repeatCell) and reported reading 76 of 76 back.
- Claude's read-back (about 13:50) through the sheet's read-only view, as the query endpoint the plan names (gviz) refused it: A1:S5 equal to the brief, 76 of 76 cells (NLR-001 `inside_counts` · NLR-002 `around_counts` · NLR-003 `venue_links` · NLR-004 `glance_levels`, all `serving_derivative`); F2 shows 2026-11-24, F3:F5 and Q2:Q5 show 2026-11-25, all right-aligned as numbers are (that they are date values is an inference; ChatGPT's read gives 46350 and 46351); the 33 tabs keep their row counts but `12_LAYER_RELEASES` (1 → 5 rows) — the other tabs were compared by row count only, and ChatGPT reports it wrote nothing else. The values written are the repository's own (its layer names, files, hashes and dates); no other cell of the registry is quoted here.

### Not done

- The Dataset Registry's sheet map (`R02_SHEET_MAP`) still names this sheet's old tabs; a brief for it waits for the owner's word.
- Not walked on a phone itself: 393 px was a frame in a desktop browser.
- No preview before the publish: the publisher was not attached to this session.
- No registry export made after the rename has been built yet; the build now checks the headers of the columns it reads by position.

## Release 0.3.0 — 24 พ.ย. 2569

Owner 2026-11-24 08:15 ICT: review building coverage in Patong, Kata and Karon, consider including every Patong building and using Kamala basemap boundaries, then assess applicability to similar areas and other relevant neighbourhood types nationwide; 08:19 ถามว่าขอบป่าตองควรใกล้เคียงตัวอย่างนี้ไหม; 10:12 อนุมัติให้ทดลองสองชั้น on a two-layer trial; 13:00: replace the previous boundary for simplicity · ให้เรียกว่าป่าตอง · ให้แยกออกเป็น 2 ย่าน · use B within outer limit A and ask before making exceptions · test the same rule nationwide and ask about obstacles. The two-layer trial was taken out unreleased (`ce7b1f7`). Built on main after 0.2.6 (`f730ccc`).

### Drawing (2026-11-24)

- Where: the live demo at citymeter.pages.dev in the owner's Chrome through Claude in Chrome, `scripts/draw-outline-rule.browser.js` pasted in the page (SHA-256 `0aad564a…e140`; the fingerprint of its functions in the page, `941f36ae8ef31377`, equals the repository script's).
- Inputs read in the page, each checked by SHA-256: `/commercialdistrict/data/boundaries.geojson` = release 0.2.6's `data/boundaries.geojson` (`106ab3bf…befb3`); `/hotel/data/hotels.json` = montri-th/hotel@7fde352 `data/hotels.json` (`0d63ba36…c107`, check figures only). Basemap OpenFreeMap planet build `20261122_124456_pt`, zoom 14.
- Beach pilot (ป่าตอง, กะรน, กะตะ, กมลา, อ่าวนาง with นพรัตน์ธารา) looked at on the live basemap and sent to the owner as a picture.
- Every neighbourhood with an outline: 395 in 18.9 minutes, none failed. The export (346,432 bytes, SHA-256 `f8cf48d9…10a8`) carried out of the page in eight gzip + base64 parts, each part's SHA-256 checked against the page's, joined and decoded to the same SHA-256: `amendments/outline-rule-2026-11-24.json`.
- Classes (`scripts/rule-outlines.py review`): 197 grew and stopped, 40 split halfway in 19 shared areas, 49 ran to the 2 km box in a city's fabric, 8 ran on at 5 km, 101 unchanged (one of them a gain too small for the trace to keep: อ่าวใหญ่–เกาะพยาม).
- Preview of the amendments with the display copy standing in for the bundle (`amend --display`): 239 outlines, every one only adding area; no overlap with another outline beyond the display copy's own (10 pairs of at least 0.1 m² there, from its simplification); 192 reach at most 1 km from their registry outline (25,204 → about 40,259 ไร่), 45 further (11,017 → about 83,855 ไร่). Nothing from the preview is in the release.
- Review for the owner, in his Drive (03_OUTPUTS_AND_EXAMPLES): the sheet 02-CityMETER__outline-rule-nationwide-check__v1__2026-11-24 (395 rows, a column for his pick) and two pictures from the live demo (four examples; the 45 that reach beyond 1 km, numbered as in the sheet).

### Owner's picks (2026-11-24, 14:47–15:11 and 17:00)

- On options written after the drawing: the 45 → let the owner decide individually on the 45 neighbourhoods; the 57 of a city's fabric → keep the registry outline; arms along roads and valleys → “คงแขนไว้ตามหลัก (แนะนำ)”. Written into `amendments/outline-rule-choices-2026-11-24.json` (apply 192, pending 45, keep 57), read by `amend --choices`.
- 17:00 ICT: review the updated sheet and notes, then recommend changes. Read from the sheet (export of 17:2x): ใช้หลักใหม่ 386 rows, คงขอบเดิม 2 (พหลโยธิน 24, วัดเกต–เจริญเมือง), ดูอีกที 7 with notes (หน้านิคมลำพูน–บิ๊กซี, คานหาม–แยกทางเข้าโรจนะ, แบริ่ง–สุขุมวิท 107, ตลาดอินโดจีน–สำราญชายโขง, หอนาฬิกา–ไนท์บาซาร์เชียงราย, ปาย–ถนนคนเดิน, บ่อผุด–ฟิชเชอร์แมนวิลเลจ). Choices file: apply 192, applyTicked 37, pending 8, keep 58, unchanged 100. The 7 were redrawn in the page with his limits (industrial land use as light ground for the two by industrial estates; roads, a corridor and points for four) and shown to him as `02-CityMETER__outline-rule-owner-notes-adjusted__v1__2026-11-24.png`; four questions and the ลาดพร้าว conflict asked at 17:30.
- 17:43 ICT: limit Mukdahan’s western extent to Mukdalai School · approved the proposed treatment for the remaining neighbourhoods. Drawn in the page: มุกดาหาร west of the school ground's west edge (about 810 rai), บ่อผุด with the strip along the whole OSM beach to roads 4169/4171 (about 510 rai); picture `02-CityMETER__outline-rule-owner-notes-round2__v1__2026-11-24.png` (Drive).
- About 18:1x ICT, on two questions: industrial land for every place → apply the industrial land rule nationwide; preserve Chalong Krung’s existing boundary; จอมเทียน → “100 เมตรเหนือถนนเทพประสิทธิ์” (drawn: about 2,455 rai, stopping by itself at 2 km, no neighbour's share).
- Drawing all 395 again with industrial land as light ground (19.3 min, no error): 373 identical to the reviewed drawing; 22 differ — 6 noted places on purpose, 15 by industrial land only (drawn again without it they match the reviewed drawing exactly), and จอมเทียน, whose reviewed drawing came from tiles not fully loaded (on complete tiles: 2,835 rai at 5 km, still touching the box).
- The browser extension disconnected at 18:20 and came back with the page's state intact. Export of the 24 places whose drawing or shares changed, with every limit: 70,083 B, SHA-256 3121632c656efd5aabce7f9935a48b81b88db900d3d3b9902ef698396ef8db6e, gzip + base64 pasted into the owner's Drive sheet `02-CityMETER__outline-rule-redraw-export__v1__2026-11-24` and read back as CSV: SHA-256 matched. `amendments/outline-rule-2026-11-24-r2.json` (353,355 B, SHA-256 9d131d49…272c) is the reviewed drawing with those 24 replaced; review step: clean 196, split 40, city 49, runs-on 8, unchanged 102 (the reviewed drawing: 197 / 40 / 49 / 8 / 101 — ตลาดยิ่งรวย–สิรัชชา no longer grows).
- On the registry bundle on his Mac he answered “Try again”: the request for his Downloads folder was refused by the session's automatic check, as before, and was not worked around; he was asked to add the folder in the Claude app (+ › Add folder) or attach the files.
- 18:32 ICT: the owner did not know the bundle’s location: the bundle was found in his Drive; the Drive connector stops at 10 MB, so on his word (18:56: approved proceeding immediately) it was downloaded through his Chrome into his Downloads, which he connected to the session himself (20:15, approved to continue) and from which it was staged.

### Amend and rebuild (2026-11-24, 20:15–20:45 ICT)

- Inputs, each checked against release 0.2.6: the bundle `CityMETER • ทะเบียนย่าน ขอบเขต และหลักฐานล่าสุด.zip` (SHA-256 `f0a93400…3f6f`, as the release read it; its canonical outlines `9d1c1db7…2469`); the registry sheet exported through the Drive connector (`7fc44f7c…4dbc`, read 2026-11-24; aliases and roles as in the release; the 79 admitted codes read back again, `blockSha` `735033…`, the outline review negative exactly for the 37 drawn); the 16 demo clones at the release's commits (their dataset files' SHA-256 as in the release); the condominium research master exported the same way (`34feee42…43e1`, cells as in the release); the previous data release's outlines reproduce the release's 52 “new” marks.
- `scripts/rule-outlines.py amend amendments/outline-rule-2026-11-24-r2.json … --choices …` (1 min 43 s): 235 outlines amended (apply 190, applyTicked 38, applyNoted 7; ตลาดยิ่งรวย–สิรัชชา gains nothing), 3 drawn but kept as the registry's on his word (ฉลองกรุง–ตลาดนครฉลองกรุง, พหลโยธิน 24, วัดเกต–เจริญเมือง). Each only adds area and overlaps no other outline (the script's checks); each names the pick it answers to (`choice`), the drawing it was read from (`drawing`, the one the choices name, by SHA-256; amend refuses another) and, for the 8 he wrote about, his own words (`owner_note_th`). 235 places: 35,626 → 105,377 ไร่. Largest now: ตลาดเมืองศรีสะเกษ–สถานีรถไฟ 692 → 6,633 ไร่, ตลาดโรงเกลือ–บ้านคลองลึก 375 → 5,626, อ่างศิลา 53 → 4,264 (all three ticked by him in the sheet).
- `scripts/build-data.py` (31 s): `amendments/outline-amendments.geojson` `4f585dff…c6e0`; 395 outlines, 206.63 km² (95.03 before); 178 files of `data/` change. The 160 places not redrawn keep their counts; their highlights, pairs and ranks move only where a redrawn neighbour moved the comparison; their display outlines are identical but one (พหลโยธิน 24, about 4 m² along an edge shared with a redrawn neighbour). Overview: 69% of the luxury points of sale (239 of 345) in 0.04% of the 77 provinces' area.
- Docs brought to the shipped outlines and the new figures: `README.md`, `PRODUCT_STATEMENT.md`, `llms.txt`, `DATA_METHOD.md` §2 and §11, `handoff/PRODUCT_BRIEF.md`, `IMPLEMENTATION_PLAN.md`, `product-brief.json`, `implementation-plan.json` (the 0.3.0 trial layer they still described never shipped).

### Local

- `npm test` 170: 170 pass, 0 fail, 0 skipped. `node scripts/check-lds-parity.mjs` against `Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…2d96`, the Project's): 130 ok, 0 failed.
- Chromium through Playwright, this session (basemap tiles blocked here, so the page shows its incomplete-data notice): Thai and English at 1440 × 900 and 393 × 852 for จอมเทียน, บ่อผุด–ฟิชเชอร์แมนวิลเลจ, ตลาดอินโดจีน–สำราญชายโขง, หน้านิคมลำพูน–บิ๊กซี, แบริ่ง–สุขุมวิท 107 and ป่าตอง: the record's outline line reads “… ป่า ทุ่ง น้ำ หรือพื้นที่อุตสาหกรรม …” / “… forest, field, water or industrial land …”, with “และตามขอบที่เจ้าของกำหนด” / “and within limits the owner set” only where he set limits; no page error; no sideways scroll at 393 px, the phone sheet expanded and read in both languages.
- Not yet: the basemap under the redrawn outlines, on the preview.

### Preview (UTC, 2026-11-24)

- At 13:55 the owner found ป่าตอง, จอมเทียน and บ่อผุด still on their old outlines (142, 905, 96 ไร่): the preview had last been assembled on 2026-11-20 17:41 with Commercial District `f730ccc` (0.2.6), as its `release.json` said; nothing had run it with the pull request's head. On his word (the owner chose to run it personally) the publisher was attached to the session and run in preview mode (never production) with the override `{"commercialdistrict": "75da6cf005e0927dc115dec1ed2de3cef7942058"}`.
- Run 45409052859 stopped at fetching the sources: HTTP 503 from montri-th.github.io/factory, not this release. Run 45409189636 (13:59:44–14:01): 18 sources, 17 from their latest GitHub Pages deployment and Commercial District `75da6cf` by override; release SHA-256 `27c8eb53…445e`; the demo family check passed on the built site and live (hub = 18, shell 0.6.4); 187 files uploaded, 11,371 already there; 114 / 114 live checks.
- Chrome on preview.citymeter.pages.dev: cache tag `20261124-r3`; ป่าตอง 3,097 ไร่ (ที่พัก 653 แห่ง, the most of the 395), จอมเทียน 2,473 ไร่, บ่อผุด–ฟิชเชอร์แมนวิลเลจ 513 ไร่, each over the basemap with the record's outline line as written (with “และตามขอบที่เจ้าของกำหนด” for จอมเทียน and บ่อผุด).

### Live (UTC, 2026-11-24)

- The owner at 21:49 ICT: approved merging and publishing. Pull request #23 merged as `8ab0a71` (main `f730ccc` was already inside the branch, so main is exactly what the preview showed, plus the record of the preview); GitHub Pages deployment of `8ab0a71` 14:50:14; `npm run verify:live` 803 ok, 0 failed (a first pass had two record shards at HTTP 503, both 200 and equal on the second).
- citymeter.pages.dev: run 45419112203 (14:53:18–14:54:35, publish on): 18 sources from their latest GitHub Pages deployments (Commercial District `8ab0a71`, shell 0.6.4); release SHA-256 `1ef2acc3…b5f2`; the demo family check passed on the built site and live (hub = 18); 2 files uploaded, 11,556 already there (the preview had sent the rest); 114 / 114 live checks.
- Chrome on citymeter.pages.dev: `release.json` assembled 14:53:42 names `8ab0a71`, cache tag `20261124-r3`, data built 2026-11-24; ป่าตอง 3,097 ไร่, “ที่พัก 653 แห่ง — มากที่สุด จาก 395 ย่าน…”, the record's outline line as written. In two same-origin frames 393 px wide in one tab (389 px inside their border): จอมเทียน in English (“2,473 rai”, “… forest, field, water or industrial land and within limits the owner set …”) and บ่อผุด in Thai (“… และตามขอบที่เจ้าของกำหนด …”); no sideways scroll, no unfilled text. The frames fell back to the light map (two maps in one tab), which is the harness, not the release.
- Not done: not walked on a phone.

### Registry sheet (2026-11-24, 21:57–22:03 ICT)

- The owner at 21:57 ICT: record the 235 redrawn boundaries now (asked whether to note the 235 redrawn outlines in their registry rows as was done for นิมมาน–เมญ่า in 0.2.4).
- Tab «ชื่อกลาง», column G (สถานะขอบกลาง), the 235 rows whose code has a rule amendment: the note is inserted before the row's release tag, as in G109: “เจ้าของให้ปรับเพิ่ม 24 พ.ย. 2569 ตามหลักคลุมกลุ่มอาคาร: คลุมกลุ่มอาคารที่ต่อจากขอบเดิม ภายในพื้นที่ที่แผนที่ฐานไม่ได้ระบุเป็นป่า ทุ่ง น้ำ หรือพื้นที่อุตสาหกรรม[ แบ่งครึ่งทางกับย่านข้างเคียง][ ตามขอบที่เจ้าของกำหนด (…)] — <ไร่ของทะเบียน> → <ไร่ที่วาดใหม่> ไร่ (ขอบปรับใน montri-th/commercialdistrict amendments/outline-amendments.geojson) รอรับในรุ่นถัดไป”; the limits named for the 6 places that have them.
- How: read A1:L511 through the sheet's own CSV query in the owner's Chrome; codes and column G equal this morning's export (SHA-256); the column built in the page from the amendments and checked against the block computed here (SHA-256 equal); one paste into G2:G511 through the Name Box (checked at G2 of «ชื่อกลาง» before pasting). Read back: G2:G511 equal to the expected block, 235 cells changed, no other cell of A1:L511 changed, nothing below row 511; G109 (นิมมาน–เมญ่า) as it was. Drive: modified 2026-11-24 15:02:56 UTC by the owner's account.
- Not written: the bundle ZIP, other tabs, the registry's own outlines.

## Release 0.2.5 — 18 พ.ย. 2569

Owner 2026-11-18 17:44 ICT: replace hectares with rai or square kilometres for Thai readers; at 17:57 he chose “1” — release it as 0.2.5 through preview and live as before. Built on main after the 0.2.4 live record (`b4b579e`).

- Code: `js/model.js` (`rai`, `km2Text`, `RAI_M2` in place of `hectares`), `js/panel.js` (list line, area tile and its km² hover text, provenance, comparison head, table cell and header). Data, colours and the shell are unchanged.
- Tests 165 / 165 (`tests/data.test.js`: the formats, no row printing 0 ไร่ or 0 km², no hectare left in the page's sources).
- Local render over the shipped data, Thai and English: นิมมาน–เมญ่า reads “193 ไร่ · 0.31 ตร.กม. ตามขอบที่ปรับเพิ่ม 18 พ.ย. 2569” (“193 rai · 0.31 km² per the outline extended on 18 Nov 2026”); the smallest outline (ขัวมุงท่าสิงห์–ชุมชนเวียงยอง, 472.99 m²) “0.3 ไร่ · 0.00047 ตร.กม. ตามทะเบียน”, where 0.2.4 printed its km² as 0; the overview keeps 95 ตร.กม.; the comparison heads read “194 rai”, “312 rai”, “136 rai”; no hectare in any rendered view.

### Preview (UTC, 2026-11-18)

- preview.citymeter.pages.dev, preview mode (never production), override `commercialdistrict` → `8e1ad2c` (pull request #20): run 44290724765 (11:00:48–11:01:58), 18 sources, 114 / 114 live checks, the demo family check passed on the built site and live (shell 0.6.3); 10 files uploaded, 9,953 already there.
- The owner's Chrome (1,710 × 819, dark): cache tag `20261118-r6`. `?at=CMI&f.neighborhood=CMN-TH-FB55C19EF1`: area tile “193 ไร่” with the hover text “0.31 ตร.กม. ตามขอบที่ปรับเพิ่ม 18 พ.ย. 2569”, the provenance line ending “193 ไร่”; `?at=CMI&cmp=CMN-TH-FB55C19EF1`: the list “1,358 ไร่ · 603 ไร่ · 193 ไร่ · 530 ไร่”, the comparison head “เชียงใหม่ · 193 ไร่”, the table header “พื้นที่ (ไร่)”; English: “193 rai”, hover “0.31 km² per the outline extended on 18 Nov 2026”, provenance “… 193 rai”, the English harvest empty (`__citymeterI18n.missing` = []); no hectare in either language.
- 393 px: the window cannot be resized, so the page was read in two same-origin frames 393 px wide in one tab — Thai dark and English light: the tile reads “193 ไร่” / “193 rai”, no overflow, number and unit never split. The shell fell back to its light map in the frames (two maps in one tab), which is the harness, not the release.

### Live (UTC, 2026-11-18)

- GitHub Pages (the owner's “1” at 17:57 ICT: preview, then live): pull request #20 merged as `f5beb48`; deployment 7881423991 succeeded (created 11:06:13); `npm run verify:live` 799 ok, 0 failed.
- citymeter.pages.dev: run 44291811340 (11:07:41–11:08:34, publish on): 18 sources from the latest GitHub Pages deployments (Commercial District `f5beb48`, shell 0.6.3), 114 / 114 live checks, the demo family check passed on the built site and live; 4 files uploaded, 9,959 already there.
- The live site in the owner's Chrome (1,710 px wide, dark): cache tag `20261118-r6`; `?at=CMI&f.neighborhood=CMN-TH-FB55C19EF1&cmp=CMN-TH-FB55C19EF1`: tile “193 ไร่”, hover text “0.31 ตร.กม. ตามขอบที่ปรับเพิ่ม 18 พ.ย. 2569”, the provenance line ending “193 ไร่”, the comparison head “เชียงใหม่ · 193 ไร่”; English in a frame 393 px wide: “193 rai”, hover text “0.31 km² per the outline extended on 18 Nov 2026”, the English harvest empty; no hectare in either language.

## Release 0.2.4 — 18 พ.ย. 2569

Owner 2026-11-18 17:05 ICT: brighten rail and extend Nimman–Maya to Maya, Rin Kham Market and Chiang Mai Polytechnic. Built on main after 0.2.3 (`bc3c730`).

- Outline: `scripts/draw-outline-amendment.py` from the bundle's `canonical-boundaries.geojson` and the OpenStreetMap ways read through Overpass (osm_base 2026-11-18T10:08:51Z) → `amendments/outline-amendments.geojson`: CMN-TH-FB55C19EF1 265,550.82 → 308,121.72 m², one polygon, no hole, the registry outline wholly inside; Maya, Kad Rin Kham, the college campus and The Wall 0 % outside the display outline; no registry outline within 1.2 km; the lodging draft ช้างเผือก–เสริมสุข 13.36 m away (13.4 m from the registry outline), overlap 0.
- Data: a rebuild with the 0.2.1 inputs and no amendment reproduced the shipped data byte for byte (only `rail.json` and `building-units/` are not the build's); with `--outline-amendments` only `neighborhoods.json`, `boundaries.geojson`, `build-report.json` and `records/CMN-TH-FB55C19EF1.json` change: six records inside (SC-015705, SC-015704, CAM-O-0e17daca5f3e17, f22dde57, POS-a75590100646, PHO-48d82bc21b7dc7d2), area 94.99 → 95.03 km², 147 other rows keep their counts with ranks or highlight strengths moved by the new peer.
- Code: `js/rail.js` (ink `--text-secondary`, `RAIL_WIDTH`), `styles.css` (legend swatch, tip marks), `js/panel.js` (`amendmentOf`, outline line, area tile, provenance), `js/app.js` (legend words), `scripts/build-data.py` (`--outline-amendments`). Tests 164 / 164 (`tests/amendment.test.js` new, a rail legibility test, one overview fixture 237 → 238). LDS parity 130 ok, 0 failed (LDS 0.9.7 file SHA-256 `d3085cbc…2d96`).
- Local, on the real map with the basemap stubbed: TH and EN × light and dark — the outline line, area tile and provenance read as written; rail paint `#5F635A` light, `#C4CECA` dark.

### Preview (UTC, 2026-11-18)

- preview.citymeter.pages.dev, preview mode (never production), override `commercialdistrict` → `67bf57f` (pull request #18): run 44286014114 (10:30:14–10:31:17), 18 sources, 114 / 114 live checks, the demo family check passed on the built site and live (shell 0.6.3).
- On the real basemap, the owner's Chrome (1,710 × 819): cache tag `20261118-r5`. Bangkok in plan at zoom 12 and 15, light and dark: the rail reads apart from the roads (dark grey on white roads in light, light grey on dark roads in dark) and stays under the coloured outlines. `?at=CMI&f.neighborhood=CMN-TH-FB55C19EF1`: plan (light, Thai) and 3D (dark, English) both frame the extended outline across Huay Kaew Road with Rincome night market and NightOut Market inside; the panel reads “ฉบับร่าง ปรับเพิ่ม 18 พ.ย. 2569 ให้รวมเมญ่า กาดรินคำ The Wall และวิทยาลัยสารพัดช่างเชียงใหม่ ตามหลักเกณฑ์ขอบย่าน รอทะเบียนรับในรุ่นถัดไป ยังไม่ตรวจภาคสนาม” and in English “draft, extended on 18 Nov 2026 to take in Maya Lifestyle Shopping Center, Kad Rin Come Night Market, The Wall and Chiang Mai Polytechnic College under the registry's outline rules; awaiting the registry's next release; not yet walked”; nothing left in Thai. The theme switch was set back to the reader's “auto”. Not walked at 393 px.

### Live (UTC, 2026-11-18)

- GitHub Pages (the owner's approved immediate merge and publication, answering the preview report; he also kept The Wall in the outline): pull request #18 merged as `83255fd`; deployment 7880840695 succeeded (created 10:39:09); `npm run verify:live` 799 ok, 0 failed.
- citymeter.pages.dev: run 44287626174 (10:40:31–10:41:24, publish on): 18 sources from the latest GitHub Pages deployments (Commercial District `83255fd`, shell 0.6.3), 114 / 114 live checks, the demo family check passed on the built site and live; 2 files uploaded, 9,961 already there from the preview.
- The live site in the owner's Chrome (1,710 px wide, dark): cache tag `20261118-r5`; `?at=CMI&f.neighborhood=CMN-TH-FB55C19EF1` opens the extended outline in 3D at zoom 16.35 with Rincome night market and NightOut Market inside, the first highlight ศูนย์การค้าและตลาด 4 แห่ง (23rd of 395), the outline line, area tile and provenance as on the preview; rail ink `#C4CECA`, widths 1.4 / 2.2 / 3.2 / 4.6 px; Siam in English at zoom 15.62 with the 8 rail layers, the legend “Rail”, nothing left in Thai. Not walked at 393 px.
- Registry sheet (the owner's record the amendment): tab ชื่อกลาง, row 109 (`A109` = CMN-TH-FB55C19EF1, checked in the Name Box before writing), column สถานะขอบกลาง (`G109`) only: the note goes before the outline version, as the sheet's other notes do — “ขอบร่างปิดตามแนวจริง — ไม่ทับย่านอื่น • เจ้าของขอปรับเพิ่ม 18 พ.ย. 2569: รวมเมญ่า กาดรินคำ The Wall และวิทยาลัยสารพัดช่างเชียงใหม่ ข้ามถนนห้วยแก้ว (ขอบปรับใน montri-th/commercialdistrict amendments/outline-amendments.geojson) รอรับในรุ่นถัดไป • 2026-11-15-context-2”. Pasted through the owner's Chrome (skill `edit-google-sheet-of-record`) and read back: the cell's SHA-256 matches the text written (265 characters), and of the tab's 511 lines only line 109 changed, in that one column.

## Release 0.2.3 — 18 พ.ย. 2569

Owner 2026-11-18 15:32 ICT: show rail stations and lines subtly around and between commercial districts to illustrate connections; 15:43: fit the map to the selected neighbourhood. Built on main after 0.2.2 (citymeter-shell 0.6.3, merged by the family sync at 07:57Z).

- Rail data: `scripts/build-rail.py` from montri-th/transit @`ad857b0` → `data/rail.json` (104,660 bytes): 17 lines (10 in service, 7 under construction; 16 with an alignment), 305 station rows (195 · 106 · 4 not confirmed), 18 interchange groups, 176 national stops. `data/transit.json`, `data/rail-lines.geojson` and `data/layer-srt.json` are byte-identical at `25711bc` (the commit the dataset สถานีราง was built from) and `ad857b0`; `transit.json` SHA-256 `0916636a…bb18` equals the dataset's own (`tests/rail.test.js`).
- Code: `js/rail.js` (new module, in the import map), `js/app.js` (rail load and install on every style; station tip; legend item; `fitNb` through the shell's `fitBuilding`; the phone sheet opens before the fit and is read at rest), `js/layers.js` (`framePoints`, `convexHull`, `FIT_*`), `index.html`, `styles.css`, `js/lang-en.js`; `js/panel.js` (the lodging provenance link points at §2a). Tests 160 / 160 (`tests/rail.test.js`, `tests/frame.test.js` new). LDS parity 130 ok, 0 failed (LDS 0.9.7 file SHA-256 `d3085cbc…2d96`).
- Local, on the real map (MapLibre 5.6.2 from the local copy with the pinned SRI hashes; the basemap stubbed — this sandbox cannot reach the tile host — so streets, the OpenStreetMap railway and map text do not draw here):
  - Framing, share of the free map the outline takes (the larger of width and height), before → after, desktop 1440 × 900 / phone 393 × 852: 3D desktop 0.04–0.42 → 0.23 (68 m outline, held at the 200 m view) and 0.73–0.77; plan desktop 0.07–0.89 → 0.31 and 0.74–0.78; 3D phone 0.02–0.48 → 0.12 and 0.76; plan phone 0.05–0.66 → 0.28 and 0.76. Every outline wholly inside the free map before and after, also when the phone's sheet was closed before the tap. Six outlines from 68 m to 2,965 m across.
  - Rail: layer order lines and dots between the basemap's roads and the 3D buildings, squares and names above the buildings under the basemap's labels, the neighbourhood outlines on top; the basemap's `rail` and `transit` hidden; light and dark, desktop and 393 px; the tip at Sukhumvit (MRT) reads “สุขุมวิท · MRT สายสีน้ำเงิน · เชื่อมกับ อโศก (BTS สายสุขุมวิท) ตามผังเครือข่าย” and in English “Sukhumvit · MRT Blue Line · Connects with Asok (BTS Sukhumvit Line) on the network map”; the map credits carry the rail line.
  - English harvest (national, Bangkok, Siam, Siam under สถานีราง, lodging, a comparison): nothing left in Thai, no page error.

### Preview (UTC, 2026-11-18)

- preview.citymeter.pages.dev, the family's publisher in preview mode (never production) with the override `commercialdistrict` → the pull request's head: run 44274008705 (09:14:07–09:14:56, `7bf7965`) and run 44274480583 (`f4203b2`): 18 sources, 114 / 114 live checks, the demo family check passed on the built site and live (shell 0.6.3).
- On the real basemap, the owner's Chrome (1,720 × 819, dark): cache tag `20261118-r4`; Bangkok at zoom 12.4 draws the OpenStreetMap railway (12 pieces in view), 16 urban line pieces, 92 stations and 17 national stops, the basemap's `rail` and `transit` hidden, the legend's ระบบราง shown; Siam opens framed in 3D at zoom 15.71 with the station names สนามกีฬาแห่งชาติ and สยาม drawn; the tip at Asok reads “อโศก · BTS สายสุขุมวิท · เชื่อมกับ สุขุมวิท (MRT สายสีน้ำเงิน) ตามผังเครือข่าย” — “ตามผังเครือข่าย” wrapped at `7bf7965` and stays on one line at `f4203b2`.

### Live (UTC, 2026-11-18)

- GitHub Pages (the owner's approved immediate merge and publication, answering the preview report): pull request #16 merged as `5daef49`; deployment 7879454269 succeeded (created 09:35:46); `npm run verify:live` 797 ok, 0 failed (the first pass had two 503s on `data/records/CMN-TH-CE586C2DBC.json` and `CMN-TH-X6FC536C3BF.json`; the rerun was clean).
- citymeter.pages.dev: run 44277784553 (09:38:14, publish on): 18 sources from the latest GitHub Pages deployments (Commercial District `5daef49`, shell 0.6.3), 9,962 files, 114 / 114 live checks, the demo family check passed on the built site and live; 2 files uploaded, 9,960 already there from the previews.
- The live site in the owner's Chrome (1,720 px wide, dark): cache tag `20261118-r4`; `?f.neighborhood=CMN-TH-0001` opens Siam framed in 3D at zoom 15.79 with the 8 rail layers, the station names สนามกีฬาแห่งชาติ and สยาม, the basemap's `rail` and `transit` hidden and the rail credit first in the map's credits; in English, ตลาดพลู opens framed at zoom 16.49, the legend reads “Rail”, the credits read “Rail: CityMETER Transit 31 Oct 2026, from OTP GTFS (CC BY 4.0) and OpenStreetMap (ODbL)”, nothing left in Thai. Not walked on the live site at 393 px (the window kept its width); the phone framing was measured locally with the same map code (above).

## Release 0.2.1 — 18 พ.ย. 2569

Owner 2026-11-18 14:08 ICT, answering three questions of the 0.2.0 report: publish, register the neighbourhood, replace the same-named file and discard its predecessor; then, asked how many of the lodging screen's 79 new areas the registry should admit and how the demo should follow: include all 79 and update and publish the demo immediately.

- Registry (the sheet itself, through the owner's Chrome, skill `edit-google-sheet-of-record`): tab `ชื่อกลาง` rows 433–511 appended after its 431 rows — 79 rows × 12 columns (854 cells with a value): code `CMN-TH-<hex>` for the screen's `LP-NEW-<hex>` (no collision), name and province of the screen, name source “ร่างชื่อจากผลคัดย่านที่พัก”, the proposal id as linked source id, outline status (37 “ขอบร่างจากผลคัดย่านที่พัก — รอตรวจตามหลักเกณฑ์ขอบย่าน”, 9 of them with “ผลคัดยังพักไว้: หลักฐานบริการที่เชื่อมถึงยังไม่ครบ”; 42 “ยังพักไว้ — หลักฐานไม่พอปิดขอบ” with the screen's outline review), role “ที่พัก ท่องเที่ยว และวัฒนธรรม” where the screen found a lodging core (64) and “รอประเมินบทบาท” otherwise (15), status “รหัสย่านหลักใช้งาน”. The rows were built in the page from a compact spec and pasted as one block; read back through the sheet's own CSV query, their SHA-256 equals the local one (`52b7164e69d8242a…`, `meta.registry.admitted.rowsSha256`) and row 432 is unchanged; the sheet's table extended to row 511; no validation dialog. Tab `เริ่มที่นี่`: B40 (the lodging row) now ends “บริเวณใหม่ 79 แห่งรับเป็นรหัสกลางแล้ว 18 พ.ย. 2569 ดูแถว «รับย่านที่พักเข้าทะเบียน»” in place of “ยังไม่รับเป็นรหัสหรือขอบย่านใหม่”, and A50:B50 records the admission; both read back exactly. One go-to-range jump left L433 in an empty cell editor; Escape closed it and the read-back of L432:L434 was still exact. Not changed: the bundle ZIP in Drive (its GIS files keep 358 outlines until the registry's next release), the lodging tab and every other row.
- Code: `scripts/build-data.py` (`--admitted`, `--admitted-on`; the build checks the admitted set is the screen's 79 new areas, the drawn 37 match, no code collides; `meta.lodging.admitted`, `admittedOn`, `aliases`; `meta.registry.admitted`; held codes with `screen: 'lodging'`; totals `codes` 449, `admitted` 79), `js/model.js` (`canonicalId`, the old id in the search, `scopePending` by `screen`), `js/app.js` (filter words; `f.neighborhood` and `cmp` through `canonicalId`), `js/panel.js` (outline line “รับเป็นรหัสกลาง 18 พ.ย. 2569 รอตรวจตามหลักเกณฑ์ขอบย่าน”, held lodging names, totals copy, “ย่านที่พักรับเข้าทะเบียน”), `index.html` (filter ย่านที่แสดง, legend title, help step, description), `js/lang-en.js`, `js/layers.js` (note only).
- Data: the same 395 outlines and counts as 0.2.0; the 37 lodging rows and the 42 held names carry their central codes; `data/records/` renames the 37 shards. Deterministic (PYTHONHASHSEED 1 and 77 give the same bytes).
- Local (Chromium through Playwright, no basemap here): the national view says “ย่านที่พักรับเข้าทะเบียน 37 ย่าน” and “ทะเบียนย่านกลาง 449 รหัส …”; ย่านที่แสดง lists ขอบตามหลักเกณฑ์ทะเบียน (358) · ขอบร่างจากผลคัดที่พัก (37) · ใหม่ในรุ่นนี้ (52); `?f.neighborhood=LP-NEW-0FE7CF185C` opens วัดเกต–เจริญเมือง as `CMN-TH-0FE7CF185C` and rewrites the address; `cmp` with two 0.2.0 ids keeps both; searching บางน้ำจืด lists “รหัสกลางจากผลคัดย่านที่พัก ยังพักการปิดขอบ”; searching `LP-NEW-0FE7` finds the area; English: no missing string in any view (harvest); 393 px: no horizontal scroll; no page error. `npm test` 147 pass, 0 fail · `check:lds` 130 ok · ESLint clean on the changed files.

### Live (UTC, 2026-11-18)

- Preview before merging: run 44260848564 stopped at its first step (an override named `montri-th/commercialdistrict`; the publisher takes the repository's own name); run 44260939066 (07:42:10–07:43:04, preview, override `commercialdistrict` → `dc27903`): 108 / 108 live checks, the family check passed before upload and live. The owner's Chrome, 07:43–07:45: a `release.json` fetched past the cache (assembled 07:42:34) names Commercial District `dc27903`, version 0.2.1, tag `20261118-r2`; the first open still showed the cached 0.2.0 page, the second stayed on its loading card for more than 20 s (console tracking not yet on), the next opened normally: `?neighborhood=LP-NEW-0FE7CF185C` became `?at=CMI&f.neighborhood=CMN-TH-0FE7CF185C`, the outline line reads “ขอบร่างจากผลคัดย่านที่พัก รับเป็นรหัสกลาง 18 พ.ย. 2569 รอตรวจตามหลักเกณฑ์ขอบย่าน ยังไม่ตรวจภาคสนาม”, both lodging areas of Chiang Mai draw dotted under their central codes; the national view says “ย่านที่พักรับเข้าทะเบียน 37 ย่าน ขอบร่างจากผลคัด รับเป็นรหัสกลาง 18 พ.ย. 2569” and ย่านที่แสดง (358 · 37 · 52); searching บางน้ำจืด lists “รหัสกลางจากผลคัดย่านที่พัก ยังพักการปิดขอบ”; no console error.
- GitHub Pages: pull request #13 merged as `26f968f` (07:45:16); deployment succeeded 07:45:59; `npm run verify:live` 795 ok, 0 failed (the first pass had one 503 on `js/breadcrumb.js`; the file answered 200 with 1,359 bytes on a re-fetch and the rerun was clean).
- citymeter.pages.dev (the owner's revise and publish immediately): run 44261697746 (07:48:00–07:49:03, publish on): 17 sources, 9,571 files, release SHA-256 `8758c0eb…101a`; the family check passed before upload and on the live site (hub=17, shell 0.6.2, Commercial District `26f968f`); 2 files uploaded, 9,569 already there; 108 / 108 live checks. The owner's Chrome, 07:49–07:50: `release.json` (assembled 07:48:26) names Commercial District `26f968f`, version 0.2.1, tag `20261118-r2`, shell 0.6.2, and all 17 demos on shell 0.6.2; `?neighborhood=LP-NEW-0FE7CF185C` opens วัดเกต–เจริญเมือง as `CMN-TH-0FE7CF185C` with the address rewritten, the outline line above, its badges and three figures, and both lodging areas of Chiang Mai dotted under their central codes; English: no missing string, “37 lodging areas admitted to the registry · draft outlines from the screen, central codes since 18 Nov 2026”, filter “Show”; a 393 × 852 frame: no horizontal scroll, the figures in one column, nothing past 393 px; no console error.

## Release 0.2.0 — 18 พ.ย. 2569

Owner 2026-11-18 13:09 ICT: check registry additions and adapt the demo to the stated user benefits. On the lodging screen's 268 proposals (asked: show none, the 189 on existing neighbourhoods, or the 79 new areas too): option 2 and inclusion as registered neighbourhoods. Download of the bundle through the owner's Chrome: approved to download the bundle.

- Inputs: the owner's export of the registry sheet (release 2026-11-17-commercial-recovery-9, read 2026-11-18, export SHA-256 `6e233a5a…`); the bundle «CityMETER • ทะเบียนย่าน ขอบเขต และหลักฐานล่าสุด.zip» from Drive (102,984,550 bytes, modified 2026-11-18 05:56 UTC, SHA-256 `f0a93400…`), its outlines restored from the lossless literal with every SHA-256 of the recipe checked (`9d1c1db7…`); the 16 demo repositories at their `main` of 2026-11-18.
- Registry against the data of 16 Nov (Observed fact): 370 codes, none added or removed; 15 held codes now closed (most renamed); 2 still held; 10 collections; the 343 outlines drawn before are the same shapes (131 re-serialised, area and intersection over union unchanged). Lodging screen: 268 proposals (193 supported, 75 held), 189 on existing codes, 79 new areas of which 37 have a review draft, none admitted as a central code; the 37 drafts overlap no registry outline (measured).
- Upstream data changed since 0.1.x: Factory (`data/factories.json`, checked 2026-11-16) and Industrial Estate (`industrialestate/data/estates.json`, 46 → 69 located estates, built 2026-11-17).
- Code: `scripts/build-data.py` (`--lodging`, `--prev-canonical`, `--condo-read-on`; lodging areas appended after the registry's outlines; `rows[].kind`, `added`, `lodging`; pending lodging names), `scripts/restore-bundle-member.py` (new), `js/model.js` (`KINDS`, `kindMatch`, kind in `scopeRows`/`scopePending`), `js/app.js` (`f.kind`, filter, chips, set-kind/clear-kind), `js/panel.js` (lodging screen section with its four-part provenance, kind badges, “ย่านใหม่ในข้อมูลรุ่นนี้”, kind words in lists and the table, totals copy), `js/layers.js` (dotted outline for lodging areas), `index.html` (filter ประเภทย่าน, legend, help step, description), `styles.css` §14, `js/lang-en.js`.
- Data: 395 outlines (358 + 37), 94.99 km², 8,193 records inside; 54 names without an outline (2 held, 10 collections, 42 lodging areas); 395 record shards. The build is deterministic (PYTHONHASHSEED 1 and 77 give the same bytes). Nothing internal of the lodging screen in the data (tests/lodging.test.js).
- Local (Chromium through Playwright, no basemap here): the national view opens with “69% … อยู่ในย่าน 395 แห่ง … 0.018%” and “ย่านใหม่ในข้อมูลรุ่นนี้” (15 + 37); ประเภทย่าน lists ย่านในทะเบียนกลาง (358) · ย่านที่พักจากผลคัด (37) · ใหม่ในรุ่นนี้ (52); “ดูย่านใหม่บนแผนที่” writes `f.kind=added` (52 rows); a lodging area (วัดเกต–เจริญเมือง) opens with its badges and the screen first; นานา shows the screen after “จุดเด่นที่สัมพันธ์กัน”; searching บางน้ำจืด lists the undrawn lodging area with its status; English has no missing string; 393 × 852: no horizontal scroll, the figures in one column; no page error. `npm test` 146 pass, 0 fail · `check:lds` 130 ok · ESLint clean on the changed files.

### Live (UTC, 2026-11-18)

- Preview before merging: run 44252982702 (06:39–06:40, preview, override `5c6924e`) to preview.citymeter.pages.dev; `release.json` names Commercial District `5c6924e`, version 0.2.0, tag `20261118-r1`. The owner's Chrome: the national view opens with “69% … อยู่ในย่าน 395 แห่ง … 0.018%” and “ย่านใหม่ในข้อมูลรุ่นนี้” (15 + 37); วัดเกต–เจริญเมือง (`LP-NEW-0FE7CF185C`) opens with its two badges, buildings inside its outline only, the screen's section (5 and 29 lodging places within 400 and 800 m, 1,016 rooms/units, the services, “ร่างบริเวณใหม่ รอตรวจชื่อและขอบ”) and its provenance; `?at=CMI&f.kind=lodging` keeps the 2 lodging areas of Chiang Mai, chips ย่านที่พักจากผลคัด and เชียงใหม่, filter count (2).
- After the preview, one commit `7d3366c`: in the lodging figures a distance and its unit stay on one line (`nw()` round “400 ม.” and “800 ม.”). Checked locally (`npm test` 146 pass; the three labels whole; one column at 393 px); not on the preview.
- GitHub Pages: pull request #11 merged as `213b73d` (06:42:44); deployment succeeded 06:43:22; `npm run verify:live` 795 ok, 0 failed (the first pass had one 503 on `js/shell/navigation.js`; the file answered 200 with 18,460 bytes on a re-fetch and the rerun was clean). The owner's Chrome on montri-th.github.io, 06:46–06:49: `?neighborhood=LP-NEW-0FE7CF185C` becomes `?at=CMI&f.neighborhood=LP-NEW-0FE7CF185C`, title “ย่านวัดเกต–เจริญเมือง · CityMETER”, every tag `20261118-r1`, the badges “ย่านที่พัก · ขอบร่างจากผลคัด” and “ใหม่ในรุ่นนี้”, the three figure labels each with “400 ม.” or “800 ม.” in one `.nowrap`, the status and the four-part provenance. At zoom 14.1 the layer `nb-line-lodging` draws both lodging areas of Chiang Mai (`LP-NEW-5CAEA7F9C8` ช้างเผือก–เสริมสุข and `LP-NEW-0FE7CF185C`) with dash 0.1/2 and round caps and `nb-line` only registry outlines; ช้างเผือก–เสริมสุข seen dotted on screen; the open neighbourhood's own outline is the solid selection line.
- citymeter.pages.dev: the first production dispatch from the session (about 06:45) was refused by the session's permission check; the owner then approved option 1 approved for publication (07:08). Run 44256714066 (07:09:47–07:10:47, publish on): 17 sources, 9,571 files, release SHA-256 `c6b58bd1…af7`; the family check passed before upload and on the live site (hub=17, shell 0.6.2, Commercial District `213b73d`); 5 files uploaded, 9,566 already there (the preview had uploaded the bytes of 0.2.0); 108 / 108 live checks. The owner's Chrome, 07:11–07:13: `release.json` (assembled 07:10:09) names Commercial District `213b73d`, version 0.2.0, tag `20261118-r1`, shell 0.6.2, and all 17 demos on shell 0.6.2; the national view reads “… อยู่ในย่าน 395 แห่ง ที่กินพื้นที่ 0.018% ของประเทศ” with “ย่านใหม่ในข้อมูลรุ่นนี้” and ประเภทย่าน (358 · 37 · 52); วัดเกต–เจริญเมือง from its address opens with its badges, the three figures with “400 ม.” and “800 ม.” whole, the status and the provenance, and both lodging areas of Chiang Mai on `nb-line-lodging`; English (`lang=en`): no missing string, the badges, figures, status and filter in English; a 393 × 852 frame: no horizontal scroll, the figures in one column, nothing of the lodging section past 393 px, the light theme's badge text rgb(95, 99, 90) on rgb(252, 252, 250) (inside the frame the map showed its lighter-map notice: a second map in the same tab); no console error.

## Release 0.1.4 — 16 พ.ย. 2569

Owner 2026-11-16, looking at 0.1.3 on citymeter.pages.dev (23:27 and 23:28 ICT): should highlighted venues appear first when selecting a neighbourhood and surrounding 3D buildings look odd. Seen in Chrome on production at Siam before the change: the bar opened on “ทั้งหมด” (every pin alike, no names), and the focus tier rose as a square 2,645 m wide round the neighbourhood (the University rule of a campus's surroundings: max(1,000 m, half the outline's box + 800 m) from its centre; Siam's box is 1,045 × 725 m), wider than the neighbourhood itself.

- Code: `js/records.js#resolveChosen` (new; the bar's “ทั้งหมด” is `ALL`, `f.show=all`), `js/app.js` (`selectNb` clears a pick made elsewhere, `setLens`, `chosenSet`, `subjectRegions` and `massingRegions`: the outline only, the camera's cell an anchor of the fade), `js/regions.js` (`siteContextRegions` and its two figures removed). No data changed.
- Local (Chromium through Playwright, no basemap here): Siam opens with แบรนด์หรู pressed and five names beside its pins, no `f.show` in the address; choosing ร้านอาหาร writes `f.show=restaurant`; opening คลองสาน–ไอคอนสยาม from the panel returns to its own first highlight (แบรนด์หรู); “ทั้งหมด” writes `f.show=all` and stays after a reload; reading by Hotels (`m=hotel`) chooses the hotels; English reads the same; no page error. `npm test` 140 pass, 0 fail · `check:lds` 130 ok · ESLint clean on the changed files.

### Live (UTC, 2026-11-16)

- Preview before merging: run 43909786491 (16:38, preview, override `16504d0`) to preview.citymeter.pages.dev; `release.json` names Commercial District `16504d0`, version 0.1.4, tag `20261116-r5`. The owner's Chrome (dark theme, page 1710 × 871), the same path as the owner: Bangkok → search สยาม → Siam. แบรนด์หรู opens pressed, names beside its pins (Richard Mille Siam Kempinski…, SIAM SWISS Siam Square, GENTLEWOMAN Siam Square…, FREITAG Store Siam by Pronto…), the other sets as small dots; buildings rise inside the outline only; one zoom step out, no block of buildings round it; no failed request.
- GitHub Pages: pull request #8 merged as `bd0c695` (16:41:04); deployment succeeded 16:41:47; `npm run verify:live` 743 ok, 0 failed.
- citymeter.pages.dev: run 43910520250 (16:42, publish on): 108 / 108 live checks; the family check passed before upload and on the live site (hub=17, shell 0.6.2, nothing missing or extra). The owner's Chrome, before 16:44: `release.json` names Commercial District `bd0c695`, version 0.1.4, tag `20261116-r5`, shell 0.6.2; Siam from its address opens with แบรนด์หรู pressed and five names, no failed request.

## Release 0.1.3 — 16 พ.ย. 2569

Owner 2026-11-16 (20:55–20:57 ICT): make neighbourhood points clickable for details, add condominiums from the registry dataset, distinguish pins with clearer colours and symbols, and identify each on hover. On a draft with a dataset glyph inside each pin (21:21): icons inside the symbols add little; asked for a direction, the owner chose **viewing one dataset at a time**.

- Data: `data/records/` (343 shards, one per closed outline; the counts equal `rows[].c`), `data/condo/` (7,887 points in 227 cells of 0.1°; 328 held and 131 without a point not drawn); `data/points.json` retired. Every count, rank, highlight and pair unchanged from 0.1.2 (rows compared field by field; only the order of a row's pairs changed, now the highlights' order and the same on every run).
- Code: `js/records.js` (new), `js/layers.js`, `js/map-layers.js#installRecordLabels`, `js/app.js`, `js/cues.js` (a second outline behind a pile, a dashed outline), `styles.css` §13. The glyph draft was removed before release.
- Local (Chromium through Playwright, no basemap here), Siam: the bar lists ทั้งหมด, the four highlights, the other sets and คอนโดมิเนียม; choosing แบรนด์หรู draws its pins larger with names (no name over a pin of the set), the rest as dots, writes `f.show`; the pointer names the records at Siam Paragon (luxury only while luxury is chosen); a click lists them; a record card links to its own demo with `?e=`, Google Maps and Street View, and ends with dataset · source · date · boundary. Phone 393 × 852: the card docks under the bar. English and dark theme with the condominium set: names stay as the source writes them, `missing` empty. `npm test` 139 pass, 0 fail.

### Live (UTC, 2026-11-16)

- Preview before merging: run 43888692619 (14:43, preview, override `ca502e7`) to preview.citymeter.pages.dev. The owner's Chrome (dark theme, page 1710 × 871): Siam with แบรนด์หรู chosen — the set's pins with names over the real basemap and 3D buildings; the pointer at Siam Square named TUDOR Siam Square and SIAM SWISS Siam Square; the click listed them; TUDOR's card (นาฬิกา, “เปิดในเดโม Luxury Brands”, Google Maps, Street View, dataset · source · date · boundary) opened TUDOR Siam Square in Luxury Brands on the same origin. คอนโดมิเนียม chosen: 1,153 points round Siam with names; the card of เดอะ รีเซิร์ฟ: 2 อาคาร · 8 ชั้น, appraisal median 137,900 baht/m², P25–P75 135,775–140,625, boundary “พื้นที่ค้นตามแหล่ง วังใหม่, กรุงเทพมหานคร · ไม่นับในตัวเลขของย่าน”. In a 393 × 852 frame of the same origin: the card of After You Dessert Cafe – Siam Center docked under the bar.
- GitHub Pages: pull request #6 merged as `c4cac3a` (14:47); deployment succeeded 14:48:35; `npm run verify:live` 743 ok, 0 failed (a first pass met one transient 503 on one shard, read again with the same bytes).
- citymeter.pages.dev: run 43890465189 (14:53, publish on): 108 / 108 live checks; the family check passed before upload and on the live site (hub=17, shell 0.6.2, nothing missing or extra). The owner's Chrome 14:55: `release.json` names Commercial District `c4cac3a`, tag `20261116-r4`, shell 0.6.2; English with Restaurants chosen: 127 pins, 6 names in view, `missing` empty.

## Release 0.1.2 — 16 พ.ย. 2569

Found on the live 0.1.1 (citymeter.pages.dev, a 393 × 852 frame of the same origin in the owner's Chrome, English, light theme): with the comparison open, “Compare neighbourhoods”, the count and three buttons were wider than the phone, and the last button (“List”) was cut at the right edge (369–411 px of 391).

- Fix (`styles.css`): in the tray header the buttons and the count keep their width and the title and the names give way with an ellipsis.
- Local (Chromium through Playwright), every visible control and heading inside the viewport in the overview, a neighbourhood, the comparison, a lens and the table, Thai and English at 393 × 852 and 360 × 780; the same probe on the live 0.1.1 found the cut button in English (comparison and lens views). `npm test` 131 pass, 0 fail.

### Live (UTC, 2026-11-16)

- GitHub Pages: deployment of `68d9e64` (pull request #2) succeeded 11:59:08; `npm run verify:live` 172 ok, 0 failed. The phone probe on that site, 393 × 852: English clean (the tray header fits); Thai with no control cut. In the table view the headless browser placed map labels at the left edge, under the table; the owner's Chrome on citymeter.pages.dev had shown no label outside the screen with the table open (0.1.1, English, between 11:54 and 11:58).
- citymeter.pages.dev: run 43862544908 (11:59:31, publish on): 17 sources, 8,947 files, release SHA-256 `004a0517…facc`, 108 / 108 live checks; the family check passed before upload and on the live site (hub=17, shell 0.6.2, nothing missing or extra).
- SSO portal (sso-citymeter.pages.dev, which takes four of these demos and the hub): run 43863093244 (12:03, publish off) selected the new production sources, passed its tests, assembled and verified the four-dataset portal; it publishes on its next scheduled run. Not deployed by this release.
- The owner's Chrome once it reconnected, citymeter.pages.dev, 12:09:23–12:09:44: 17 / 17 pages consistent (Commercial District `68d9e64`, 0.1.2, tag `20261116-r3`, key `0204115a…`); in a 393 × 852 frame of the same origin, English, dark theme, the comparison open: “Compare neighbour…”, 3/4, Clear, Collapse and List all inside the screen (List ends at 383 px), no horizontal scroll, no map label outside the screen with the table open, `missing` empty.

## Release 0.1.1 — 16 พ.ย. 2569

Found on the live 0.1.0 (citymeter.pages.dev, the owner's Chrome, page 1710 × 871, after 18:40 ICT): “เทียบ 3 ย่านที่เด่นหลายด้าน” opened the comparison, but the camera framed the three neighbourhoods as if the tray were closed, so the southernmost (กิมหยง–ลีการ์เดนส์, Songkhla) sat under the tray. The legend moves above the tray only after it opens (`syncBottomPanel`, next frame), and the camera read the legend before it moved.

- Fix (`js/app.js`): with the comparison open on a wide screen, `cameraPadding()` frames the strip above the tray and right of the legend (the phone keeps its own rule); opening the tray from its own button frames the compared neighbourhoods again (`openInsights`). Cache tag `20261116-r2`.
- Local (Chromium through Playwright, no basemap here), the compared neighbourhoods' outlines projected with the map: all inside the strip (above the tray, below the toolbar, clear of the legend) after “เทียบ 3” and again after closing and reopening the tray — 1710 × 871, 1540 × 784 and 1440 × 900 for the whole country, 1440 × 900 in Bangkok, 393 × 852. No page error. `npm test` 131 pass, 0 fail; ESLint 0 errors.

### Live (UTC, 2026-11-16)

- GitHub Pages: deployment of `c919bd1` (pull request #1) succeeded 11:51:29; `npm run verify:live` 172 ok, 0 failed.
- citymeter.pages.dev: run 43861441168 (11:51:51, publish on): 17 sources, 8,947 files, release SHA-256 `02227a76…e229`, 108 / 108 live checks; the family check before upload passed. The family check on the live site warned (exit 2): 3 seconds after the upload it still read Commercial District's previous page and its static key `bb4eeb1c…`, a path the new deployment no longer has. Read again 11:53:21–11:53:34: 17 / 17 pages consistent (static key, cache tag, shell 0.6.2, a menu of 17 equal to the hub); Commercial District `c919bd1`, 0.1.1, key `5bf56c45…`, the fix in its `app.js`.
- Desktop, the owner's Chrome, page 1710 × 871: “เทียบ 3” frames the three neighbourhoods at zoom 4.17, all inside the strip (Songkhla's outline ends at 422 px, the tray starts at 470).
- English (`?at=BKK&lang=en`): the overview → ย่านสยาม → similar mixes (4 in the comparison) → the Restaurants lens → the table: `__citymeterI18n.missing` empty.
- 393 × 852 frame of the same origin (391 px inside its border): Bangkok overview in the dark theme with the Aha line and the legend in one dock; ย่านสยาม with its sheet at 34 % of the height, buildings in 3D and its records; no horizontal scroll. Light theme in English with the comparison open: `missing` empty, no horizontal scroll — and the cut button above. The test set the demo's theme back to `auto` in that browser.

## Release 0.1.0 — 16 พ.ย. 2569

From the owner (16 Nov 2026): a demo of the central neighbourhood registry in the style of the other demos, comparing each neighbourhood with the records of every Land · Location · Living demo, published as part of citymeter.pages.dev under Location. Owner's answers the same day: the address `commercialdistrict`; publish the whole set (this repository, the dataset picker of every demo, the hub, the deploy system); the registry's internal fields cut from the public build (`DATA_METHOD.md` §10).

### Local

This container, Chromium through Playwright; no basemap or building tiles here (OpenFreeMap stubbed), MapLibre 5.6.2 from npm with its Subresource Integrity values checked.

- `npm test`: 131 pass, 0 fail. ESLint: 0 errors; 2 warnings, both in `tests/terrain.test.js`, the family's file kept byte-identical to University's.
- LDS parity (`npm run check:lds -- --lds <file>`): 130 ok, 0 failed against `Landometer-Design-System-v0.9.7.md` (SHA-256 `d3085cbc…2d96`): the density.area and count 41-sample LUTs, their anchors and the cue shapes.
- Data (`data/build-report.json`): 370 codes, 343 closed outlines, 17 held without a closed outline, 10 collections; 7,636 located records inside an outline; 16 datasets. `neighborhoods.json` 321,007 bytes, `boundaries.geojson` 1,049,977, `points.json` 227,131. No registry address, export, cell, field question, source id or merge note in any published file (`tests/release.test.js`).
- One walk, 1440 × 900, Thai: search “ท่าแพ” → ย่านท่าแพ–เมืองเก่าเชียงใหม่ (`?at=CMI&f.neighborhood=CMN-TH-4FC0B8E374`) → add to the comparison → similar mixes (4 in the comparison) → the Hotel lens (`m=hotel`) → the province crumb → browser back to the neighbourhood → the table (8 rows) → a neighbourhood opened from the table. No page error.
- English: every view harvested, `__citymeterI18n.missing` empty.
- Dataset picker, citymeter-shell 0.6.2, served at `/commercialdistrict/` as on GitHub Pages, Thai and English at 1440 × 900 and 393 × 852: Commercial District under LOCATION between Camera Shops and Factory, marked as the current page, its link carries `?at=` (and `lang=en` from English); the hub link reads “ดูเดโมทั้งหมด” / “All demos”. No page error.

### Live (all times UTC on 2026-11-16; ICT is UTC+7)

- GitHub Pages: deployment of `8ecbc4f` succeeded 11:10; `npm run verify:live` 172 ok, 0 failed.
- The family release with it (skill `citymeter-demo-family-sync`): citymeter-shell 0.6.2 merged in the 15 other demo repositories 11:31:10–11:32:06 (Industrial Estate inside Factory), the hub (montri-th/CityMETER #32) 11:31:06 and the deploy repository (montri-th/citymeter-pages-deploy #9) 11:31:02; every GitHub Pages build succeeded by 11:33.
- Preview first: run 43857945672 (11:27, the open pull requests as overrides) published preview.citymeter.pages.dev; there, in the owner's Chrome, the overview, ย่านสยาม in 3D with CityMETER Building V4, the Hotel menu → Commercial District (`?at=BKK`) and the hub (17 cards; Land 4 · Location 8 · Living 5) showed no console error.
- Production: run 43858789203 (11:33:26, publish on): 17 sources, 8,947 files, release SHA-256 `74a35a44…acb1`, 108 / 108 live checks; the family check before upload and on the live site: hub=17, shell 0.6.2 everywhere, nothing missing or extra.
- Every page read again from citymeter.pages.dev, 11:40:08–11:40:18: 17 / 17 pages load the static key `/release.json` names, cache tag `20261116-r1`, shell 0.6.2, a menu of 17 with Commercial District in Location and nothing missing or extra against `/demos/demos.json` (17, shell 0.6.2).
- Menus opened on citymeter.pages.dev in same-origin frames, Hotel (Thai, English), Camera Shops (Thai), Restaurants (English), School (Thai), Hospital (English), each at 1440 and 393 px wide: Land 4 · Location 8 · Living 5, Commercial District in Location, 44 px tall, its link keeps the page's `at` (Camera Shops, a province-level page, hands `BKK`) and adds `lang=en` from English; English menus mark the 6 Thai-only demos.
- The live walk found the comparison framing of 0.1.1 above.
- Not verified: a real phone (393 px was a frame in a desktop Chrome), browsers other than Chrome.
