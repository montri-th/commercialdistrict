# CityMETER · Commercial District — data and method

How every figure on the page is made, from which file, and where its limits are. Thai first for the reader; the rules
are the contract `scripts/build-data.py`, `js/model.js`, `js/profile.js` and the tests (`tests/data.test.js`,
`tests/views.test.js`) hold. Evidence labels follow Landometer MBB §3.7: **Observed fact** (counted from the files),
**Benchmark interpretation** (a place among named peers), **Inference** (this demo's reading, never a claim the source
makes).

## วิธีนับ — อ่านตัวเลขในหน้าอย่างไร

- **ย่าน** = ย่านกลางที่มีขอบปิดในทะเบียนย่านกลาง CityMETER (ฉบับร่าง ยังไม่ตรวจภาคสนาม) รหัสกลาง `CMN-TH-…`
- **จำนวนในย่าน** = จำนวนรายการของชุดข้อมูลนั้นที่มีพิกัดและพิกัดอยู่ในขอบย่าน แต่ละชุดใช้หน่วยของตัวเอง (แห่ง สาขา ร้าน จุดขาย ทะเบียน รายการ สถานี–สาย) และ **ไม่บวกข้ามชุด**
- **ต่อ ตร.กม.** = จำนวนในย่าน ÷ พื้นที่ย่านตามทะเบียน (`area_m2` ของทะเบียน ไม่คำนวณใหม่) · ย่านที่ขอบปรับเพิ่ม (นิมมาน–เมญ่า
  18 พ.ย. 2569 §2b และย่านที่ขอบปรับตามหลักที่เจ้าของกำหนด §2c) ใช้พื้นที่ของขอบที่ปรับ วัดใน UTM แบบที่ทะเบียนวัดของตัวเอง
- **พื้นที่ย่าน** = บอกเป็นไร่ (1 ไร่ = 1,600 ตร.ม.; หน้า English เขียน rai) ตั้งแต่ 0.2.5 ตามคำเจ้าของ 18 พ.ย. 2569 ไม่ใช้เฮกตาร์ ·
  ชี้ที่ตัวเลขพื้นที่ในการ์ดจะเห็น ตร.กม. (และโปรแกรมอ่านหน้าจออ่าน) เพราะความหนาแน่นทั้งหน้าคิดต่อ ตร.กม. · พื้นที่รวมของประเทศหรือจังหวัดบอกเป็น ตร.กม.
- **ไม่มีข้อมูลในจังหวัดนี้ (—)** = ชุดข้อมูลไม่มีรายการที่มีพิกัดเลยในจังหวัดของย่าน จึงไม่รู้ ไม่ใช่ 0 · **0** = ชุดข้อมูลมีรายการในจังหวัด แต่ไม่มีรายการใดอยู่ในขอบย่าน
- **สัดส่วน** = จำนวนในย่าน ÷ รายการที่มีพิกัดของชุดนั้น (ทั้งประเทศ หรือในจังหวัด) ตัวตั้งและตัวหารอยู่ข้างตัวเลขหรือในคำอธิบายของมัน
- **จุดเด่น** = ย่านติดกลุ่มบนของกลุ่มเทียบ ทุกข้อบอกกลุ่มเทียบและจำนวน (§5)
- **มาด้วยกัน** = คู่ชุดข้อมูลที่ความหนาแน่นขึ้นลงด้วยกันในย่านทั่วประเทศ (สหสัมพันธ์อันดับ ρ, §6) — ความสัมพันธ์ ไม่ใช่เหตุและผล
- **ขอบที่ปรับตามหลักที่เจ้าของกำหนด** (0.3.0) = ขอบย่านที่วาดใหม่จากแผนที่ฐาน: กลุ่มอาคารที่ต่อจากขอบเดิม ภายในพื้นที่ที่แผนที่ฐานไม่ได้ระบุเป็นป่า ทุ่ง
  หรือน้ำ แบ่งครึ่งทางกับย่านข้างเคียงเมื่อพื้นที่ต่อกัน (§2c) แทนขอบเดิมทั้งชั้น ตัวเลขทุกตัวของย่านนั้นนับในขอบใหม่
- จำนวนรายการไม่ใช่ยอดขาย คนเดิน รายได้ หรือความต้องการ
- **ในย่านนี้** (0.4.0) = แถว 4 ช่องใต้ตัวเลขของย่าน ช่องละหนึ่งชุดข้อมูล: คนอยู่ (แบบจำลอง ยังไม่ถึงรอบข้อมูล) · นักเรียนที่ชุดสถานศึกษาบันทึก · ห้องที่ชุดที่พักบันทึก · ศูนย์การค้าและตลาด
  มาตรวัด 5 ขั้นคือระดับเทียบกับชุดย่านอ้างอิงของรุ่น (§12) ไม่ใช่คะแนน
- **ขอบเดินถึง 400 ม. / 800 ม.** (0.4.0 ชื่อ «รอบย่าน»; ชื่อนี้ตั้งแต่ 0.4.1, D-10) = รายการที่อยู่นอกขอบย่าน และห่างจากเส้นขอบไม่เกินระยะนั้น วัดเส้นตรง อีกฝั่งแม่น้ำวัดผ่านทางข้าม (0.7.5, §17) ไม่ใช่ระยะเดิน · ไม่ใช่พื้นที่ให้บริการของย่าน (พื้นที่ให้บริการ 1 · 3 · 5 กม. จากขอบ สำหรับตัวเลขคน อยู่ในแผนรอบ 2) · ค่า 800 ม. รวมค่า 400 ม. ·
  รวมรายการที่อยู่ในย่านข้างเคียง · ไม่บวกกับค่าในย่าน และไม่บวกข้ามย่าน (§12)
- **อันดับร่วม** (0.4.0) = ย่านที่มีค่าเท่ากันได้อันดับเดียวกัน จุดเด่นจึงบอกว่ากี่ย่านได้อันดับนั้นร่วมกัน (“มากอันดับ 4 ร่วม 5 ย่าน”, §5)
- **\*** (0.4.0) = ชุดข้อมูลที่มีพิกัดไม่ถึง 90% ของรายการ ในส่วน «ในย่านนี้» และ «รอบย่านนี้» แสดงจำนวนที่พบ ไม่จัดอันดับหรือระดับ (§12)
- **ชุดข้อมูลจากทะเบียนวิจัย** (0.8.0, §20) = ชุดที่ยังไม่มีเว็บเดโมของตัวเอง นับตามกติกาของทะเบียนแต่ละชุด นับในย่าน รอบย่าน และแยกประเภทได้ แต่ไม่เปิดจุดรายร้านบนหน้า
  (ทะเบียนยังไม่ให้สิทธิ์เผยแพร่พิกัด) · รายการที่ทะเบียนยังไม่มีพิกัด บอกเป็น “ทะเบียนมี N แห่งในจังหวัดนี้ที่ยังไม่มีพิกัด” ไม่ใช่ 0 ของย่าน
- **สวนสาธารณะ** (0.8.0) = พื้นที่สวนเป็นไร่จาก OpenStreetMap ไม่ใช่จำนวนสวน · **ศาสนสถาน** (0.8.0) = วัด มัสยิด โบสถ์ ศาลเจ้า จาก OpenStreetMap
  หนึ่งแห่งต่อสถานที่ เพราะทะเบียนสวนและทะเบียนวัดยังไม่มีพิกัด (§20) · แผนที่เปิดอาจยังไม่ครบทุกแห่ง
- **ขอบจากผลตรวจของทะเบียน** (0.8.0, §2g) = ขอบที่ทะเบียนตรวจระดับประเทศ 28 พ.ย. 2569 รับให้ใช้ · ขอบที่ครอบเฉพาะตัวตลาดหรือแหล่งค้า นับและอ่านได้ แต่ไม่จัดอันดับเทียบกับย่าน
- **ใคร ใช้จ่ายกับอะไร และเมื่อไร** (0.8.0, §21) = คนอยู่ · ผู้มาเยือน · คนมาทำงานและเรียน วางคู่กัน ไม่บวกรวม พร้อมที่ใช้จ่ายของแต่ละกลุ่มในขอบเดินถึง 800 ม. และสัปดาห์ 7 × 24 ที่เป็นสมมติฐาน ไม่ใช่การนับคนจริง

## 1. Sources

| Source | What is read | Identity |
|---|---|---|
| ทะเบียนย่านกลาง CityMETER (Google Sheet, internal; owner's export) | names and other names (ชื่อกลาง), the roles the registry proposes from its evidence rows (หลักฐานบทบาท), (0.2.0) the outline review of its lodging screen (ย่านที่พัก 268, column ผลทบทวนขอบ) | read 2026-11-24 for the data of 0.3.0 and 0.4.0 (`meta.registry.readOn`; first read 2026-11-18, release 2026-11-17-commercial-recovery-9) · export SHA-256 `meta.registry.exportSha256` · the tabs were renamed on 2026-11-25 (ชื่อกลาง → `01_NEIGHBOURHOODS`, หลักฐานบทบาท → `08_ROLE_EVIDENCE`, ย่านที่พัก 268 → `19_LODGING_SCREEN`; gids unchanged; the table of contents is in the registry's `00_README`): `scripts/build-data.py` reads either name and checks the headers of the columns it reads by position; the data built before the rename names the old tabs |
| Owner bundle «CityMETER • ทะเบียนย่าน ขอบเขต และหลักฐานล่าสุด.zip» (read 2026-11-18) | `national-gis/canonical-boundaries.geojson` (release 2026-11-17-commercial-recovery-9: 370 canonical codes, 358 closed draft outlines, 2 held, 10 collections; since 2026-11-18 stored as a lossless byte alias, restored with `scripts/restore-bundle-member.py`, every SHA-256 checked) and its revision summary (`gis/revision-summary.json`) · (0.2.0) the current lodging review `lodging-held78-recovery-2026-11-18`: `decision-ledger.json` (268 proposals) and `boundaries/current-all268-review-drafts.geojson` (130 review drafts) | zip SHA-256 `meta.bundle.sha256` · outlines SHA-256 `meta.bundle.boundariesSha256` · lodging revision `meta.lodging.revision` |
| 16 CityMETER demo datasets | each demo's own data file, read with the demo's own default scope (§3) | repository, file, commit and SHA-256 per dataset in `datasets[].source` |
| Province outlines | `data/provinces.geojson` (77 CityMETER production provinces) | copied unchanged from `montri-th/university@ed2f350` (SHA-256 `9f5b57ef…a8ce62`) |
| Building units | `data/building-units/` (where the 3D focus draws CityMETER Building V4 instead of OpenStreetMap) | copied unchanged from `montri-th/university@ed2f350` (index SHA-256 `b565ee80…01f75`) |
| Basemap tiles (0.3.0, §2c) | OpenFreeMap planet vector tiles at zoom 14 (building, landcover, park, landuse, water of OpenStreetMap), read in the page to redraw outlines by the owner's rule | build 20261122_124456_pt, recorded in each amendment (`amendments/outline-amendments.geojson`, `osm`) |

Neither the registry's address, its export nor its cells are in this repository; only the counts and the fields listed
in §9 are published.

## 2. Neighbourhoods

**Observed fact.** 534 outlines in 77 provinces since 0.7.8, 318.09 km² as the page draws them (§2d–§2f: 139 of the registry's commercial screen, 111.46 km²; in 0.6.1, 469 and 233.03 km² with 74 of them, 26.39 km²; in 0.5.0, 451 and 212.11 km² with 56 of them, 5.48 km²). The 395 before it, 95.03 km²: the registry's 358 closed outlines (80.86 km², registry
`area_m2` in its metric CRS, 473 m² to 2.17 km² — 0.3 to 1,358 ไร่ as the page writes it since 0.2.5; since 0.2.4 one of them extended on the owner's word, §2b) and, since
0.2.0, 37 lodging areas of its lodging screen (14.18 km², §2a). Since 0.3.0, 235 of the 395 (220 of the registry's, 15 lodging
areas) are redrawn by the owner's rule (§2c): as drawn, 206.63 km² (the registry's 182.83, the lodging areas 23.80), 1,592 m² to
10.61 km² (1.0 to 6,633 ไร่).
The registry's partition has no overlap of positive area (`meta.bundle.revision.positive_area_overlap_pairs` = 0) and
the 37 lodging areas overlap none of its outlines (measured: 0), so a point belongs to at most one neighbourhood; a
point on a shared edge goes to the first outline in order — the registry's in canonical order, then the lodging areas
(shapely `covers`). 12 codes have no closed outline (2 held, 10 collection names) and 42 lodging areas have no draft;
they are searchable and listed, never counted or drawn.

**What changed with the registry of 2026-11-17 (Observed fact).** Against the data of 16 Nov 2026 (343 closed
outlines): 15 codes that were held now have a closed draft outline, most under a new name (`rows[].added`); the 343
outlines drawn before are the same shapes (131 were written out again with their vertices in another order: area and
shape unchanged, intersection over union 1.0); no code was added or removed.

## 2a. Lodging areas (0.2.0; central codes since 0.2.1)

The registry's lodging screen (`ย่านที่พัก 268`, revision `lodging-held78-recovery-2026-11-18-r1`) proposes 268 lodging
cores from a lodging register of 30,730 records by walking 400 and 800 m on the path network from an assessment start
point, with services reached on foot; 193 are supported by the model, 75 held. 189 proposals sit on existing codes; 79
are new areas (`LP-NEW-…`). The registry has admitted none as a central code (`canonical_codes_admitted` 0; its rule:
a walking context or a draft outline does not assign a neighbourhood). Owner 2026-11-18: option 2 and inclusion as registered neighbourhoods
— the 79 new areas are neighbourhoods of this demo: the 37 with a review draft are drawn (dotted outline) and counted,
ranked and compared like the registry's outlines; the 42 without one are searchable only. Their area is the draft's
`draft_area_m2`; 11 drafts carry none and are measured the same way (UTM 47N/48N; on the 106 drafts that carry it, the
largest difference is 1.4 × 10⁻⁶ of the area). A start point at the shore that falls outside the simplified province
outlines takes the screen's display province.

(0.2.1) Owner 2026-11-18: include them as registered neighbourhoods, then, asked how many of the 79, include all 79. The same day
the 79 new areas were added to the registry sheet itself, tab `ชื่อกลาง`, after its 431 rows (through the owner's
browser, read back whole and checked by SHA-256, `meta.registry.admitted.rowsSha256`): code `CMN-TH-<hex>` for the
screen's `LP-NEW-<hex>` (no collision with an existing code), the screen's name and province, name source
“ร่างชื่อจากผลคัดย่านที่พัก”, the proposal id as the linked source id, the role “ที่พัก ท่องเที่ยว และวัฒนธรรม” where the
screen found a lodging core (A, B, C, HS), and an outline status that keeps the evidence: the 37 with a review draft
“ขอบร่างจากผลคัดย่านที่พัก — รอตรวจตามหลักเกณฑ์ขอบย่าน” (with “ผลคัดยังพักไว้: หลักฐานบริการที่เชื่อมถึงยังไม่ครบ” for
the 9 the screen holds for services), the 42 without one “ยังพักไว้ — หลักฐานไม่พอปิดขอบ” with the screen's outline review
(5 of them overlap an existing neighbourhood and need a joint review). The start tab `เริ่มที่นี่` records the admission in
one dated row. The bundle's GIS files still carry 358 outlines until the registry's next release, so the demo still
takes the 37 outlines from the screen's drafts. In the data the 37 are rows with their central code (`kind: 'lodging'`
keeps the outline's origin, drawn dotted), the 42 are held codes (`pending[].status: 'held'`, `screen: 'lodging'`), and
`meta.lodging.aliases` maps each 0.2.0 id to its code, so a 0.2.0 link (`f.neighborhood=LP-NEW-…`, `cmp`) opens the same
area and the old id still finds it in the search.

Every proposal publishes, on its neighbourhood (`rows[].lodging`) or its searchable name (`pending[].lodging`): the
status (`st`, labels of the registry's ledger in `meta.lodging.statuses`), lodging places reached within 400 and 800 m
counted when the walk plus a 50 m allowance stays within the distance (`h4`, `h8`), the rooms/units the sources report
within 800 m and the places with no room figure (`ru`, `rx`), the service categories reached within 400 and 800 m
(`sv4`, `sv8`), the state of its outline review (`bd`, the registry's own label) and whether a draft is drawn (`draft`).
A blank figure is unknown, never 0. These are a walking model: not a survey of what is open, not available rooms,
guests or revenue, and their boundary is the walk from the start point, not the neighbourhood's outline — the Hotel
count inside the outline is the separate figure of §3. Not published: the start points, the evidence and its names and
links, reviewers, dates of review, field questions and notes.

The display outlines (`data/boundaries.geojson`) are the delivered outlines simplified with mapshaper
(`-simplify interval=1.5 keep-shapes`, shared edges kept, 6 decimals) and, since 0.10.3, cleaned in a second pass
(`-clean gap-fill-area=0`, 6 decimals again): rounding to 6 decimals could leave two neighbours overlapping by a sliver or
a shape crossing itself, and the build now stops unless no display shape crosses itself and no pair overlaps by more than
0.01 m² (`meta.simplification.check`; 0.10.3: none, the largest shared sliver 0.0035 m²). Every count uses the delivered
outline, never the display copy. The outlines are drafts pending local confirmation — not an administrative boundary, a legal line or a
title — and the page says “ขอบย่านฉบับร่าง” in its provenance line.

## 2b. An outline extended on the owner's word (0.2.4)

Owner 2026-11-18 17:05: extend Chiang Mai’s Nimman–Maya district to include Maya shopping centre, Rin Kham Market and Chiang Mai Polytechnic College.

**Observed fact.** The registry's outline of `CMN-TH-FB55C19EF1` นิมมาน–เมญ่า (265,550.82 m²) stops at the south side
of Huay Kaew Road; Maya, Kad Rin Kham and Chiang Mai Polytechnic College stand across it. `amendments/outline-amendments.geojson`
holds the extended outline (308,121.72 m², +42,570.90 m², one polygon, no hole), drawn by
`scripts/draw-outline-amendment.py` from the registry outline and four OpenStreetMap ways kept in
`amendments/osm-rincome-2026-11-18.json` (Overpass, osm_base 2026-11-18T10:08:51Z, © OpenStreetMap contributors, ODbL 1.0):
way/249154472 เมญ่า (Maya Lifestyle Shopping Center, a mall building), way/470067655 กาดรินคำ (retail ground),
way/580288757 วิทยาลัยสารพัดช่างเชียงใหม่ (the college campus) and way/580288714 The Wall (retail ground between the campus
and the market).

**Inference** — how the registry's outline rules (หลักเกณฑ์ขอบย่าน, policy 2026-11-17-commercial-recovery-9) read here;
the registry itself has not ruled on it:
- CONTEXT: membership follows the name people use, and the neighbourhood's own name says Maya.
- WHOLE: the sites whole; a campus is not left out for being a school. The Wall is taken in so the block reads as one:
  without it the campus would join only along the road.
- CROSSING: the road between the outline and the sites is joined where crossings are mapped on Huay Kaew (OSM
  node/11786310252 in front of Kad Rin Kham, node/11786310251 and node/11786310253 in front of Maya, the signals of the
  Rin Kham junction node/6464982677, node/6465042941 and node/6465042942): a closing of 25 m of the outline and the
  sites, kept within 45 m of both.
- BAY: the lane between Kad Rin Kham and Maya (narrower than 20 m) is closed along its length.
- OVERLAP: no other registry outline within 1.2 km (the nearest, ท่าแพ–เมืองเก่าเชียงใหม่, is 1,272 m away); the lodging
  screen's draft ช้างเผือก–เสริมสุข (`CMN-TH-5CAEA7F9C8`) lies 13 m to the east, as it did from the registry's outline,
  and the extension overlaps it nowhere.

The registry's own outline stays whole inside the extended one, and its reference point (Google Maps, Street View) is
unchanged. The build (`--outline-amendments`) refuses an amendment drawn from an outline the registry has since changed
(the SHA-256 of its geometry), one that would take area from it, and one that overlaps another outline or a lodging
draft. In the data: the row's `amended` (the date) and `areaM2` measured in UTM 47N as the registry measures its own
(the registry's figure stays in `meta.amendments.items[].registryAreaM2`); `meta.amendments` (the file and its SHA-256,
the places taken in with their OpenStreetMap ids, the rules, the crossings, the OpenStreetMap release);
`data/boundaries.geojson` `metadata.amended`. The panel says “ปรับเพิ่ม 18 พ.ย. 2569 … รอทะเบียนรับในรุ่นถัดไป” where the
outline is described and “ขอบย่านฉบับร่าง ปรับเพิ่ม … จาก OpenStreetMap” in the provenance line; the map's credit line
already names OpenStreetMap for the outlines (ODbL). When the registry's next release carries an outline for this code, the amendment is dropped.

**What changed (Observed fact, against 0.2.3).** Six records came inside, all at Maya or Kad Rin Kham: Rincome night
market (SC-015705) and NightOut Market (SC-015704) of ศูนย์การค้าและตลาด, BIG CAMERA at Maya (ร้านกล้อง), Rimping Maya
(ร้านค้าปลีกของใช้), GENTLEWOMAN at Maya (แบรนด์หรู) and Watsons at Maya (ร้านยา). The neighbourhood's first highlight is
now ศูนย์การค้าและตลาด (4 records, 23rd of 395 by count); before it was ที่พัก. Every other neighbourhood keeps its
counts; ranks, highlight strengths and the pairs of §6 move where this one passes others, as peers do (§5). Maya itself
is not a record of the shopping-centre dataset. The college's point in the School demo (its ONESQA registration point)
lies 184 m west of the extended outline and stays outside: that point is the School demo's, not moved here.

## 2c. Outlines redrawn by the owner's rule (0.3.0)

Owner 2026-11-24 08:15: review building coverage in Patong, Kata and Karon; consider including all Patong buildings and using Kamala’s mapped boundary; assess similar areas and other relevant neighbourhood types across the dataset;
08:19, with a sketch round the whole of the town: ถามว่าขอบป่าตองควรใกล้เคียงตัวอย่างนี้ไหม. A two-layer trial followed (10:12); at 13:00, on four questions: replace the previous boundary for simplicity · ให้เรียกว่าป่าตอง · ให้แยกออกเป็น 2 ย่าน ·
option B with A as the outer bound, asking before any exception · look at the other neighbourhoods of the country for the same
rule, and ask where it does not fit.

**What changes.** One layer. Where the rule applies, the neighbourhood's outline is replaced by the redrawn one — an owner
amendment as in §2b (`rule` set), checked and applied by the build the same way — so every count, density, share, rank,
highlight, pair and similar mix of the page uses it. The name stays the registry's: ป่าตอง names the whole town;
กะรน and กะตะ stay two neighbourhoods. The two-layer trial (พื้นที่ย่าน (ทดลอง), `data/extents.json`) never shipped.

**The rule** (Inference: a reading of the basemap the page already shows, not the registry's outline rules, which have
not ruled on it). On a grid of 0.0001° (about 11 m), for a neighbourhood and every outline within reach (registry
outlines and lodging drafts):
- **line A, the dark ground**: the ground the basemap leaves free of forest, grassland, farmland, rock, wetland, sand,
  an urban park, sports and green land use, and water (ocean, lake, river, pond); a national park or protected area is
  not used (its forest is land cover already, and its legal edge can take in a town). Opened by 2 cells, so a road's
  thin verge does not join two places; the part continuous with an outline, widened back by 2 cells, water removed,
  holes filled.
- **line B, the buildings**: the basemap's buildings that reach an outline, joined across gaps up to about 90 m (a
  dilation of 4 cells), trimmed back 3 cells (about 11 m round the outermost buildings), water removed, holes filled.
- **the outline**: B within A, with the outlines themselves, holes filled; the part continuous with this
  neighbourhood's outline. Where that part reaches other outlines, it is split between them halfway along the ground
  (each cell goes to the outline it is the shorter way from, inside the area; at an equal distance, to the outline
  earlier in the registry's order). Every share of a split area comes from one drawing (the first of its
  neighbourhoods in the registry's order), so the outlines of one area meet without a gap or an overlap of their own.
- **reach**: the drawing box is the outline ± 2 km; an area touching it is drawn again within 5 km, unless the built-up
  ground already fills more than 35 % of the box (a city's continuous fabric). An area that still touches the box runs
  on beyond a town and is not redrawn: the registry's outline stays.

**Which neighbourhoods take it.** Drawn for all 395 neighbourhoods with an outline on 2026-11-24 (18.9 minutes, none
failed): 197 grew and stopped by themselves, 40 grew into a neighbour's built-up ground and were split, 49 ran to the 2 km
box with the ground more than 35 % built (a city's continuous fabric), 8 still ran on at 5 km, 101 did not grow (an
area no more than 2 % plus 200 m² over the registry's, or a gain too small for the trace to keep). Owner 2026-11-24,
14:47–15:11, choosing among options written after this drawing: “ให้ผมติ๊กรายย่าน” for the 45 whose redrawn outline
reaches more than 1 km from the registry's (the discrete Hausdorff distance in UTM, measured on the display copy), “คงขอบ
ทะเบียนเดิม” for the 57 of a city's fabric, “คงแขนไว้ตามหลัก” for arms along roads and valleys. So the 192 that reach no
more than 1 km take the rule; each of the 45 takes it when the owner picks “ใช้หลักใหม่” in the review sheet (or “ตัดแขนแคบ”:
the same outline less its arms narrower than 150 m, an opening of 75 m that keeps the parts still meeting the registry's
outline), and keeps the registry's outline until then; a share that a neighbour's drawing gives to a code whose own drawing
does not apply is used only where the owner ticks that code too. At 17:00 he ticked the sheet row by row: “ใช้หลักใหม่” for
the 192, for 36 of the 45 and for ลาดพร้าว 83 (its share of ลาดพร้าว 71's drawing); “คงขอบเดิม” for พหลโยธิน 24 and วัดเกต–
เจริญเมือง; “ดูอีกที” with a note for 7, which keep the registry's outline until the limits in his notes are drawn and he has
seen them. The 57 of a city's fabric have no redrawn outline to take, whatever the tick; ลาดพร้าว, ticked to take a
neighbour's share against his 15:00 answer, waits for his word. The picks: `amendments/outline-rule-choices-2026-11-24.json`.

**The owner's limits and industrial land (2026-11-24, 17:43 and 18:1x).** The seven he noted are drawn again within the
limits he set (`amendments/outline-rule-limits-2026-11-24.json`): an area or a road the outline does not take, a corridor it
stays in (แบริ่ง: within 300 m of ถนนแบริ่ง), water it may cross (a canal up to 44 m), or his own area (บ่อผุด: the strip from
end to end of the OpenStreetMap beach หาดบ่อผุด to the road behind it, land only). A limit is light ground taken out after every
fill. Since 18:1x industrial land (OpenMapTiles landuse `industrial`) is light ground for every place, so an industrial estate
is never a commercial district: it trims 12 redrawn outlines by at most 2 %, ตลาดยิ่งรวย–สิรัชชา ดอนหัวฬ่อ gains nothing, and
ฉลองกรุง–ตลาดนครฉลองกรุง keeps the registry's outline on his word (what remains beyond the industrial land reads as factories
on the map). จอมเทียน ends 100 m north of ถนนเทพประสิทธิ์ on his word. Drawn again, 388 of the 389 places without limits match
the reviewed drawing cell for cell once industrial land is set aside; จอมเทียน's reviewed drawing had stopped at 2 km on tiles
not fully loaded (on complete tiles its built-up ground runs on into Pattaya). `amend --choices` reads the drawing made with
these limits, `amendments/outline-rule-2026-11-24-r2.json`: the reviewed drawing with the 24 places whose drawing or shares
changed replaced from the page's export (SHA-256 in the file), every place marked with the options it was drawn with; it
would refuse to run while `redraw.status` in the choices is `pending`. By the review step the redrawn drawing holds 196
places that grow and stop by themselves, 40 split, 49 city, 8 that run on and 102 unchanged.

The drawn cells are traced (Douglas–Peucker at 1.2 cells) and, for the map, their steps rounded off
(`scripts/rule-outlines.py amend`: a closing of 12 m kept within 6 m of the cells, simplified at 2 m). The amendment is
the registry's own outline (its geometry from the bundle, by SHA-256) with the drawn share added, less every other
outline: it only adds area and overlaps nothing, which the build checks again.

**Sources.** The basemap's vector tiles as the page loads them: OpenFreeMap planet build 20261122_124456_pt (OpenMapTiles
schema, zoom 14: building, landcover, park, landuse, water; © OpenMapTiles © OpenStreetMap contributors, ODbL 1.0).
The outlines of release 0.2.6 (`data/boundaries.geojson`, SHA-256 `106ab3bf…befb3`). For the check figures only, the
Hotel demo's `data/hotels.json` at `montri-th/hotel@7fde352` (SHA-256 `0d63ba36…fec107`). Drawn on 2026-11-24 in the live
demo in Chrome (`scripts/draw-outline-rule.browser.js`, SHA-256 `0aad564a…e140`, pasted in its console: the script and
both input files were checked by SHA-256 in the page, the export carried out byte for byte, its SHA-256 in
`amendments/outline-rule-2026-11-24.json`); `scripts/draw-outline-rule.py` repeats it headless where the network reaches
the tiles. The distance to the sea (for the review only) is measured in the page from the basemap's ocean at zoom 10.

## 2d. Neighbourhoods of the commercial screen (0.5.0)

Owner 2026-11-25 01:04: use all 3 groups; ask ChatGPT to research as many qualifying neighbourhoods as possible to downstream service standards; record results in the central names tab; 2026-11-26
06:09: proceed with all four recommended steps on Claude's four next steps, among them the outlines of the 228 new
neighbourhoods by the owner's rule and the update of the page.

**The codes (Observed fact).** The registry admitted 228 codes from its commercial screen on 2026-11-25 and 26: tab
`01_NEIGHBOURHOODS`, name source “ร่างชื่อจากผลคัดย่านการค้า” (`SCREEN_NAME_SOURCE`), each with its name, province and the
roles it proposes; their reference point, district and other names are in `05_REVIEW_QUEUE`. Read from the owner's
export of 2026-11-26 (`meta.registry`, SHA-256 only). One of them, ย่านตลาดไท, is held until the owner decides: its point
marks a place 2.8 km from the market its name says (a read-only check against Google Maps on 2026-11-26), so it is not
drawn, listed or counted here (Claude's hold, `--screen-hold`; he was advised to withdraw it from the registry).

**The outline (Inference: the owner's rule of §2c applied from a point).** A new code has no outline to grow from, so
the rule starts from its reference point: a 24-gon of 8 m round it (about one grid cell), drawn in the live demo with
the same script, tiles and options as the redraw of 2026-11-24 (`lightLanduse: ['industrial']`, no limits), every other
outline of the demo in place. Where that reaches no building (the nearest one more than about 45 m from the point), the
other drawing, from a 24-gon of 40 m, is used, but only when its outline is at least 2.5 times that circle, so an outline
is never a circle with a building or two (Claude's threshold, `WIDE_MIN`). `scripts/rule-outlines.py new` traces the
cells as §2c does, gives each shared area to one drawing (the first new code of it in the registry's order), leaves out
every outline the build already draws and keeps the parts that touch the seed. The outline reaches at most 1 km from
the reference point (the discrete Hausdorff distance in UTM from the 8 m seed): it is a neighbourhood of this demo
(`kind: 'screen'`), drawn dotted like the lodging drafts, counted, ranked and compared like every other outline, marked
new. Beyond 1 km it waits for the owner's tick, as on 2026-11-24 (let the owner decide separately for each neighbourhood). The file:
`amendments/outline-new-2026-11-26.geojson` (both drawings' SHA-256 in `drawing.exports`; derived from OpenStreetMap,
ODbL). The two drawings sat beside it in `amendments/` until 0.7.8, when the owner had them deleted: their grids locate the
reference points of the codes without an outline (§2f).

**The count (Observed fact).** 56 codes take an outline (44 from the point, 12 from the 40 m
circle), 3,424 ไร่ in all, 2.0 to 426 ไร่; 17 reach further than 1 km and wait for his tick; 141
have no outline because the basemap has no building, or too few, near the point; 13 run into a city's continuous
fabric or on beyond 5 km, which the rule does not outline (§2c). The 171 without an outline on the page are searchable names
(`pending[].screen: 'commercial'`, `wait: 'review' | 'undrawn'`), never counted or drawn. Of the codes the basemap left
without buildings, 119 lie in an อปท. where the map already draws CityMETER Building V4 because it has at least
1.15 times OpenStreetMap's buildings (`data/building-units`); drawing their outline from those buildings would be a
change of the rule and waits for the owner's word.

**What it changes.** The ranks and highlights of §5 are among more neighbourhoods (451 outlines, 77
provinces); the counts inside the 395 earlier outlines do not change (their outlines are as before). The glance of §12
still ranks against the 395 of release 0.4.0 (D-8); a neighbourhood of the screen takes a level against them without
joining them. The registry sheet is not written: the outline status of these codes there stays “ยังพักไว้ … รอวาดขอบตาม
หลักเกณฑ์ของเจ้าของ” until the owner's word. Release 0.6.1 applies his answers on these outlines (§2e).

## 2e. The owner's answers on those outlines (0.6.1)

Owner 2026-11-26 10:02, by number: item 1 as recommended · item 2: adopt Building v4 · item 3 retains the area despite its unseen outline; include surrounding shops and connect to Iyara Market — on Claude's questions of about 08:10: the 17
outlines over 1 km (with a recommendation per code, the tick sheet and its 17 images), drawing the codes the basemap left
without buildings from CityMETER Building V4, and ย่านตลาดไท (withdraw it, correct its name and point, or keep it). His
answers are kept in `amendments/outline-new-choices-2026-11-26.json` and read by `scripts/rule-outlines.py revise`, which
writes `amendments/outline-new-2026-11-26-r2.geojson`; the file of 0.5.0 stays as it was, and every outline it applied
keeps its geometry.

**The 17 over 1 km (Owner-stated; Inference: accept the recommended approach takes Claude's recommendation for each).** 13 take their
outline as drawn and are neighbourhoods of the demo like the 56 of 0.5.0. Three take none (หางดง–ตลาดสดเทศบาล, ตลาดกองทุน,
หลาดชุมทางทุ่งสง): searchable names. ชุมชนซอยพหลโยธิน 94 takes its outline less its narrow arms: the opening of 75 m of §2c
(arms narrower than 150 m off), the opened part nearest its point along the drawing and the strip of the drawing that joins
the point to it (5 m cells whose walk from the point is within 150 m of the shortest), so it still holds its point
(`trim_arms_seed`). The tick sheet said Claude would show that draft before the web, and it still reaches 1,495 m: it
waits for his look like the outlines over 1 km.

**CityMETER Building V4 (Owner-stated: a change of the rule's buildings).** The 141 codes 0.5.0 left without a
building near the point, or with too few, were drawn again in the live demo with the drawing's option `cm`: inside a unit of
`data/building-units` (an อปท., in Bangkok a เขต, where V4 holds at least 1.15 times OpenStreetMap's buildings; the map
already draws V4 there) the buildings are CityMETER Building V4's, read from the production tiles the map reads (layer
`building-detail`), in place of the OpenStreetMap buildings whose interior point stands in the unit; elsewhere they stay
OpenStreetMap's. The ground (line A), the seeds, the options (`lightLanduse: ['industrial']`), the 1 km tick and the
order are those of §2d; every outline of the demo is in place, with the 13 now used and the trimmed one before its trim,
and the screen's codes without an outline as seeds of 8 m. A seed of 8 m covers about one cell and can fall between cells:
in 0.5.0, 18 of the 228 covered no cell by half and vanished, so those codes were drawn from the 40 m seed only; since 0.6.1
the script keeps the cell of the point. Result (Observed fact): 5 take an outline within 1 km (4
from the 8 m seed, 1 from the 40 m one), 64 reach further and wait for his tick, 47 run into a
city's fabric or on beyond 5 km, 25 still reach no building or too few (21 of these lie outside every V4
unit). V4 holds every building, houses included, so a town's fabric joins up more often than with OpenStreetMap's.

**ย่านตลาดไท (Owner-stated: keep; Inference: the outline his words describe).** Its registry point marks a place 2.8 km
from the market (§2d). The outline starts from 40 m seeds at the OpenStreetMap points of ตลาดไท and ตลาดไอยรา (basemap layer
`poi`); the market's own area, OpenStreetMap's retail land use that holds ตลาดไท, joins whole (`take`); the shops round it
are the buildings the rule reaches within 250 m of that area and of the line to ตลาดไอยรา (`near`), with V4 as above. Its
reference point here is the market's OpenStreetMap point; the registry is not written. It takes 1,245 ไร่ over 1,124 V4 buildings and reaches 1,040 m from those points: over 1 km, so it waits for his tick with a picture, as the other outlines over 1 km do; its name is listed meanwhile, no longer held.

**What it changes.** 469 outlines in 77 provinces, 233.0 km² (0.045% of the provinces' area): the 358 of the registry, the 37 lodging drafts and 74 of the screen (the 56 of 0.5.0, the 13 he chose to use, 5 drawn with V4). Of the screen's 228 codes, 66 wait for his tick (64 drawn with V4, the trimmed one, ย่านตลาดไท) and 88 have no outline (the 3 he set aside, 25 without buildings, 47 in a fabric, and the 13 of 0.5.0 in a fabric, not drawn again); none is held. The glance still ranks against the 395 of 0.4.0 (D-8). The registry sheet is not written: the outline status and ย่านตลาดไท's reference point there stay as they are until his word. The logo shards are built again for the 469 (§13).

## 2f. The owner's ticks on the outlines over 1 km (0.7.8)

Owner 2026-11-27 10:44: item 1 corrected in yellow cells, 2 accepted, 3 revise, 4 delete — on Claude's four questions of 26 Nov
(in `amendments/outline-new-choices-2026-11-27.json`, `owner.asked_th`): (1) the 66 outlines 0.6.1 left waiting,
in the tab «ติ๊กขอบ V4 (0.6.1)» of the tick sheet with Claude's recommendation per code, his column in yellow and four
pictures; (2) a new rule, an outline cut to the part within 1 km of its reference point; (3) ย่านตลาดไท's reference point
in the registry set to the OpenStreetMap point its outline is drawn from; (4) the 0.5.0 drawing exports deleted from this
repository. His answers and ticks are kept in that file and read by `scripts/rule-outlines.py ticks`, which writes
`amendments/outline-new-2026-11-27-r3.geojson` from the file of 0.6.1; every outline 0.6.1 applied keeps its geometry.

**The recommendation (Inference, Claude's, shown to him in the sheet).** Measured on each drawing: 85% or more of the
outline within 1 km of its point — use it as drawn; within 1 km once its narrow arms are off (`trim_arms_seed`, §2e) —
take them off; else cut it to the part within 1 km. Two were written apart: ย่านตลาดไท, drawn on his words of 26 Nov, and
ชุมชนซอยพหลโยธิน 94, already trimmed — use as drawn.

**His ticks (Owner-stated).** approved as proposed in 65 rows and remove it because it does not qualify as a commercial district in the row of ชุมชนซอยพหลโยธิน 94
(CMN-TH-33E737E0D0); the column was read back at 10:55 (SHA-256 of the 66 rows in the file). Each code once: 13 used as
drawn (ย่านตลาดไท among them; 1,015 to 1,580 m from their seeds, 13.32 km²), 11 with their narrow arms off (at most 985 m,
6.16 km²), 41 cut to the part within 1,000 m of the reference point (`cut_within`: the drawing intersected with the circle
of 1 km in UTM, 128 segments a quarter, keeping the parts that hold the point; 992 m from the 8 m seed, 65.58 km²) — 65
outlines, 85.07 km², 82 to 1,663 ไร่. Every one holds its point. The page says when his tick changed a drawing: “ตัดแขนแคบ
ตามที่เจ้าของติ๊ก 27 พ.ย. 2569” or “ตัดเหลือในวง 1 กม. จากจุดอ้างอิง ตามที่เจ้าของติ๊ก 27 พ.ย. 2569” in the outline words
(`rows[].screen.tick`, `tickedOn`); used as drawn says nothing more.

**The code he took off (Owner-stated).** Not a commercial neighbourhood: neither drawn, listed nor searchable (the outline
file's `removed`, with his words); `meta.screen.removedOwner` and `meta.totals.screenRemoved` count it so the registry's
677 codes still add up on the page (“เจ้าของให้ไม่นับเป็นย่านการค้า 1”). On his answers the same morning (record the decisions delegated to the assistant, then not a neighbourhood, as recommended, that column taking four words only) the registry's review row
(05_REVIEW_QUEUE) carries «ไม่ใช่ย่าน» in «พี่ตัดสิน» and his words with the date at the end of «หมายเหตุ», written in his
Chrome and read back about 11:55; the code stays in the registry.

**ย่านตลาดไท's point (“3 แก้”).** The registry's reference point of the code (05_REVIEW_QUEUE, «จุดอ้างอิงย่าน») is now
the OpenStreetMap point of ตลาดไท its outline starts from, with a note that keeps the old point in the sheet; written in
his Chrome and read back at 11:01. The outline and the point the page uses do not change; the outline file says the point
is the registry's since 27 Nov.

**The exports (“4 ลบ”).** `amendments/outline-new-2026-11-26-point.json` and `-wide.json` are deleted: their grids locate,
within about 20 m, the reference points of the codes without an outline. Their SHA-256 stay in `drawing.exports` of the
0.5.0 file and git history before 0.7.8 keeps their bytes; the V4 drawings of 0.6.1 stayed private all along.

**What it changes (Observed fact).** 534 outlines in 77 provinces, 318.1 km² (0.062% of the provinces' area): the 358 of
the registry, the 37 lodging drafts and 139 of the screen (the 74 of 0.6.1 and the 65 he ticked; 70 drawn with V4). Of the
screen's 228 codes, 88 have no outline and are searchable names, one is taken off; none waits for a tick and none is held.
14,513 records inside the outlines (13,407 in 0.6.1). The glance still ranks against the 395 of 0.4.0 (D-8).

## 2g. The registry's national review of the outlines (0.8.0, 2026-11-28)

Owner 2026-11-28 19:36: update Commercial District with ChatGPT’s additions to the sheet; publish the demo. The registry checked every principal code once more and delivered one outline set for the country,
`national-commercial-district-review.geojson` in `CityMETER-commercial-district-173-boundaries.zip` (SHA-256 `7d329907…`; its
base geometry `0d369ccc…`), one feature per principal code. The build (`scripts/build-data.py --base … --review …`, the
delivered mode) starts from the rows of 0.7.10 on their exact counting outlines and lets the review add or replace only
outlines, keeping every gate the review puts on its own:

- **served** — state `published_draft` (the outline of 0.7.10, byte for byte), `qa_outline_accepted`, `qa_site_outline_accepted`
  or `qa_physical_draft_needs_scope`, and no gate closed (`not_for_public_serving`, a false `*_eligible`, a set
  `release_gate` / `publication_gate` / `source_publication_gate` / `publication_state`). 718 outlines: the 534 of 0.7.10 and
  184 new (`kind: 'review'`, marked new; the filter word «ผลตรวจขอบของทะเบียน»).
- **revised** — 7 outlines of 0.7.10 the review drew again (`revised`: date, scope, former area). Three of them had been
  drawn by the owner's rule of 2026-11-24 (§2c): ตลาดศาลเจ้า–ตีเหล็ก–วัดไทร, คลองสาน–ไอคอนสยาม (775 → 426 ไร่) and
  ตลาดโรงเกลือ–บ้านคลองลึก (5,626 → 366 ไร่, the market's own area). The page follows the registry's newer outline and says so;
  the amendment no longer describes these rows (`amended` is dropped). Reported to the owner as a conflict with his
  ticks of 24 Nov; one word from him restores an amendment.
- **the owner's choice** (0.8.2) — owner 2026-11-29 01:29: item 1 sets Khlong San Icon at 426 rai and Rong Kluea at 5,626.
  `amendments/review-overrides-2026-11-29.json`, read by `--review-overrides`: ตลาดโรงเกลือ–บ้านคลองลึก (`CMN-TH-80F188CDBB`)
  keeps the outline of 0.7.10, his rule's 5,626 ไร่ (`keepBase`: served as the base served it, `amended` again, a
  neighbourhood with peers, its people file the one of 0.7.10); คลองสาน–ไอคอนสยาม keeps the review's 426 ไร่ (`keepReview`);
  ตลาดศาลเจ้า–ตีเหล็ก–วัดไทร, which his answer does not name, keeps the review's outline. So 6 rows are `revised`, and
  `meta.review.ownerOverrides` names the file by its SHA-256. Change the file only on his word.
- **r02** (0.9.1) — the review's second delivery of 2026-11-29 (`02-CityMETER__commercialdistrict-national-review__v2__2026-11-29.zip`,
  SHA-256 `368cc8df…`; its `national-commercial-district-review.geojson` `e62ac46e…`), made by ChatGPT from the brief on the
  owner's answers in the review sheet (01:29: item 3 confirms all 168 draft recommendations in the sheet): of the 283 codes
  held in 0.8.0, 93 are served with every gate open — 60 drafts used as drawn (13 of them a trading site's outline) and 33
  gated outlines cut to within 1 km of the reference point, keeping the piece joined to it — and 190 stay names (75 drafts
  he declined, 77 still gated, 38 without an outline). 811 outlines: the 718 of 0.9.0 unchanged, byte for byte, and 93 new
  in 41 provinces (`kind: 'review'`, marked new); the frozen reference set stays the 395 (D-8). ตลาดโรงเกลือ–บ้านคลองลึก's
  feature in r02 is his 5,626 ไร่ outline; the page keeps serving it through `--review-overrides`, as in 0.8.2. Each outline
  is dated by the delivery that first served it (`--review-prior` with r01: the same `geometry_sha256` served with every gate
  open keeps 28 Nov), so the 184 and the 6 redrawn keep 28 พ.ย. 2569 and the 93 read 29 พ.ย. 2569 (`meta.review.prior`).
- **r11** (0.10.0) — the review's eleventh delivery of 2026-11-29 (`review-receipt.json` 10:58; its
  `national-commercial-district-review.geojson` `eaf16f9a…`, the zip `374ca5ef…`), drawn by ChatGPT on the owner's areas of
  09:38 (in short in `AGENTS.md`): 819 outlines. 8 new codes — สี่พระยา, มเหสักข์, เจริญกรุง, รัชดาภิเษก–สุทธิสาร, วังหิน,
  สุขุมวิท 24–26, เจริญกรุง–วัดยานนาวา–ตรอกจันทน์, ตรอกจันทน์–สะพาน 3 (formula `CMN-TH-` + the first 10 hex of SHA-256 of
  `owner-2026-11-29:<key>`); เซนต์หลุยส์ and ซอยเฉลิมพระเกียรติ 21–บางละมุง drawn from held; สาทร–ช่องนนทรี (`CMN-TH-0011`, 287.7 →
  489.8 ไร่, both sides of สาทรเหนือ–สาทรใต้ from พระรามที่ 4 to เจริญกรุง, its neighbours' edges kept), โชคชัย 4 (1.4 → 143.8 ไร่,
  apart from วังหิน) and สุรวงศ์ (12.0 → 87.2 ไร่) drawn again — the owner's 10:55 kept `CMN-TH-0011`'s name and สุรศักดิ์ apart
 : keep the name instead of Sathorn and leave Surasak separate). Two codes are **merged** (state
  `merged_into_other_code`, the code it went into in `merged_into`): ซอยลาดพร้าววังหิน 48–ลาดพร้าว into วังหิน and
  รัชดาภิเษก 17–ดินแดง into รัชดาภิเษก–สุทธิสาร. The build drops a merged row with its people, rings and logos files, counts it
  among the aliases (71), and its address opens the code it went into (`model.canonicalId`); the registry status
  «รวมเข้ารหัสย่านใช้งาน» reads the same. ซอยรัชดาภิเษก 3 and 36 keep their own codes and states (the review found no stretch
  of the kind he named on their axis). 805 outlines keep 0.9.1's counting area; 11 others moved by under 0.4 ไร่ each in the
  review's rounds r03–r10. The single-market outlines of his 09:47 come in r12 and later, outside 0.10.0.
- **r18–r22** (0.10.1) — the review's deliveries of 2026-11-29 afternoon (r22: `review-receipt.json`; its GeoJSON
  `3795e11b…`, the zip `075cfed3…`): 843 outlines. **The single-market outlines** (G1, the owner's 09:47): ChatGPT's first
  widening (r12–r17, 166 codes) was not used — Claude's check found most of them discs of about 400 m round the market,
  the building fabric joined across 90 m gaps (CD-EXTENT-01) running on to a distance cap, where CD-EXTENT-02 keeps the
  registry's outline in a town's continuous fabric. The measure: the share of the added ground inside the 3W band (ROAD3W,
  half-width 1.5 W + 10 m from the centre line) of the named OpenStreetMap streets near it — a median of 34 % for the 166
  (22 at 60 % or more), 88 % for the owner's areas of r11, drawn along their streets. r18 took them back to r11 byte for
  byte; r19–r22 drew all 288 again from their commercial streets (CD-METHOD-03, ROAD3W, BRANCH, WALK50, WHOLE): 119
  widened by the brief's rule (a kept stretch has at least two independent businesses beyond the market, CD-METHOD-01), 164 kept
  as in r11 with their reasons in the owner's tick tab, 5 kept as the owner's areas or his ticks drew them. Claude ran
  `check_axis_fit.py` (60 % per code, a median of 75 % per round, no overlap over 1 m²) on the 119 with the Geofabrik file:
  all pass, a median of 0.99; 27 checked on renders. 15 of the 119 are outlines of 0.7.10, so they read as revised (22 in
  all); three of them had been drawn by the owner's rule of 24 Nov on his ticks (§2c: กิ่งแก้ว–บางนาตราด กม.12,
  บ้านใต้–เกาะพะงัน, สายลวด) — the page follows r22, as his 09:47 asked, `amended` is dropped, and it was reported to
  him; `keepBase` in the overrides file restores one on his word. **Held codes** (G3): 24 drawn along their streets and blocks (r16–r17). **The owner's tick**: วชิรา–ถนนทะเลหลวง
  takes three blocks of ถนนทะเลหลวง (row 82 of the tick tab). **Unreviewed** (0.10.1): a principal code the registry
  admitted after the review was cut has no feature in it; with `--allow-unreviewed` it is a held name, the registry's
  own (not filed under the review's kind), until a delivery carries it — 9 codes of 29 Nov (ชุดขยายย่าน; ตรวจย่าน
  กรุงเทพฯ และเทศบาลนคร).
- **r23–r25** (0.10.2) — the review's deliveries of 2026-11-29 up to 13:25 (r25: `review-receipt.json`; its GeoJSON
  `49edfcc9…`; the full zip is 12.7 MB, over the Drive connector's 10 MB, so ChatGPT packed the same files byte for byte
  without the cohort, the roads and the pictures, `cba6d325…`): 855 outlines. **Held codes along their trading streets**
  (G3): r24–r25 drew 17 codes the review had held as gated physical drafts again along their trading streets (a stretch
  with independent businesses in separate buildings, within the 3W band of the street). 12 open (`qa_outline_accepted`, no
  gate): ถนนเจ้าฟ้าตะวันตก–เมืองภูเก็ต, ถนนเจ้าฟ้า–เมืองภูเก็ต, ถนน เวียงบัว–เมืองเชียงใหม่, ถนนรัตนโกสินทร์–เมืองเชียงใหม่,
  ถนนมหิดล–เมืองเชียงใหม่, ถนนทัพพระยา–บางละมุง, ถนนพัทยาใต้–บางละมุง, ถนนศรีอยุธยา–ดุสิต, ซอยสุขุมวิท 42–คลองเตย,
  ซอยนวมินทร์ 14–บางกะปิ, ถนนยูงทอง–คลองหลวง, ถนนสุขุมวิท 53–เมืองระยอง. 5 pass their shape but stay gated until their
  counts are certified (`release_gate` `internal_review_only`): ซอยวิภาวดีรังสิต 2–ดินแดง, ถนนศิริมังคลาจารย์ ซอย 13–เมืองเชียงใหม่,
  ซอยวิภาวดีรังสิต 38–จตุจักร, ซอยลาดพร้าว 130–บางกะปิ, พัทยาใต้ 16–บางละมุง. Claude ran `check_axis_fit.py` on the Geofabrik
  file with the held shapes taken out, so the whole outline is measured: all 17 pass, the 12 drawn at 0.68 or more (a
  median of 0.85, no overlap over 1 m²), each seen on a render. The other 992 features of r22 are unchanged in geometry and
  properties (the build: no outline of 0.10.1 moved, their record files byte for byte 0.10.1's). **The 9 unreviewed codes**
  of 0.10.1 are in the review since r23: 4 without an outline (`reference_ready_pending_outline`), 5 with a shape the review
  gates; all held, none unreviewed. **Not on the page**: ChatGPT's 66 new proposals (its test set new-66 after r25) carry
  REVIEW codes — none is in `01_NEIGHBOURHOODS` or in r25. A proposal reaches the page once the owner admits it to the
  registry (a `CMN-TH-` code) and a delivery of the review carries it.
- **r26–r28** (0.10.3) — the review's deliveries of 2026-11-29, 23:15–23:48 (r28: core zip `538e6be4…`, 1,092 features),
  after the owner admitted the 66 proposals (22:52, approved admission of all 66 proposals) and asked for PR #69 whole and the 16 cases of his proposals
  page (`AGENTS.md` keeps his words). **r26** wrote the 66 into `01_NEIGHBOURHOODS` (rows 1100–1165, the crosswalk
  371–436) with 3 codes of the cases (1166–1168: สุขุมวิท 47–49, ซอยวัดโพธิ์แมน, บิ๊กซีพระราม 2 สาขา 2–กรีนเวลท์) and drew
  36 of the 66 and 10 cases: สะพานเหลือง (case 2) is the 66's own code, สุขุมวิท 29–สวัสดี opens (its leftover gate
  cleared), อ่อนนุช, ห้าแยกลาดพร้าว–พหลโยธิน and บางยี่ขัน lose the deep housing behind their shopfronts (no ground added),
  บางนา–ไบเทค takes the BITEC site, ราชวินิตบางแก้ว–เดอะกลาส มาร์เก็ต its shopfronts (a neighbourhood now, no longer a trading
  site). **r27** took PR #69 whole: สาทร, ผ่านฟ้า, สวนมะลิ and ท่าเตียน new (rows 1169–1172); CMN-TH-0011 renamed
  ช่องนนทรี (331 ไร่; สาทร its own code), CMN-TH-4B23AD624F บางรัก, CMN-TH-BAA1364947 สีลม–มเหสักข์ (CMN-TH-CE16AB755E merged
  into it), CMN-TH-8595659CB9 เสาชิงช้า (920 → 104 ไร่, its start point moved to the Giant Swing), CMN-TH-0003 ปากคลองตลาด;
  CMN-TH-3E5C526AF0 สามยอด a principal code again (it pointed to พาหุรัด); the seams of ลุมพินี, พาหุรัด and บางลำพู–ข้าวสาร
  redrawn with them, สุรวงศ์ checked and unchanged. **r28** drew 8 more of the 66 (a median of 0.955 in the 3W band).
  Claude reran `check_axis_fit.py` (Geofabrik roads, r04's checker) on every new or widened outline — the same results as
  the review's, each seen on a render; PR #69's groups are partitions of ground already served, so they are measured on the
  ground they add. **Held with reasons**: 22 of the 66 (their drafts fall short of the 3W band), and 6 cases: อโศก–สุขุมวิท
  to คลองแสนแสบ (frontage and entrances on both sides of Asok Montri still to match), เซ็นทรัลปิ่นเกล้า–เมเจอร์ (the market's
  plan and the walk), โลตัสพระราม 2–ปากซอย 69 (a real crossing), หน้าเก๋ง (an independent pin and a footprint), and the pair
  หาดบางแสน–แหลมแท่น / หาดวอนนภา (their reach). 907 outlines. **Names**: a code the registry renamed keeps its 0.10.2 name
  searchable (`--former-names`, the registry's CD-ID-04, `meta.renamed`), and the search words PR #69 gave its outlines,
  keyed by the central code the registry issued (`amendments/search-words-2026-11-29.json`, pinned to the PR's commit,
  `meta.searchWords`) — searchable, never a name.
- **held** — searchable names (`pending`), never counted or drawn: 283 codes in 0.8.0 (135 awaiting the owner's review of a
  drawn outline, 38 without an outline, 110 with one the review keeps closed by a gate); 190 since r02 (0.9.1: 75 drafts he
  declined, 77 gated, 38 without an outline) — the methods tab's note on DV-03 found this line still at 283; 188 since r11
  (0.10.0: 75 declined, 75 gated, 38 without an outline); 173 since r18 (0.10.1: 75 declined, 51 gated, 38 without
  an outline, 9 unreviewed); 161 since r25 (0.10.2: 75 declined, 44 gated, 42 without an outline); 182 since r28 (0.10.3:
  75 declined, 44 gated, 63 without an outline — 22 of them of the 66).
- **trading sites** — 124 outlines in 0.8.0, 137 since r02, 135 since r11 (โชคชัย 4 drawn as a neighbourhood, one merged), 80
  since r22 (55 widened along their streets; r25 adds none; r26–r28 add บิ๊กซีพระราม 2 สาขา 2–กรีนเวลท์ and make
  ราชวินิตบางแก้ว–เดอะกลาส มาร์เก็ต a neighbourhood, so 80 still), the review accepted for a trading site only (a market hall, a market's own area, a mall's
  frontage; scope `site`): another grain than a neighbourhood. Their records are counted and read, but they are nobody's
  peer and have none (`peer: false`): no rank, level, highlight, pair or similar mix; their cells are of kind `site`,
  which the comparison reads as counted and not ranked (`js/visual.js` `stateWords`). The matrix of §14 drew such a
  cell, and so did the head's fingerprint, until 0.9.0 put lists in words in their place (§22 — the methods tab's notes
  of 0.10.0 and 0.10.1). The
  frozen reference set of the glance stays the 395 of 0.4.0 (D-8).

Codes: 1,100 = 1,089 principal codes (drawn or held) + 10 collection names + 1 removed by the owner (0.7.8) — 1,027 with
1,016 principal in 0.10.2, the 73 the registry admitted on 29 Nov since 0.10.3 (the 66, 3 cases, 4 of PR #69); 1,018 with
1,007 principal in 0.10.0, the 9 admitted on 29 Nov since 0.10.1 (unreviewed then, in the review since 0.10.2); 71 older codes now point to a principal one and open it
(`model.canonicalId`) — 69 until 0.9.1, the two merged in r11 since 0.10.0; still 71 in 0.10.3 (CMN-TH-CE16AB755E merged
into สีลม–มเหสักข์, CMN-TH-3E5C526AF0 principal again). The commercial screen's codes the review drew (21) and the
lodging code it drew (1) are counted apart, so the screen's and the lodging screen's codes still add up (`meta.screen.drawnByReview`).

## 3. Datasets and their default scope

| Pillar | Dataset | Unit | What is counted (the demo's default scope) | Records / located | Inside the 1,022 | Provinces reached | As of | Source |
|---|---|---|---|---:|---:|---:|---|---|
| Land | ที่พัก (Hotel) | แห่ง | ทุกรายการที่พักในชุดข้อมูล | 30,702 / 29,533 | 6,157 | 77 |  | `montri-th/hotel` `data/hotels.json` @`ca86653` |
| Land | นิคมอุตสาหกรรม (Industrial Estate) | แห่ง | นิคม สวน และเขตอุตสาหกรรมที่มีขอบในเดโม ใช้จุดภายในขอบ | 106 / 69 | 0 | 18 |  | `montri-th/factory` `industrialestate/data/estates.json` @`c16ad6e` |
| Land | สำนักงาน (Office) | รายการ | ทุกรายการสำนักงาน หนึ่งรายการอาจเป็นบางชั้นของอาคาร | 608 / 427 | 258 | 19 |  | `montri-th/office` `data/offices.json` @`de71814` |
| Land | ศูนย์การค้าและตลาด (Shopping Center) | แห่ง | สถานที่ค้าปลีกที่นับได้และแหล่งยังระบุว่าเปิด (ศูนย์การค้า ตลาด ห้าง และสถานีบริการที่มีร้านค้า) | 6,591 / 6,299 | 1,325 | 77 | 2026-12-31 | `montri-th/shoppingcenter` `data/venues.json` @`85a1035` |
| Land | บ้านจัดสรร (Housing Estate) | ใบอนุญาต | ใบอนุญาตจัดสรรที่ดินของกรมที่ดินในฐาน production ที่จุดซึ่ง production วาด ไม่ใช่จำนวนหมู่บ้าน | 19,740 / 19,740 | 945 | 77 |  | `montri-th/housingestate` `data/records.json` @`10c8f91` |
| Location | ร้านกล้อง (Camera Shops) | สาขา | สาขาขายปลีกตามค่าเริ่มต้นของเดโม | 252 / 236 | 127 | 63 | 2026-10-23 | `montri-th/camera` `data/camera.json` @`8d76060` |
| Location | โรงงาน (Factory) | ทะเบียน | ทะเบียนโรงงานทุกขนาด วางได้เฉพาะทะเบียนที่มีพิกัด | 74,047 / 15,556 | 227 | 70 |  | `montri-th/factory` `data/factories.json` @`c16ad6e` |
| Location | ฟิตเนส (Fitness) | สาขา | สาขาที่แหล่งยังระบุ ณ วันตรวจ ใช้จุดของสาขา หรือจุดของอาคารที่ตั้ง | 627 / 383 | 182 | 34 | 2026-12-31 | `montri-th/fitness` `data/fitness.json` @`ac381d9` |
| Location | ร้านค้าปลีกของใช้ (Grocery) | ร้าน | จุดร้านของ 65 แบรนด์ จากแผนที่ของ CityMETER และทะเบียนวิจัยที่ตรวจเพิ่ม ไม่ใช่การสำรวจ | 28,212 / 28,144 | 3,614 | 77 | 2026-10-22 | `montri-th/grocery` `data/grocery.json` @`8b3419c` |
| Location | แบรนด์หรู (Luxury Brands) | จุดขาย | จุดขายจากรอบ refresh ที่แหล่งยังระบุ ค่าเริ่มต้นของเดโม | 842 / 801 | 594 | 37 | 2026-12-19 | `montri-th/luxurybrands` `data/luxury.json` @`30d5568` |
| Location | ร้านยา (Pharmacy) | ร้าน | ร้านที่มีใบอนุญาต ขย1 ค่าเริ่มต้นของเดโม วางได้เฉพาะร้านที่มีจุด | 18,136 / 2,573 | 531 | 77 | 2026-10-22 | `montri-th/pharmacy` `data/pharmacies.json` @`e198839` |
| Location | ร้านอาหาร (Restaurants) | ร้าน | ร้านในแผนที่ร้านอาหารของ CityMETER แผ่นเดียวรอบกรุงเทพฯ ที่คลุมเจ็ดจังหวัดไม่เต็มทุกจังหวัด ไม่รวมสาขาของร้านเครือที่อยู่ในชุดร้านอาหารเครือ ตำแหน่งแสดงผลจาก tile ไม่ใช่พิกัดสำรวจ | 68,980 / 68,980 | 7,058 | 7 | 2026-10-22 | `montri-th/restaurant` `data/restaurants.json` @`249ebd1` |
| Location | แหล่งท่องเที่ยว (Tourism) | แห่ง | แหล่งท่องเที่ยวรายแห่งของทะเบียนการท่องเที่ยว ไม่รวมกิจกรรมตามวันที่และชุมชนท่องเที่ยว | 8,454 / 8,454 | 636 | 77 |  | `montri-th/touristdestination` `data/tourism.json` @`2e5d19a` |
| Location | ธนาคาร (Banks) | สาขา | นับหนึ่งรายการต่อสาขาหรือสำนักงานของธนาคารที่ให้บริการลูกค้า ตามรายชื่อสาขาของธนาคารแห่งประเทศไทยและตัวค้นหาสาขาของธนาคาร ที่ระบุจังหวัดได้ ไม่รวมรถบริการเคลื่อนที่ จุดบริการ สำนักงานผู้แทน และสาขาที่ปิดหรือปิดชั่วคราว | 6,977 / 6,429 | 2,079 | 77 | 2026-10-22 | `montri-th/bank` `data/shops.json` @`95ee6ec` |
| Location | ร้านแว่นตา (Optical shops) | ร้าน | นับหนึ่งรายการต่อที่ตั้งร้านแว่นที่แหล่งยังระบุและรู้จังหวัด ไม่นับแถวที่ซ้ำที่ตั้งเดียวกัน | 4,258 / 4,157 | 1,460 | 77 | 2026-10-25 | `montri-th/opticalshops` `data/optical.json` @`628683d` |
| Location | ร้านทำผมและตัดผม (Hair salons and barbers) | ร้าน | นับหนึ่งรายการต่อสาขาร้านทำผมหรือร้านตัดผมที่แหล่งยังระบุ ที่ระบุจังหวัดได้ ไม่รวมรายการที่ทะเบียนวิจัยพักไว้และรายการในอดีต | 667 / 348 | 221 | 21 | 2026-11-07 | `montri-th/salonbarber` `data/shops.json` @`2a9e639` |
| Location | ร้านทำเล็บ (Nail salons) | ร้าน | นับหนึ่งรายการต่อร้านทำเล็บที่แหล่งยังระบุ ที่ระบุจังหวัดได้ ร้านที่ติดหลายป้ายนับครั้งเดียว ไม่รวมรายการที่ทะเบียนวิจัยพักไว้และรายการในอดีต · ร้านที่มีแต่แผนที่เปิด OpenStreetMap ระบุ นับเมื่อมีคนแก้ข้อมูลร้านนั้นตั้งแต่ปี 2566 และยังไม่ยืนยันว่าเปิดอยู่ | 176 / 126 | 74 | 21 | 2026-12-31 | `montri-th/nail` `data/shops.json` @`da41366` |
| Location | ร้านและบริการสัตว์เลี้ยง (Pet shops and services) | แห่ง | นับหนึ่งรายการต่อร้านหรือสถานบริการสัตว์เลี้ยงที่แหล่งยังระบุ ทั้งร้านสินค้า โรงพยาบาลและคลินิกสัตว์ อาบน้ำตัดขน และฝากเลี้ยง ที่ระบุจังหวัดได้ ร้านที่ติดหลายป้ายนับครั้งเดียว · ร้านที่มีแต่แผนที่เปิด OpenStreetMap ระบุ นับเมื่อมีคนแก้ข้อมูลร้านนั้นตั้งแต่ปี 2566 และยังไม่ยืนยันว่าเปิดอยู่ | 492 / 286 | 100 | 28 | 2026-12-31 | `montri-th/pet` `data/shops.json` @`b428fe1` |
| Location | บริการรถยนต์ (Car services) | แห่ง | นับหนึ่งรายการต่อศูนย์บริการหรือร้านดูแลรถที่แหล่งของแบรนด์ยังระบุ ทั้งสาขาของแบรนด์บริการและร้านตัวแทนติดตั้งของแบรนด์สินค้า เช่น ยาง ฟิล์ม น้ำมันเครื่อง ที่ระบุจังหวัดได้ ร้านที่ติดหลายป้ายนับครั้งเดียว | 5,697 / 3,822 | 456 | 76 | 2026-11-08 | `montri-th/carservice` `data/shops.json` @`66596dc` |
| Location | ไอที โทรคมนาคม และบริการ (Electronics, telecom and services) | แห่ง | ร้านที่แหล่งยังระบุ ไม่นับรายการที่พักไว้ด้วยสิทธิ์หรือขอบเขต | 948 / 907 | 405 | 36 |  | `research.TH.miscellaneous` |
| Location | เฟอร์นิเจอร์ ของแต่งบ้าน และ DIY (Furniture, home and DIY) | ร้าน | นับหนึ่งรายการต่อสาขาร้านเฟอร์นิเจอร์ ของแต่งบ้าน วัสดุปรับปรุงบ้าน และเครื่องครัว ตามรายชื่อที่แบรนด์หรือผู้ค้าปลีกเผยแพร่ ที่ระบุจังหวัดได้ ไม่รวมรายการที่ทะเบียนวิจัยพักไว้ เคาน์เตอร์ของแบรนด์ในร้านอื่น และสาขาที่แหล่งเพิ่งประกาศเปิด | 2,352 / 2,074 | 362 | 77 | 2026-12-20 | `montri-th/furniture` `data/shops.json` @`fe34b6c` |
| Location | ร้านทอง (Gold shops) | ร้าน | นับหนึ่งรายการต่อสาขาที่ตัวค้นหาสาขาของแบรนด์ร้านทองเผยแพร่ และหนึ่งรายการต่อที่ตั้งติดต่อของสมาชิกค้าปลีกในทำเนียบสมาคมค้าทองคำ ที่ระบุจังหวัด | 2,944 / 1,377 | 478 | 77 | 2026-12-19 | `montri-th/goldshops` `data/shops.json` @`763cd83` |
| Location | ร้านเสื้อผ้า (Apparel shops) | ร้าน | นับหนึ่งรายการต่อสาขาหรือจุดขายของแบรนด์เสื้อผ้าในรายชื่อวิจัย ตามรายชื่อที่แบรนด์ ผู้ค้าปลีก หรือศูนย์การค้าเผยแพร่ ที่ระบุจังหวัดได้ ไม่รวมรายการที่รอยืนยันว่าเป็นร้านหรือเคาน์เตอร์ | 1,970 / 1,861 | 875 | 73 | 2026-11-07 | `montri-th/apparel` `data/shops.json` @`cb21d98` |
| Location | ร้านเครื่องสำอางและความงาม (Beauty stores) | จุดขาย | นับหนึ่งรายการต่อจุดขายความงามที่แหล่งของแบรนด์ระบุ ทั้งร้านและเคาน์เตอร์ในห้าง ที่ระบุจังหวัดได้ ไม่รวมรายการซ้ำและรายการที่ทะเบียนวิจัยพักไว้ | 3,240 / 2,608 | 1,365 | 77 | 2026-11-03 | `montri-th/beautystores` `data/shops.json` @`b67de46` |
| Location | ร้านกีฬา (Sport shops) | ร้าน | นับหนึ่งรายการต่อสาขาหรือจุดขายของแบรนด์และร้านกีฬาในรายชื่อวิจัย ตามรายชื่อที่แบรนด์ ผู้ค้าปลีก หรือศูนย์การค้าเผยแพร่ ที่ระบุจังหวัดได้ ไม่รวมรายการที่รอยืนยันว่าเป็นร้านหรือเคาน์เตอร์ | 719 / 656 | 378 | 51 | 2026-11-03 | `montri-th/sportstores` `data/shops.json` @`f22f8ac` |
| Location | ร้านของขวัญ หนังสือ และงานอดิเรก (Gifts, books and hobbies) | ร้าน | นับหนึ่งรายการต่อร้านงานอดิเรกที่แหล่งของแบรนด์ยังระบุ ทั้งร้านหนังสือ เครื่องเขียน ของเล่น ของสะสม ของขวัญ และร้านวาไรตี้ ที่ระบุจังหวัดได้ ร้านที่ติดหลายป้ายนับครั้งเดียว | 2,840 / 2,535 | 862 | 77 | 2026-12-20 | `montri-th/hobbystores` `data/shops.json` @`4ae2ba5` |
| Location | คลินิกความงาม (Beauty clinics) | สาขา | นับหนึ่งรายการต่อสาขาคลินิกความงามที่แหล่งของแบรนด์ระบุ ที่ระบุจังหวัดได้ ไม่รวมศูนย์ขายสินค้า รายการซ้ำ และรายการที่ทะเบียนวิจัยพักไว้ | 1,019 / 726 | 459 | 42 | 2026-11-08 | `montri-th/beautyclinic` `data/shops.json` @`dcff85a` |
| Location | นวด สปา และออนเซ็น (Massage, spa and onsen) | แห่ง | นับหนึ่งรายการต่อจุดบริการนวด สปา หรือออนเซ็นตามรายชื่อของแหล่งหลัก รวมสปาในโรงแรมและรีสอร์ต ที่ระบุจังหวัดได้ ไม่รวมรายการที่ทะเบียนวิจัยพักไว้หรือตัดออก · ร้านที่มีแต่แผนที่เปิด OpenStreetMap ระบุ นับเมื่อมีคนแก้ข้อมูลร้านนั้นตั้งแต่ปี 2566 และยังไม่ยืนยันว่าเปิดอยู่ | 1,055 / 809 | 515 | 41 | 2026-12-31 | `montri-th/massagespa` `data/shops.json` @`8c23d44` |
| Location | สนามเด็กเล่นและเกมเซ็นเตอร์ (Play and family entertainment) | แห่ง | นับหนึ่งรายการต่อสถานที่เล่นสำหรับเด็กและครอบครัวที่แหล่งยังระบุ ที่ระบุจังหวัดได้ โซนย่อยในสถานที่เดียวกันไม่นับซ้ำ | 306 / 267 | 130 | 41 | 2026-11-04 | `montri-th/playground` `data/shops.json` @`e42673b` |
| Location | โรงภาพยนตร์และโรงละคร (Cinemas and theatres) | แห่ง | นับหนึ่งรายการต่อสถานที่ฉายภาพยนตร์หรือโรงละครที่แหล่งยังระบุ ที่ระบุจังหวัดได้ ไม่รวมแห่งที่เลิกหรือปิดแล้ว | 363 / 303 | 119 | 68 | 2026-11-13 | `montri-th/cinematheatre` `data/shops.json` @`42e0dd8` |
| Location | ร้านอาหารเครือ (Chain restaurants) | สาขา | สาขาของร้านอาหารเครือในทะเบียนวิจัย รวมครัวเดลิเวอรีและรถเข็นที่แยกสถานะแล้ว ยังไม่ครบทุกสาขาของทุกแบรนด์ | 28,433 / 24,590 | 7,602 | 77 | 2026-12-14 | `montri-th/restaurant` `data/chains.json` @`249ebd1` |
| Living | หน่วยงานรัฐ (Government Office) | แห่ง | ทุกจุดของชุดข้อมูลหน่วยงานรัฐ ทุกหมวด ค่าเริ่มต้นของเดโม | 20,568 / 20,568 | 791 | 77 |  | `montri-th/governmentoffice` `data/offices.json` @`dde8177` |
| Living | สถานพยาบาล (Hospital) | แห่ง | สถานพยาบาลทุกประเภทในชุดข้อมูล วางได้เฉพาะที่มีจุด | 41,828 / 12,496 | 288 | 77 |  | `montri-th/hospital` `data/hospitals.json` @`525e08c` |
| Living | สถานศึกษา (School) | แห่ง | สถานศึกษาทุกสังกัดในฐานปี 2569 วางได้เฉพาะที่มีจุด | 40,827 / 33,077 | 562 | 77 |  | `montri-th/school` `data/schools.json` @`be250b1` |
| Living | สถานีราง (Transit) | สถานี–สาย | สถานีราง หนึ่งรายการต่อหนึ่งสาย สถานีเปลี่ยนสายนับตามจำนวนสาย ไม่รวมสถานีที่ยังยืนยันไม่ได้ | 301 / 301 | 113 | 17 | 2026-10-31 | `montri-th/transit` `data/transit.json` @`860e06e` |
| Living | มหาวิทยาลัย (University) | แห่ง | วิทยาเขตและพื้นที่ของมหาวิทยาลัยที่ทีมวิจัยตรวจ นับเป็นแห่ง ไม่แบ่งนักศึกษาตามจุด | 574 / 448 | 29 | 73 |  | `montri-th/university` `data/universities.json` @`7adc6dc` |
| Living | สวนสาธารณะ (Parks) | ไร่ | พื้นที่สวนสาธารณะจาก OpenStreetMap (leisure=park ที่ไม่ปิดเป็นของส่วนตัว) นับเป็นไร่ ด้วยตาราง 40 ม. | 150,267 / 150,267 | 1,107 | 77 | 2026-11-24 | OpenStreetMap |
| Living | พิพิธภัณฑ์ ศิลปะ และแหล่งเรียนรู้ (Museums, arts and learning) | แห่ง | นับหนึ่งรายการต่อสถานที่เข้าชมอิสระที่แหล่งหลักของสถานที่นั้นระบุ ในขอบเขตที่ทะเบียนวิจัยรับไว้ (รายการที่ทะเบียนจัดว่านับได้) ไม่นับคู่ที่อาจซ้ำหรือที่อยู่ขัดกัน บันทึกย้อนหลัง โครงการ ส่วนประกอบของสถานที่อื่น จุดบริการของเครือข่าย รายการที่มีแต่ในสารบบ และไม่เผยแพร่รายการจากแหล่งที่มีเงื่อนไขสิทธิ์ | 506 / 266 | 62 | 51 | 2027-01-01 | `montri-th/artsedutainment` `data/arts-edutainment.json` @`9e4ca55` |
| Living | ศาสนสถาน (Places of worship) | แห่ง | ศาสนสถานจาก OpenStreetMap (amenity=place_of_worship ที่ไม่ปิดเป็นของส่วนตัว) หนึ่งแห่งต่อสถานที่ อาคารย่อยในรั้วเดียวกันไม่นับซ้ำ | 25,611 / 25,611 | 808 | 77 | 2026-11-24 | OpenStreetMap |

The table is written from `data/neighborhoods.json` of 0.25.0 (§34). Parks are counted in rai (40 m squares), every other set in records of its own unit; figures of different sets are never added.

The pillar of each dataset is the dataset registry's `R01_DATASETS.dataset_group` as the shell's demo list carries it
(`js/shell/datasets.js`, read 2026-11-12). The exact scope text of every dataset, Thai and English, is
`datasets[].scope`; the figures of this table are those of `data/neighborhoods.json` `datasets[]` (records, located,
`byProvince`, dates, source) in this release.

## 4. Placement and coverage

- A record counts in a neighbourhood when its point lies inside the delivered outline. Records without a point (or with a
  point outside Thailand's box) are never placed: “located” is the denominator of every national share.
- A dataset **reaches** a province when at least one of its located records lies in the province's production outline
  (`datasets[].byProvince`). For a neighbourhood in a province the dataset does not reach, the dataset has no key in
  `rows[].c`: the page shows “ไม่มีข้อมูลในจังหวัดนี้” / “—”, never 0. A few located records fall outside every province
  outline (at sea, past a simplified coast: hotels 268, government offices 11, others ≤ 8): they count in the national
  denominator only.
- Measures some datasets carry (rooms, workers, beds, students, recorded staff) are summed per neighbourhood over the
  records that state one (`rows[].m = [sum, known]`) and shown only in the closed “ข้อมูลทะเบียนย่านและตัวเลขเพิ่มเติม”,
  with the dataset's own note (e.g. “ห้องที่แหล่งบันทึก ไม่ใช่ห้องว่างต่อคืน”).

## 5. Highlights (Benchmark interpretation)

For each dataset in scope, a neighbourhood gets the strongest of four comparisons, each with a strength `p` in 0–1:

| Kind | Comparison | Peers (always named with their number) | Strength |
|---|---|---|---|
| `share` | ≥ 5% of the dataset's located records nationwide lie in this neighbourhood | the dataset's located records | 0.95 + min(share, 0.05) |
| `count` | rank by count, ≥ 3 records | the neighbourhoods of the provinces the dataset reaches | 1 − (rank − 1) / peers |
| `density` | rank by records per km², ≥ 3 records | the neighbourhoods holding ≥ 3 (at least 10 of them) | 1 − (rank − 1) / peers |
| `rare` | the dataset is present in ≤ 15% of the neighbourhoods it covers | the neighbourhoods of the provinces the dataset reaches | 1 − holders / peers |

Ties share the better rank; since 0.4.0 the page says how many share it (“มากอันดับ k ร่วม t ย่าน” / “Rank k, shared by t”:
`js/around.js#sharedBy`, the neighbourhoods of the same peer group with the same count, or with at least `minCount` and
the same density). A comparison is a highlight when `p ≥ 0.75`; a neighbourhood keeps at most four, one per
dataset, strongest first (equal strength: the larger share of the dataset's located records first). “เด่นหลายด้าน”
counts highlights with `p ≥ 0.9`. Rules and thresholds are `meta.rules`.

Since 0.6.0 (D-V2, §14) a highlight stands only on a dataset with points for at least 90 % of its records: the page
draws the highlights again by this rule over those datasets (`js/model.js#highlightsOf`), then keeps four. The file's
own lists stay in `data/neighborhoods.json` (`hl`, `pairs` of a row; `hlBuild`, `pairsBuild` once decoded).

## 6. What comes together (Inference from a correlation)

For every pair of datasets: Spearman's ρ of density over the neighbourhoods both datasets cover, kept when at least 30
neighbourhoods are covered by both and at least 8 hold both (`pairs[]`: ρ, n, both). Pairs with ρ ≥ 0.35 are shown as
“มาด้วยกัน” nationwide, and a neighbourhood lists the strong pairs whose two datasets are both its highlights. ρ says
the two rise together across neighbourhoods; it does not say one causes the other.

## 7. Roles (Inference)

The registry proposes roles for some neighbourhoods (18 neighbourhoods, 44 proposals in the snapshot). This demo maps
each role to the datasets that can speak to it (`roles[]`): จับจ่ายและการค้า → ศูนย์การค้าและตลาด · ร้านค้าปลีกของใช้ ·
ร้านอาหาร · แบรนด์หรู · ร้านกล้อง; สำนักงานและธุรกิจ → สำนักงาน; อยู่อาศัยและชีวิตประจำวัน → ร้านค้าปลีกของใช้ · ร้านยา ·
ฟิตเนส; ที่พัก ท่องเที่ยว และวัฒนธรรม → ที่พัก; การศึกษา → สถานศึกษา · มหาวิทยาลัย; สุขภาพและการดูแล → สถานพยาบาล ·
ร้านยา; อุตสาหกรรมและการผลิต → นิคมอุตสาหกรรม · โรงงาน; ราชการและบริการสาธารณะ → หน่วยงานรัฐ. A proposed role is
“ข้อมูลชี้ตรง” when one of its datasets is a highlight of the neighbourhood, else “ข้อมูลยังไม่ชี้” with the counts; a
role the registry does not propose but a highlight speaks to is listed as “ข้อมูลชี้บทบาทเพิ่ม”. The mapping is this
demo's reading, not the registry's.

## 8. Similar mix (Inference)

`js/profile.js#similarRows`: the cosine of log(1 + density) centred on each dataset's mean over the neighbourhoods it
covers, over the datasets in scope for both neighbourhoods (at least 8, three of them held by both). 1 means the same
shape of mix; the three highest above 0 are listed nationwide. Similar mix is a starting point for a comparison, not a
claim that two places perform alike. Since 0.9.0 the page lists the neighbourhoods alike in mix, scale and price (§22): the
mix of this section is one of the three likenesses.

## 9. Map and colour

- Two readings, switched by “อ่านแผนที่ด้วย” (`m`): **จุดเด่นของย่าน** — the LDS categorical series of the pillar of the
  neighbourhood's first highlight (Land series 4 diamond · Location series 7 hexagon · Living series 1 circle, the shape
  is the non-colour cue; a ring for none); **a dataset** — LDS `density.area`, all 41 samples, by rank among the
  neighbourhoods in scope (equal values share a sample; the highest closes the ramp), measured zero = sample 0 + the zero
  outline, out of scope = no fill. Same HEX on light and dark (`npm run check:lds`).
- A data colour is never made paler: no opacity on a fill; neighbourhoods outside the province or the search go quiet as
  an outline and a small hollow pin. Up close (from zoom 14) the fill gives way to the same colour on the outline so the
  streets and buildings stay readable.
- A lodging area of the screen (§2a) is drawn with a dotted outline, apart from the registry's solid outlines and the
  compared ones' long dashes; the panel names it “ย่านที่พัก · ขอบร่างจากผลคัด”, and a neighbourhood first drawn in this
  release “ใหม่ในรุ่นนี้”. The filter ย่านที่แสดง (`f.kind`: registry = outlines by the registry's rules · lodging = draft
  outlines from the lodging screen · added; 0.2.1 words) narrows every view to one group.
- The open neighbourhood shows its located records and its own buildings in 3D — inside its outline only (0.1.4; owner
  2026-11-16 23:28: surrounding 3D buildings look odd), CityMETER Building V4 where `data/building-units/` says so, else OpenStreetMap; round it
  the basemap's buildings stay quiet and fade with distance, as in the Hotel demo. Records (0.1.3, §9a): one pin per
  dataset and exact point in the pillar's colour and shape.
- Choosing a neighbourhood fits the map to it (0.2.3; owner 2026-11-18 15:43: fit the map to the selected neighbourhood):
  its own outline, a margin of 8 % of its size on each side, centred in the map that the toolbar, the dataset bar, the
  legend and a phone's sheet leave free and filling 94 % of it (the family's fit, `js/shell/camera.js#fitBuilding`),
  never narrower than 200 m and never closer than zoom 19. Until 0.2.2 the view framed a square of at least 880 m round
  the outline, so the 173 outlines under 640 m across read small. Measured on the real map with the basemap stubbed
  (`handoff/VERIFICATION.md`): every outline inside the free map; an outline over 200 m across takes 73–78 % of it,
  on a desktop and at 393 px, in 3D and in plan (before: 4–42 % in 3D on a desktop).
- Rail runs under the neighbourhoods as context (0.2.3, §9b): lines and stations in one neutral ink, darker and wider
  since 0.2.4.

## 9a. Records of the open neighbourhood (0.1.3)

Owner 2026-11-16: make points clickable for details; add condominiums from the registry dataset; distinguish pin icons more clearly and identify each in a hover popup; on the first draft (a dataset glyph inside each pin) icons inside the symbols add little,
then the choice **“เลือกดูทีละชุด”**.

- **Shards.** `data/records/<CMN-TH code>.json` holds, per neighbourhood, the records counted in it (§4): dataset, point,
  subgroup, the record's key in its own demo, the names that demo publishes (an office's Thai name is its `alt`, a grocery
  store is its banner and branch, a factory its registered or operator name — a natural person's never reaches a demo),
  the dataset's figure (rooms, workers, staff, beds, students) and a station's line. It loads when the neighbourhood
  opens. The counts it holds equal `rows[].c` (`tests/data.test.js`).
- **One set at a time.** A bar on the map names the sets in the open neighbourhood (its highlights first, then the
  pillar order; no number on it). A neighbourhood opens on its first highlight with records (0.1.4; owner 2026-11-16
  23:27: should highlighted venues appear first when selecting a neighbourhood), or on the dataset the map is read by (`m`) when it has records there; a pick does not follow to the
  next neighbourhood. “ทั้งหมด” (`f.show=all`) draws every record alike, a centre above the rest (0.4.1); a chosen set (`f.show`) draws its pins larger with
  their names beside them (HTML, so Thai shapes correctly and every name is a keyboard target; a name never covers a pin
  of its set), every other record as a small neutral dot (`text.muted`, not a paler data colour). Reading a dataset
  (`m`) with a neighbourhood open chooses that set too. Colours and shapes stay the pillars' (LDS DATAVIZ-05): one set
  stands out at a time, so no two sets need telling apart by colour, and no glyph is drawn inside a pin.
- **Pointer and card.** A pointer over a pin names its records (a pile: the first names, then “and more”); a click
  opens a card: the record's name, set and subgroup, its figure under the dataset's own exact name, a link that opens the
  record in its own demo (`<demo>/?e=<kind>:<key>`, the kinds each demo's address reads), Google Maps by name and Street
  View at the point, and dataset · source · date · boundary. Several records at a point open as a list of names by set.
  No tip, list or card shows a total across datasets. On a phone the card docks under the bar.
- **Centres first (0.4.1, owner 2026-11-25 23:01 proceed as proposed, D-11).** A shopping centre or market (the dataset whose
  `item` is `venue`) is drawn above every other pin of its view (`symbol-sort-key` + `VENUE_LIFT` 0.5: in the all view
  2.5 against 2; with a set chosen the chosen pins stay above a quiet centre), so the pins of records its sources place
  at the centre's own point (a gym, a boutique, a camera shop) no longer hide it; in 0.4.0 data 68 of the 627 centres
  inside 227 outlines shared their exact point with a pin drawn after them and were hidden in the all view, and 73 more
  had another pin within 15 m (True Digital Park in ปุณณวิถี under a gym's pin). A point holding records of several
  datasets reads as a pile (the second outline) whichever pin is on top; the pointer reads every pin under it, and the
  tip says «ตรงนี้มีหลายชุดซ้อนกัน» in words — never a total across datasets (INV-01). The all view names the centres
  beside their pins, as a chosen set's names are. Counting is unchanged (§4). `tests/venue-pins.test.js` checks every
  neighbourhood.
- **The panel.** “รายชื่อในย่าน” (closed) lists every name by set; each opens its card (the reading without the map).
- **Condominium (display only).** The dataset registry's condominium dataset (group Land; CityMETER Condominium
  Thailand — Research Master, tab 07_PRODUCTION, read 16 Nov 2026, export SHA-256 in `meta.condo`): the points the
  CityMETER condominium appraisal map draws, checked 5 Nov 2026. Drawn: the 7,887 rows the source marks as observed in the
  production map (`observed_in_provider_tile_not_independent_site_confirmation`) whose search area is not held; not
  drawn: 328 held for a geography conflict or a duplicate and 131 with no unambiguous point. They are a set of the bar of
  their own (shown when points lie within 1 km of the outline), drawn round the open neighbourhood by 0.1° cell in view
  (`data/condo/`), with a dashed outline. **Never counted** in a neighbourhood, a share, a rank or a role: the
  dataset's own spatial policy says a display point does not make an area membership (Observed fact: the policy row
  `spatial_gate`). The card shows the source's buildings and floors and the appraisal per unit (median P50 and the
  P25–P75 range, baht per m²; an appraisal, not a sale price) with the source's search area as its boundary.

## 9b. Rail context of the map (0.2.3)

Owner 2026-11-18 15:32: map rail stations and routes around and between commercial districts to show connections; keep them slightly less prominent than districts.

- **What** (`data/rail.json`, `scripts/build-rail.py`): copied as published from CityMETER · Transit (montri-th/transit,
  its commit and the SHA-256 of each file in `meta.from`). Lines: `data/rail-lines.geojson`, the parts of each line and
  status merged, coordinates rounded to 5 decimals — the urban lines in service in Bangkok and its vicinity (10) and the
  projects under construction with a station list (7, among them the Thai–Chinese HSR and the new northern and
  north-eastern lines; one, Map Kabao–Thanon Chira, has stations but no alignment). Stations: `data/transit.json`, one
  row per station of a line (305), status as published (in service · under construction · not confirmed, an existing
  junction a project names). Interchanges: Transit's groups of stations a current network map connects (its words: a
  network map, not a confirmed walkway). National stops: `data/layer-srt.json`, the stops of conventional rail with
  scheduled trips in the OTP GTFS (176, nationwide; not SRT's whole station list). Railway lines outside the Transit
  data: the basemap's own OpenStreetMap railway (main lines; sidings, yards and tunnels left out).
- **The same stations as the dataset สถานีราง.** That dataset counts Transit's station–line records per neighbourhood
  like every dataset (§3; 301 — the 305 less the 4 not confirmed); `data/rail.json` is built from the same file, byte
  for byte (`tests/rail.test.js`). The rail context itself counts nothing: no share, rank, role or density reads it.
- **Quiet by role, never by opacity.** One neutral ink (`--text-secondary` since 0.2.4) for every line and station, never a line's
  identity colour or a categorical series (those mark the pillars here); the neighbourhoods' fills sit under it, their
  outlines, pins and records above it. Line and shape tell the kinds apart: in service = solid line on a ground-coloured
  casing and a filled dot · under construction = dashed line (the Transit demo's dash) and a hollow dot (also the
  stations not confirmed) · railway = thin solid line · national stop = small square (the Transit demo's shape). The
  basemap's own rail and transit lines are hidden on this map: they drew the same lines a second time. Lines from zoom 9
  (the outlines' zoom), stations from 11, names from 14 (national stops from 12); lines and dots under the 3D buildings,
  squares and names above them under the basemap's labels.
- **Legible (0.2.4).** Owner 2026-11-18 17:05: make barely visible rail lines easier to see. 0.2.3 drew it in
  `--text-muted` at 1–3.2 px, lost among the basemap's roads. Now `--text-secondary` (the ink of the outlines' own line;
  light #5F635A, dark #C4CECA): a line in service 1.4 px at zoom 9, 2.2 at 12, 3.2 at 15 and 4.6 at 18 on a casing
  about 2–3 px wider (`js/rail.js` `RAIL_WIDTH`), under construction 0.85 of it, the railway 0.9–2.8 px, stations
  2.6–6 px in radius, squares and names a step larger. It stays neutral and under the outlines: their data colours lead,
  and their coloured edge (3–5 px from zoom 14) stays wider than a line in service.
- **Reading it.** A pointer resting on a station shows its name, its lines as published, a status other than in
  service and, at an interchange, the stations it connects with; a national stop shows its province. The legend's
  ระบบราง and the map's credits carry the dataset, sources, date and boundary from `data/rail.json`
  (GTFS © OTP, CC BY 4.0; alignments and railway © OpenStreetMap contributors, ODbL).

## 10. Published fields

Per neighbourhood: code, name, other names, province, registry area (for an outline extended on the owner's word, its
own area and the date, `amended`, §2b), reference point, box, name status, whether the
outline was walked, the proposed roles, the kind (registry or lodging: the outline's origin) and whether it is first
drawn in this release, its lodging screen when it has one (§2a), and the counts, measures, subgroup counts, ranks,
highlights and pairs. Per held or collection name: code, name, province, status, the related codes, its lodging screen
and, for an admitted lodging area without an outline, `screen: 'lodging'`. `meta.lodging.aliases`: the 0.2.0 ids of the
lodging areas and their central codes (0.2.1). Per record (0.1.3, `data/records/`): dataset,
point, subgroup, the key and names its own public demo already publishes, its figure and a station's line. Per
condominium point (`data/condo/`): point, project name, buildings, floors, appraisal P25 / P50 / P75 and the source's
search area and province — not its production ids, observation ids, API addresses, pin roles or review notes, and not
the research master's address. Not published (owner 2026-11-16, omit internal registry fields from publication): the
registry's internal working fields — field questions and the segments still to walk, the registry's source ids, merge
notes, outline policy versions and the bundle's review counts — nor the registry's address, its export, its evidence
rows' text, reviewer notes or any person's name. Rail context (0.2.3, `data/rail.json`): per line its id, names and status;
the merged alignments; per station point, names, lines and status; Transit's interchange groups by name; per national
stop point, name and province — no ridership, operator records or source addresses. Outline amendments (0.2.4,
`meta.amendments`): per amended code its date, both areas, the places taken in with their OpenStreetMap ids and
names, the rules, the crossings and the OpenStreetMap release; `amendments/` holds the outline and the OpenStreetMap
ways it was drawn from (public data, ODbL). Since 0.3.0 the same holds for an outline redrawn by the owner's rule (§2c): its date, both areas, the rule in words, whether it was shared halfway, the basemap release; `amendments/` holds the outline (derived from OpenStreetMap, ODbL) and the drawing's export (`amendments/outline-rule-2026-11-24.json`: per outline its check figures, not published on the page).

Surroundings (0.4.0, §12, `data/around.json`): per neighbourhood and dataset in scope the two figures around; the
mid-rank percentiles of the glance; the codes of the centres with a «รอบศูนย์นี้» page inside and near, with their public
names and the distance in metres; `data/rings/<id>.json`: the two lines drawn on the map. No record list around a
neighbourhood is published in this release.

0.8.0: per neighbourhood also `review` (the date, the scope word and, where the registry gives one, its one-line scope
in Thai; the code's origin `was` when the screen had it), `revised` (date, scope, the former area) and `peer: false` for an
outline of a trading site only (§2g); the name people use there and the form of the place (`local`, `form`, as the
registry checked them on 2026-11-27/28). Per dataset of §20: its register, tab and export by SHA-256, the count rule in words,
the records, those placed and how (`placedBy`), the kinds, and the records without a point by province (`unplaced`) — never a
record, a key, a name or a point of those registers. `data/parks.json`: the parks within 1 km of a neighbourhood — name,
English name, whole area in ไร่, size kind, the register mark and the OpenStreetMap id (public data, ODbL). Places of worship
publish counts and kinds only.

## 11. Rebuild

```
# 1. the owner's .xlsx export of the registry (internal, never committed) and the bundle, unzipped into its own folder
# 2. the 16 demo repositories cloned side by side, their commits in commits.json ({repo: {commit, committed}})
# 3. (0.1.3) the condominium research master's .xlsx export (internal, never committed)
# 4. (0.2.0) restore the outlines the bundle stores as a byte alias, beside its revision summary
# 5. (0.2.1) the rows the registry admitted after that export, read back from the sheet: {spec: [[hex, name, province,
#    status, outline review]], blockSha} (internal, never committed); the build checks they are the screen's 79 new areas
#    and that the outline review is negative exactly where the registry drew a review draft (the 37)
python3 -I scripts/restore-bundle-member.py <bundle dir> lodging-review-2026-11-17/inputs/canonical-boundaries-existing358.geojson \
  <outlines dir>/national-gis/canonical-boundaries.geojson
cp <bundle dir>/gis/revision-summary.json <outlines dir>/national-gis/revision-summary.json
python3 -I scripts/build-data.py --bundle <outlines dir> --bundle-zip <bundle.zip> --registry <export.xlsx> --read-on <its export date> \
  --repos <clones at main> --commits commits.json --mapshaper <mapshaper> --condo <condominium export.xlsx> --condo-read-on <its export date> \
  --lodging <bundle dir>/lodging-held78-recovery-2026-11-18 --prev-canonical <the previous release's canonical-boundaries.geojson> \
  --admitted <read-back.json> --admitted-on 2026-11-18 --outline-amendments amendments/outline-amendments.geojson --out data
# 6. (0.2.3) the rail context, from the Transit clone (clean in data/; its commit and file hashes go into meta)
python3 -I scripts/build-rail.py --transit <clone of montri-th/transit> --out data/rail.json
# 7. (0.2.4) an outline extended on the owner's word (§2b) is drawn once, from the registry outline and the OpenStreetMap
#    ways kept in amendments/, before step 5; redraw it only if the registry changes that outline (the build says so)
python3 -I scripts/draw-outline-amendment.py <outlines dir> amendments/osm-rincome-2026-11-18.json amendments/outline-amendments.geojson
# 8. (0.3.0) outlines redrawn by the owner's rule (§2c): drawn once from the basemap tiles (headless, or in the live
#    demo's console) from release 0.2.6's outlines, written into amendments/ with the bundle's own geometry, before
#    step 5; redraw only to change the rule or the places (the build refuses an outline the registry has changed)
python3 -I scripts/draw-outline-rule.py draw --out <export.json>   # or the browser script in the live demo (§2c)
python3 -I scripts/rule-outlines.py review <export.json> --out <review.json>
python3 -I scripts/rule-outlines.py amend amendments/outline-rule-2026-11-24-r2.json --bundle <bundle> --lodging <lodging folder> \
  --on 2026-11-24 --choices amendments/outline-rule-choices-2026-11-24.json   # the owner's picks (§2c); the drawing is the
#    one the choices name as `drawing` (r2: his limits and industrial land), and amend refuses while a redraw is pending
# 8a. (0.5.0) the commercial screen's codes (§2d): drawn twice in the live demo from seeds round their reference points
#    (8 m, and 40 m), both exports in amendments/ until 0.7.8 (deleted on the owner's word, §2f: git history before it
#    keeps them); then, with the registry's export read privately for names and points,
python3 -I scripts/rule-outlines.py new amendments/outline-new-2026-11-26-point.json --wide amendments/outline-new-2026-11-26-wide.json \
  --seeds <[code, lat, lon] list the page drew from> --seeds-sha <16 hex digits the page reported> --info <names, provinces, districts> \
  --bundle <outlines dir> --lodging <lodging folder> --hold CMN-TH-BAFFB5235F --on 2026-11-26 \
  --out amendments/outline-new-2026-11-26.geojson --report <report.json>
#    and step 5 takes --screen amendments/outline-new-2026-11-26.geojson --screen-on 2026-11-26 --screen-hold CMN-TH-BAFFB5235F
# 8b. (0.6.1) the owner's answers of 2026-11-26 10:02 (§2e): the codes without buildings drawn again in the live demo with the
#    option cm (8 m seeds, then 40 m for the ones that drawing left unchanged) and ย่านตลาดไท with its own seeds and limits; the
#    two V4 drawings stay private (they locate codes the registry has not outlined; their SHA-256 are in the r2 file), the
#    market's is in amendments/; then
python3 -I scripts/rule-outlines.py revise --prior amendments/outline-new-2026-11-26.geojson --choices amendments/outline-new-choices-2026-11-26.json \
  --point <V4 drawing from 8 m> --wide <V4 drawing from 40 m> --special amendments/outline-new-2026-11-26-talad.json \
  --seeds <[code, lat, lon] list the page drew from> --seeds-sha <16 hex digits the page reported> --info <names, provinces, districts> \
  --bundle <outlines dir> --lodging <lodging folder> --on 2026-11-26 --out amendments/outline-new-2026-11-26-r2.geojson --report <report.json>
#    and step 5 takes --screen amendments/outline-new-2026-11-26-r2.geojson --screen-on 2026-11-26 (nothing held)
# 8c. (0.7.8) the owner's ticks of 2026-11-27 on the r2 file (§2f): used as drawn, narrow arms off, cut to 1 km, or taken off
python3 -I scripts/rule-outlines.py ticks --prior amendments/outline-new-2026-11-26-r2.geojson \
  --choices amendments/outline-new-choices-2026-11-27.json --on 2026-11-27 --out amendments/outline-new-2026-11-27-r3.geojson --report <report.json>
#    and step 5 takes --screen amendments/outline-new-2026-11-27-r3.geojson --screen-on 2026-11-26 (nothing held, one removed)
# 9. (0.4.0) the surroundings (§12): after data/neighborhoods.json, data/boundaries.geojson and data/records/ are built,
#    from the same 16 files (flat, <dataset id>.json; the estates with the demo's boundaries.geojson in industrialestate_dir/)
python3 -I scripts/build-around.py --sources <the 16 files> --shoppingcenter <clone of montri-th/shoppingcenter> --built-on <YYYY-MM-DD>
# 10. (0.7.10) «ความเป็นย่าน» (§18): after the people files of §15, from them alone (--check compares instead of writing)
python3 -I scripts/build-character.py
npm test
node scripts/check-lds-parity.mjs --lds <Landometer-Design-System-v0.9.7.md>
```

The build prints, per dataset, records · located · inside · provinces reached (and the condominium points shown, held and
without a point), and writes `data/build-report.json` (files with bytes and SHA-256, the shard folders with their file
count, bytes and a digest, totals, the strongest pairs). Rows' pairs follow the highlights' order (0.1.3; a set's order
changed with Python's string hashing before).

## 12. Surroundings «รอบย่านนี้» (on the page «ขอบเดินถึง» since 0.4.1) and the glance «ในย่านนี้» (0.4.0)

(0.4.1, owner 2026-11-25 23:01 proceed as proposed, D-10) The 400 m and 800 m from the outline's edge are named «ขอบเดินถึง» on
the page — a straight line from the edge (across a river through the crossings since 0.7.5, §17), not a walking route —
so they are not read as the neighbourhood's service area.
The service area, 1, 3 and 5 km from the edge for the figures of people, is round 2 (handoff/implementation-plan.json
`around.amendments`): a neighbourhood is larger than any venue in it, and from the edge its service area holds every
such venue's at the same distance. Measured (data/rings, 0.4.0): the median outline (0.21 km²) grown by 800 m covers
4.26 km², the area of a circle of 1.16 km — about a venue's smallest circle (1 km, 3.1 km²), against 28.3 and 78.5 km²
for 3 and 5 km. `data/around.json` (built for 0.4.0) still names the section «รอบย่านนี้» in its notes.

Owner 2026-11-25 08:15: apply the recommended demo updates — the recommended options of decisions D-1 …
D-9 of the proposal `02-CityMETER__commercialdistrict-neighbourhood-locale-insight-proposal__v1__2026-11-25`
(`handoff/around/`: `decisions.json`, `contracts.json`, the plan byte for byte in `plan.json`).

**Around (Observed fact, counted).** For each neighbourhood and each dataset in scope (a key of `rows[].c`), the located
records outside its outline and no farther than 400 m and 800 m from its edge, straight line (D-1; across a river through
the crossings since 0.7.5, §17): `data/around.json`
`rows[<id>].a[<dataset>] = [r400, r800]`, cumulative (r800 holds r400). Built by `scripts/build-around.py`:

- the record points are read from the 16 files `data/neighborhoods.json` pins (`datasets[].source`, every SHA-256
  checked) with the data build's own reader (`scripts/build-data.py#extract`), so every dataset keeps its scope;
- a record the data build counted inside the outline (`data/records/<id>.json`, matched by dataset, key and point) is
  never around it — so the inside and the around never hold the same record;
- distances are measured on the outline the map draws (`data/boundaries.geojson`: the delivered outline simplified at
  1.5 m with shared edges kept) in an azimuthal equidistant projection centred on the neighbourhood's reference point;
  the line on the map is that outline grown by 400 m or 800 m and simplified at 2 m (`data/rings/<id>.json`, display
  only), so it can sit a few metres off the exact distance; the counts never use it. In release 0.4.0, 6 records sit on
  the other side of the drawn outline from the data build's count — 5 inside the drawn outline that the build did not
  count inside (they are around, at 0 m) and 1 counted inside that lies just outside it (it stays inside, never around):
  the 1.5 m simplification, recorded in `meta.acrossTheDrawnLine`;
- a dataset with no located record in the neighbourhood's province has no key (out of scope, never 0).

The figures of two neighbourhoods can hold the same record (a shop between two outlines is around both): never add
figures across neighbourhoods, never add the inside to the around, never add two datasets (INV-01, D-3). Around is not
a catchment, a walking distance or a trade area. It is not the registry's lodging screen (§2a: walking distance along
the path network from its own start points, with a 50 m allowance) nor Yolk's reading (a straight radius from the
neighbourhood's reference point).

**The glance «ในย่านนี้» (one dataset per tile, D-3).** In the order of «รอบศูนย์นี้» of Shopping Center:

| Tile | Value inside the outline | Evidence | Level |
|---|---|---|---|
| คนอยู่ · Living here | registered residents, modelled — round 2 of the plan (D-9), not in this release: the tile says so (EVID-05 `not_yet`) | modelled | — |
| นักเรียน · Students | students the school dataset records for its schools inside (`rows[].m.school`) | source-listed | none: the school dataset has points for 81% of its records (D-4) |
| ห้องพัก · Rooms | rooms the lodging dataset records for its places inside (`rows[].m.hotel`), with the places that have a figure | source-listed | yes |
| ศูนย์และตลาด · Centers and markets | records of the Shopping Center dataset inside (`rows[].c.shoppingcenter`) | counted | yes |

States (LDS EVID-05): a dataset with no record in the province is out of scope (“— นอกขอบเขตข้อมูล”); none inside is a
measured zero (“ไม่พบ” with the zero count beside it); records inside without any figure are no data (“— ไม่มีข้อมูล” and
how many records lack it). The level is the five-step meter of «รอบศูนย์นี้», copied verbatim from
`montri-th/shoppingcenter` `js/venue-locale.js` @ `dfcc6cd`: `levelOf(p, count) = min(5, floor(p / 20) + 1)` for a value
above zero, 0 for a measured zero; `p` is the mid-rank percentile, 100 × (below + ½ equal) / n, among the neighbourhoods
of the reference set that have a value (rooms: 394 of 395 — one neighbourhood's lodging places carry no room figure;
centers: 395). `p` is stored to six decimals; the build stops if that would move a level or the colour sample from the
exact value's. The filled bars take the LDS `count` sample of `p`; every bar has an outline. The key under the tiles
names the peers of each level by their number (rooms 394 · centers 395).

**Reference set (D-8).** The 395 outlined neighbourhoods of release 0.4.0, codes in the order of
`data/neighborhoods.json` joined by a line feed: `meta.referenceSet` (id, n, SHA-256). It stays until a release names
the one it replaces; a neighbourhood added later is ranked against it. Release 0.5.0 keeps it (`REFERENCE` in
`scripts/build-around.py`, which stops if those 395 outlines change): the 56 outlines of the commercial screen (§2d)
take a level against the 395 without joining them (`meta.referenceSet.added`).

**Datasets with points for under 90% of their records (D-4).** factory, fitness, hospital, industrialestate, office,
pharmacy and school (`meta.lowLocated`): in the glance and the table of «รอบย่านนี้» they carry a star and show their
count and density, never a rank or a level. Their highlights elsewhere on the page are unchanged in this release
(reviewing them is a task of its own).

**Shopping centres with a «รอบศูนย์นี้» page.** The centres of Shopping Center's own set — countable, status supply, group
mall, community or outlet, with a point (`js/venue-locale.js#inLocaleSet`; 492 in `montri-th/shoppingcenter` @ `dfcc6cd`, 505 @ `1c15945` since 0.10.0)
— inside the outline only as the data build counted them (a centre the pinned Shopping Center file has no point for:
inside the outline the drawn line covers it in; 4 in release 0.4.0, `meta.venues.notInPinnedFile`), and outside it
within 800 m, nearest first (a centre of the pinned file the build did not count inside is near, at its distance:
under 1 m reads “ไม่ถึง 1 ม.”), so the inside and the around never hold the same centre: `rows[<id>].v = {in: [venue
id], near: [[venue id, metres]]}`, `byVenue` (each centre's neighbourhood and nearest outline) and `venues` (public
names). Joined by id, never by name. Both Shopping Center files are checked against their SHA-256 (`SC_PINNED` in the
script). In release 0.4.0: 166 inside 93 outlines, 356 centre–neighbourhood pairs within 800 m, 256 centres linked.

**On the page.** The section's switch reads inside · within 400 m · within 800 m (`f.around` = in · 400 · 800; inside is
the default and is never written in the address); the table stresses that column, the map draws the line at that
distance in one neutral ink in long dashes (`[6, 3]`, apart from the short dashes of rail under construction and of
compared outlines), under the outlines (never a data colour, never a fill), and frames it whole once its line has
loaded — a reader who moves the map meanwhile keeps the view. A rank in the table names its peers and how many
neighbourhoods share it (“มากอันดับ k จาก N ย่าน · ร่วม t ย่าน”); a starred dataset shows no rank and no colour
swatch. A neighbourhood with no highlight leads with how many datasets have records inside and within 800 m around —
a number of datasets, never one dataset ranked against another. On a narrow screen the table shows the inside column
beside the chosen one. Without `data/around.json` the table keeps the inside column alone and the page says what did
not load; a file of another data release (its neighbourhoods differ) is dropped the same way. The section ends with
its own provenance line: dataset · source · the data's dates · boundary (the outline and up to 800 m beyond it) ·
method.

## 13. Logos of the records and of the centres (0.5.1, 2026-11-26)

Owner 2026-11-26 06:14: check logos across demos including Transit, mirror venue logos in Commercial District for key venues and POIs, fix easy cases first and list deferred issues with recommendations in Markdown

- No logo is collected here. Every file is one a demo of the family already ships, checked against the SHA-256 of the record that ships it, through the family's logo kit (`scripts/logo-kit`, citymeter-logos 1.1.0, the same bytes as in Shopping Center, Pharmacy, Fitness and Luxury Brands; `tests/test_logo_kit.py` comes with it).
- Joined by ids only (`scripts/build-logos.py`): a record's key in its own demo → the brand id that demo gives it → the logo that demo's registry gives that id (the kit's own id or the same id in another dataset; never a name rewrite, never fuzzy) for Hotel, Fitness, Restaurants, Grocery, Camera Shops, Luxury Brands, Pharmacy and University; a shopping centre — and every centre «รอบย่านนี้» names — by its Shopping Center venue id through the kit's venue pool, roles `venue_specific` and `parent_complex` only (a shared department-store or chain banner is not a centre's own mark, so it is left out); an office by its Office ID (montri-th/office `data/office-logos.json`, 0.6.0); a station record by its line → the line's mark (montri-th/transit `data/operator-logos.json`, 0.4.0: a line in service whose GTFS names its operator). The source files are read at the commits recorded in `data/logos-report.json` (`inputs`); a brand file that differs from the one the records were built from (`neighborhoods.json` → `source.sha256`) is joined only where the key reads the same name (none differed on 2026-11-26).
- Build of 2026-11-26 (on the 451 neighbourhoods of 0.5.0): 3,186 of the 12,975 records inside the outlines carry a logo — every Grocery, Luxury Brands and Fitness record, 108 of 109 Camera Shops, 88 of 94 station records, 519 of 3,403 restaurants, 139 of 5,053 accommodation records (most have no brand), 135 of 278 pharmacies, 56 of 691 centres and markets, 29 of 189 offices; Factory, Government Office, Hospital, School and University records have no logo source yet (University's 13 sites belong to universities without a collected logo). 163 of the 537 centre names «รอบย่านนี้» lists carry one, counted per neighbourhood (73 of the 270 distinct centres). 452 files, 5.1 MB in all, 329 of 451 neighbourhoods with at least one.
- Display (the family rule): SVG and rasters ≤ 512 px and ≤ 64 KB keep their bytes; larger rasters are scaled uniformly to 384 px on the longest side as WebP (119 files; `sourceSha256` keeps the original's). Plates: the family's (`#FFFFFF`, `#E5E9E6`, `#182327`) as the source registry chose them, the same in both themes; never recoloured.
- Build of 2026-11-26 for 0.6.1 (on its 469 neighbourhoods, the family's checkouts at the commits of the 0.5.1 build, `data/logos-report.json` `inputs`): 3,353 of the 13,407 records inside the outlines carry a logo, 166 of the 543 centre names around them, 458 files, no SHA-256 issue; the shards of the 451 earlier neighbourhoods are byte for byte those of 0.5.1. Since 0.6.1 a raster still over 64 KB once scaled and saved lossless is saved at the first WebP quality of 90, 80, 70 that fits, alpha kept (one University mark, 76 KB lossless); no file of 0.5.1 changes by it.
- Build of 2026-11-27 for 0.7.8 (on its 534 neighbourhoods, the same checkouts: `inputs` equal to 0.6.1's): 3,700 of the 14,513 records inside the outlines carry a logo, 166 of the 544 centre names around them, 459 files (one Restaurant brand mark new), no SHA-256 issue; 410 of the 534 shards hold a logo; the shards of the 469 earlier neighbourhoods are byte for byte main's.
- Where: the card's head (32 px), the tip of one record (20 px), the names at a point and the panel's names (16 px), a spot's name on the map (14 px, only when every record of the spot has the same logo), and the centres «รอบย่านนี้» names (16 px). Decorative (`alt=""`): the name beside it is the identity. One shard per neighbourhood (`data/logos/<id>.json`, empty maps where none), loaded when the neighbourhood opens; a shard that fails to load is said (`partial('logos')`) and the names show alone.
- A logo identifies a brand or a place. It counts nothing, ranks nothing and is never evidence of a tenancy, an operator or a status beyond what its own demo says. The marks belong to their owners; showing one is not a trademark licence.

Rebuild (after `scripts/build-data.py` and `scripts/build-around.py`, with the family's checkouts side by side under one folder):

```sh
python3 -I scripts/build-logos.py --root <folder of the family's checkouts> --built-on YYYY-MM-DD
node --test tests/logos.test.js
```

## 14. The visual-first panel: levels, the fingerprint, the axes and the matrix (0.6.0, 2026-11-26)

Owner 2026-11-26 11:43: implement every proposal and publish — every recommended option of the proposal
`02-CityMETER__commercialdistrict-visual-first-panel-proposal__v1__2026-11-26` (owner's words of 06:21 · 06:47 · 07:56 ·
09:56 · 10:26 · 11:26 · 11:43, the decisions and Claude's reading in `handoff/visual/decisions.json`).

**The level of a dataset in a neighbourhood (D-V1 = D, D-V1c; an Inference: this demo's own index).** Peers: the
neighbourhoods of the release holding at least `minCount` (3) records of the dataset, nationwide — the peers of
“แน่นอันดับ k/N” (`r[3]` of a row, the build's density rank). In those peers, the count level and the density level
are each a mid-rank percentile, 100 × (below + ½ equal) / n; the level is their mean, 0–100, equal weights, no unit.
The rank of the level among the peers is 1 for the highest; equal levels share a rank (`js/levels.js#levelModel`). One
function gives the same value to every part of the panel: the fingerprint, the matrix of neighbourhoods × 16 datasets (38 since 0.8.0, §20),
the dots of the axes and of the comparison. A dataset with points for under 90 % of its records (D-4) has no level.
Why a mean: the outlines run from about 1 ไร่ to 6,633 ไร่, so a count mostly says “a large neighbourhood” and a density
“a small one”; their mean cancels part of each. It is a level within a declared group, never a total, a rate, footfall,
sales or demand.

**Colour (D-V1d).** The level takes the LDS 0.9.7 `count` LUT, all 41 samples (`js/levels.js#levelFill`, index
round(level × 40 / 100)), the same HEX on both themes, with a token outline and no opacity: an exception to DATAVIZ-02
(which keeps `count` for totals) that the owner approved for these dots and cells only (2026-11-26 11:26: option A now, option C in the next LDS release), until the next LDS release has a scale for a level within a declared group;
then the dots and cells move to it. The map keeps `density.area` among the neighbourhoods in view (D-V1b), so a map
colour and a dot can differ; the map key's title says so.

**Cells of the fingerprint and of the matrix (§4.1).** One per dataset, in the order of the datasets (Land 4 ·
Location 7 · Living 5, D-V7b): *ranked* (≥ 3 records of a complete dataset) — coloured by its level · *few* (1–2
records) and *starred* (points for under 90 %) — neutral with a dot (in the top corner where the head's cell carries
the dataset's pictogram) · *edge* (none inside, some outside within 800 m of the edge; only with `data/around.json`) —
a dashed edge · *zero* (none inside, and with the surroundings file none within 800 m) — a thick outline in
`--data-zero-outline`, where a ranked cell has a hairline edge, so a light level never reads as none · *out* (no
located record in the province) — a hatch in `--data-no-data`, never 0 · a highlight of the neighbourhood (§5, D-V2) —
a thick ring. The fingerprint's key counts datasets in each state (they make 16), never records (INV-01): every number
in it and in the image's name carries its unit (ชุด, datasets). A matrix cell reads to a screen reader as its figure and
level (or its state); pointing at it, tapping it or focusing it writes its full words — level, peers, count rank,
density rank — under its table (`js/app.js#matrixReadout`). A matrix is one stop of the Tab key; the arrows move from
cell to cell, Home and End to the row's ends, Ctrl+Home and Ctrl+End to the table's (`js/app.js#matrixKeys`).

**The axes อยู่ · เที่ยว · ค้าขาย (D-V6, D-V7 A; an Inference: placing a dataset on an axis is this demo's reading,
not the source's).** อยู่ (ชีวิตประจำวัน): grocery, pharmacies, hospitals, schools, government offices, rail stations,
fitness · เที่ยว (คนมาเยือน): lodging, shopping centres and markets, restaurants, luxury brands · ค้าขาย (คนทำงานและ
กิจการ): offices, universities, camera shops, factories, industrial estates (`js/axes.js#AXES`). An axis has no score,
no total and never ranks a neighbourhood; “ระดับสูง:” names its datasets at level 75 or more (“เด่น” stays the word of the
highlights, §5, which follow another rule: a highlight's level can be lower, and a level of 75 need not be a highlight).
A “?” at its head marks the
indicators it has no data for yet, named in the closed part with the open or CityMETER source looked at — a mark that
says “not yet”, never a promise; no partner is named. Rows: the dataset's name (it colours the map by the dataset), a
track with the dot at its level and a dashed line at 50, the count in its unit, the rank of the level `k/N`, and the
dataset's own demo at the province. At 400 or 800 m a dashed chip beside the count gives the records outside within
that distance (§12), never added to the inside; datasets found only there get rows of their own. The 0.4.0 table with
every figure at every distance stays whole in the closed part (D-V5).

**The matrix (§4.5).** Wherever several neighbourhoods show together — the similar mixes, the neighbourhoods that
stand out on several fronts, a province's or a search's list (its first 30, the most distinctive first; the rest by
name), the comparison — a `<table>`: a column per dataset named by its pictogram, its title and its words for screen
readers, a row header per neighbourhood. Its answer line (the similar mixes and the comparison) names the datasets
where every neighbourhood shown stands above level 50, with its peers by their number. Under the overview's and the
comparison's matrices a key names every dataset beside its pictogram (LDS ICON-01); under the similar mixes the axes
above already do.

**The comparison (§4.6).** One row per dataset that at least one compared neighbourhood ranks, each neighbourhood a
shape (circle, triangle, square, diamond) in its own lane at its level, coloured by it; the shapes are on the
neighbourhood's chip (which takes it out of the comparison) and its row of the matrix. The table of counts and
densities (since 0.1.0) is closed under it. Since 0.8.2 the comparison ends with its own provenance line (dataset ·
source · date · boundary: the neighbourhoods compared, draft outlines), as every view that shows numbers; before it the
tray had none (found by the registry's `30_DEMO_DATAVIZ_METHODS`, 2026-11-29).

**The first finding (§4.7).** The most concentrated dataset's share of its located records inside the neighbourhoods
and the neighbourhoods' share of the area as two bars, the next three datasets as bars in their pillar's colour; each
with its numerator and denominator in words (INV-03).

**Pictograms (D-V4 B).** One glyph per dataset, from the family's subset of Material Symbols Rounded (FILL 0 · wght 300
· GRAD 0 · opsz 24; `scripts/build-pictogram-font.py`, source font SHA-256 `7e74e365…`): the glyphs Shopping Center's
«รอบศูนย์นี้» gives the same datasets, and glyphs of their own for the five shops (camera shops, fitness, grocery,
pharmacies, restaurants) and for industrial estates; home · luggage · payments for the axes. Every pictogram stands
beside its name, or in a title, a column key and words for screen readers.

Measured on the code of 0.6.0 against 0.5.1, every neighbourhood at the default view, 400 px, dark theme, visible
characters without spaces (screen-reader words and closed parts left out): median text 2,216 → 2,321 (+4.5 %; 101 of
451 shorter), median panel height 2,745 → 2,681 px (−2.9 %; 327 of 451 shorter); by part (medians): the head 158 → 142,
highlights 108 → 58, what comes together 93 → 108, the axes (the 0.4.0 table before) 897 → 906, similar mixes 132 →
415 (`handoff/VERIFICATION.md` 0.6.0).

<a id="people"></a>

## 15. «ใครอยู่ตรงนี้»: residents, people who come to work and study, overnight visitors (0.7.0, 2026-11-26)

Owner 2026-11-26 14:03 (item 1): while awaiting resident model round 2, offer simple options for showing resident, visitor and commuter counts;
his answers 14:31–14:40 (D-12 option A allocates official figures to neighbourhoods, D-13, D-14; every word in `handoff/around/decisions.json`).
Files: `data/people/<id>.json` and `data/people/meta.json` from `scripts/build-people.py`; the residents from
`scripts/residents/build-residents.py`, whose output (`--out`) and cache (`--cache`) stay outside the repository.

**Three groups, three figures, never added together (INV-01).** Each is a model or a sum of recorded people. A modelled
figure reads “ราว” (about), rounded — 10 000 or more to the thousand, 1 000 or more to the hundred, 10 or more to the ten;
under 10 it reads “ไม่ถึง 10”. The at-least figure is rounded down by the same steps and never says ราว (under 10 it is
exact). A measured 0 reads 0 and has no level beside it. A part whose records within the distance carry no figure at all
is unknown — “ไม่มีตัวเลข (n แห่ง)”, never 0 — and a part some of whose records carry one says how many (“มีตัวเลข k จาก n”):
government staff are unknown at 1 km for 123 neighbourhoods. A university counts only when every site of it is located and
within the distance (its students are never split between campuses), so one with a site in reach that cannot be counted
reads “ยังนับไม่ได้ (n มหาวิทยาลัย)” and a partial part “นับได้ k จาก n มหาวิทยาลัย” (0.7.3; before it, “ไม่มีตัวเลข”): at
1 km for 35 neighbourhoods, at 3 km for 56, at 5 km for 70. Lodging without any room figure leaves rooms and guests unknown in the same way. None is
footfall, a number of customers or sales.

**Where (D-13; the river rule of §17 since 0.7.5).** ในย่าน = inside the outline the map draws (for a dataset, the
records the data build counted inside); 1 · 3 · 5 km = inside and within that distance of the edge (`f.reach`, 1 km by
default); the axis rows read the same file at 400 and 800 m («ขอบเดินถึง», §12), whose counts equal `data/around.json`
record for record (`tests/people.test.js`). Distances are measured in an azimuthal equidistant projection centred on the
neighbourhood's reference point, from the edge, so a figure does not compare one to one with a centre's circle of
«รอบศูนย์นี้». On the neighbourhood's bank they are straight lines; across a barrier river they go through the nearest
crossing (§17, the Shopping Center page's D70 rule from the same OpenStreetMap file by its SHA-256, D-14), and the page
says “วัดจากขอบย่าน อีกฝั่งแม่น้ำนับผ่านทางข้าม”. Expressways, rail lines and canals are not barriers, and no distance is a
walking or driving time. The walk edges of 400 and 800 m («ขอบเดินถึง») take the same rule: owner 2026-11-27 06:51: account for barriers at both 400 and 800 m (D-13; before it, an author
judgement). From 0.7.0 to 0.7.4 every distance was a straight line from the edge.

**คนอยู่ (modelled).** The method of «รอบศูนย์นี้» (variant A): production's `popCount` of each subdistrict, the civil
register's total of the latest month, spread over every building of CityMETER Building V4 in it by floor area —
footprint × estimated floors from production's vector tiles (z15, `hideWithParts`), or production's own GFA weight for a
building drawn from OpenStreetMap parts — over production's GFA total of the subdistrict; a building counts where the
centre of its footprint (of the union of its parts) lies. Run of 2026-11-26 (Observed): population month 2026-10, the
register's total equal to `popCount` in all 791 of the 792 subdistricts the outlines touch that carry one; 1,318,420 buildings read in 3,665 tile ×
subdistrict requests, 262 of them drawn from parts; none without an estimated floor. Seven outlines hold no building of
Building V4 (islands and hill villages among them): their figure is unknown — “ยังไม่มีข้อมูลอาคารในขอบนี้”, never 0.
Check against the Shopping Center page (`montri-th/shoppingcenter@78cf457`, `data/residents/049.json` and `100.json`,
`n[0]`, 1 km round the centre's point): SC-000337 8,887 against 8,858 (+0.32 %, 1,765 buildings against 1,778) ·
SC-002835 15,178 against 15,132 (+0.30 %, 2,229 against 2,235). Hypothesis for the gap: the buildings in production changed
between the two runs; not checked. The page says what the model is not: people who live here without being registered
are not in it, and a commercial building takes people by its floor area like a house, so a commercial area can read more
people than live there. 0.7.0 has the residents inside the outline and within 400 m, 800 m and 1 km of it (a second run
of 2026-11-26, `--reach 1000`: 10,697 tile × subdistrict requests over 1,063 subdistricts, 2,879,381 buildings of which
575 from parts, the register total equal to `popCount` in all 1,062 that carry one; the figures inside equal the first
run's for every neighbourhood). 0.7.3 adds 3 and 5 km and the residents map (V7-07; a run of 26–27 November 2026,
`--reach 5000`: 59,219 tile × subdistrict requests over 2,106 subdistricts, 7,213,960 buildings of which 638 from parts,
none without an estimated floor, the register's total equal to `popCount` in all 2,105 that carry one; the figures inside
and within 400 m, 800 m and 1 km equal the 1 km run's for every neighbourhood). 0.7.8 adds the 65 outlines of the owner's
ticks (§2f) from a run of 27 November 2026 in the session that built 0.7.4–0.7.6 (population month 2026-10, as before):
74,280 requests over 2,500 subdistricts, 8,044,674 buildings of which 644 from parts, the register's total equal to
`popCount` in all 2,499 compared; the people files of the 469 others are byte for byte main's. Every neighbourhood has residents within
3 and 5 km (the fewest, 41 within 5 km on an island; the median 61,603; the most 1,010,976 in central Bangkok, all
modelled, in a straight line; across a river through the crossings since 0.7.5, §17: 41, 60,830 and 1,010,475; in 0.7.8,
on 534 outlines: 41, 48,609.5 and 1,010,475, the 65 new ones between 8,986 and 179,961); the tiles
round them as above. The run's plan takes the subdistricts' extents as one array (0.7.3): the same
requests, in seconds rather than minutes.

**คนมาทำงานและเรียน (at least; D-12 amends INV-01 for this group only).** The sum of the parts the sources record, each
shown beside it: students the school register records for 2569 · students of a university when every site of the
university is located and within the distance (a university's students are never split between campuses) · workers on
the factory register · staff the government offices record (some kinds only) · office workers by the model of the
Shopping Center page (§26 there): the building's area (leasable, else the source's, unless the two conflict) × its
occupancy (its own, else 0.764) ÷ 12 or 10 m² a person, rounded outward, from `montri-th/office` `data/offices.json` at
`8e8d8be` (SHA-256 `4d225abb…`, `meta.parts.off.model`) — the low end in the sum, the range in the parts. Only records with
a point count. Shop, hotel and hospital workers are not in it, so the figure is a floor. When half or more of it comes
from datasets with points for under 90 % of their records (`meta.levels.lowLocated`: factory, fitness, hospital,
industrialestate, office, pharmacy, school) it carries a star and no level (the rule of «รอบศูนย์นี้» §30) — at 1 km that is
400 of the 469 neighbourhoods (Observed, this build).

**ผู้มาเยือนค้างคืน (guests a year, modelled).** A year, not a night as option A of D-12 worded it: the table gives the
year's guests, and a night would need the length of stay, which it does not hold (Claude's reading, recorded in D-12 for
the owner to confirm). The province's guests of the year (Ministry of Tourism and Sports, Table
17.1, 2024, published by the National Statistical Office; `scripts/people/mots-t17.1-2567.tsv`, its SHA-256 in the meta)
shared by recorded rooms: rooms of the Hotel dataset's lodging within the distance × the province's guests ÷ the
province's recorded rooms. A lodging place takes the province whose outline holds it, else the nearest within 0.05°; 6
places outside every province are left out. Day visitors are not counted; the map of places visitors use (§16) stands
for them as an inference.

**ศูนย์และตลาด.** The Shopping Center dataset's located records within the distance (places, not people).

**Levels.** Per figure and distance, the mid-rank percentile among the reference set of 0.4.0 (395, D-8), “ระดับเทียบ
N/100” with the five steps of «รอบศูนย์นี้» (`levelOf`); a starred figure or a figure without data has none.

<a id="maps-and-topics"></a>

## 16. The round maps and the topic rows of น่าอยู่ · น่าเที่ยว · น่าค้าขาย (0.7.0, 2026-11-26)

Owner 2026-11-26 14:03 (items 2 and 2.4): คงคำเดิมทั้งความน่าอยู่ ความน่าเที่ยว และความน่าค้าขาย; เพิ่มตัวเลขและข้อมูลเชิงคุณภาพรองรับแต่ละด้าน ·
the charts of the panel are small, hard to read and unlike those of Venue Locale Insight, and the round heatmaps are missing
(D-V6b in `handoff/visual/decisions.json`; D-16 in `handoff/around/decisions.json`).

**The round maps (D-16, Claude's reading under his 14:03 words; his check pending).** As «รอบศูนย์นี้» draws them (D55,
D59 of the Shopping Center page): the places within 5 km of the edge, straight line (a cell across a river beyond 5 km
through the crossings is hatched and kept out of the directions, §17), counted in cells of 250 × 250 m of
the neighbourhood's local projection (a cell on the 5 km line can have its centre a little beyond it). ที่ผู้มาเยือนใช้ = located places of eight datasets per cell (lodging, centres and
markets, groceries, restaurants, pharmacies, fitness, luxury brands, camera shops) on the LDS `activity` scale ·
ที่ทำงานและที่เรียน = places of seven (offices, government offices, factories, industrial estates, universities,
hospitals, schools) on `count` · คนอยู่ = registered residents (modelled) per cell on `density.area` (0.7.3, the run over
5 km): the residents of every building of Building V4 within 5 km of the edge added in the cell its footprint's centre
falls in; modelled, so the lead reads “ราว”, the table rounds by the steps of «ใครอยู่ตรงนี้» and reads “ไม่ถึง 10” under
ten, the legend's ends too, and a map whose 5 km holds no building of Building V4 reads “ยังไม่มีข้อมูลอาคารในระยะ 5 กม.”,
never 0; its provenance names the register's month and Building V4, its boundary the buildings within 5 km. Adding places of the listed datasets per cell amends INV-01 for these two maps only:
the map, its legend, its direction line and its table read those cells; the heading says อนุมาน (an inference of where
people go, not people or visits); no other figure on the page adds places across datasets. Colours: all 41 samples of
the map's scale, ranked within that one map, the same HEX on both themes; a pale cell keeps a hairline edge. Over the
cells: the outline, the walk edges 400 · 800 m and the 1 · 3 · 5 km lines with their labels, north up. The line under the
map names the direction holding the most (eight directions from the reference point); “อ่านแผนที่เป็นตาราง” gives every
direction by distance band (inside · to 1 km · 1–3 km · 3–5 km) as the reading without the map; a band without places
reads 0, and the datasets of the map that do not reach the province are named under it.

**What a reader finds the way by (0.7.1, D-17).** Owner 2026-11-26 17:51: consider showing roads, sea, waterways and terrain on radius maps as in Shopping Center; on the file, retrieve the file from the owner’s Mac. Every round map
draws, from OpenStreetMap (`scripts/build-context-map.py`, embedded by `scripts/build-people.py --context` as `map.ctx`;
the people meta keeps the source as `context`): the sea (the ground the coastline leaves on its right, never where the
reference point stands) and water areas of 10,000 m² (6.25 ไร่) or more (natural=water, landuse=reservoir,
waterway=riverbank), both filled in the basemap's water and shore tones *under* the cells, so a cell keeps its colour
where it meets water; and *over* the cells, in the ink and paper of the map's label chips as «รอบศูนย์นี้» draws them:
rivers (waterway=river, in the map's role blue), roads of four classes (motorway, trunk, primary, secondary), rail
(rail, subway, light rail, monorail; no service track, nothing for industry, the military, tourism or tests), the
operating stations of CityMETER Transit and the national rail stops with scheduled trips the main map draws
(`data/rail.json`; a national stop within 150 m of a Transit station is that station), and at most one sea, one river,
four road and three station names, placed so that on a map 360 px wide none overlaps another, the outline, the 1 · 3 ·
5 km labels or the north mark (the station nearest the reference point that has room first; a name OpenStreetMap gives
only in Thai stays Thai on the English page). The panel draws the map 250–440 px wide, so the page fits the names again
at the width it draws (0.7.2, `js/people.js#fitMapNames`, again whenever the map changes size): a name that would cover
an earlier one in that order, a ring label or the north mark, would sit on the outline or would leave the map is hidden
(2 px of touching allowed) — the live check of 0.7.1 found names touching on a map 325 px wide. Lines are clipped to the 5 km ground and simplified to 12 m, in the map's
own 25 m units. The file is the Shopping Center page's (D-14): Geofabrik's extract `thailand-261124.osm.pbf`, data to
2026-11-24T21:21:23Z, SHA-256 `62b496bf2383ddd266cfcd3456cd03064db1887399f2a4c869bbf953bfd12d24`, checked by the build and
kept outside the repository; © OpenStreetMap contributors, ODbL 1.0, credited on the map's provenance line with its
date. The lines are to read the map by: they are never counted and never a distance. The barrier rivers and crossings the
distances go through (§17, since 0.7.5) are built apart from the same file by `scripts/crossing/`, not from these lines. The key names only what the map draws. Rebuild: `python3 -I scripts/build-context-map.py --repo . --osm <the
extract> --out <outside the repository> [--cache <outside>]`, then `scripts/build-people.py … --context <that file>`;
the same inputs give the same bytes, and a context drawn on another frame stops the people build.

**The topic rows (D-V6b, binding; supersedes D-V6).** The axes keep the owner's words น่าอยู่ · น่าเที่ยว · น่าค้าขาย; the
guard D-V6 kept by leaving “น่า” off the screen moves into the rows (`js/indicators.js`): (1) every row is one sentence with
its number, its unit and what it means, and its label (แบบจำลอง · อย่างน้อย · a star); (2) no score, no total and no rank of
a neighbourhood per axis (D-V7 A stays); (3) a topic without data reads “ยังไม่มีข้อมูล” and what would fill it, never 0, and
a dataset that does not reach the province says so beside the one that does; (4) placing a topic on an axis is this
demo's reading (an Inference), not a verdict on the neighbourhood. Rows (counts at the axis distance: inside, or inside and
within 400 / 800 m): **น่าอยู่** — กิน (restaurants and groceries, the kinds of restaurant inside) · ของจำเป็นใกล้ตัว (how
many of seven everyday datasets are present, the ones not found by name) · การเดินทาง (rail stations; buses and boats: no
data yet) · คนและความแน่น (registered residents inside and per km²) · ความคึกคัก (the restaurant level of §14) · ออกกำลังกาย
และสีเขียว (fitness; parks: no data yet — since 0.8.0 park ground in ไร่ from OpenStreetMap, ahead of gyms, §20) · อากาศและความสงบ (no data yet: PM2.5, noise). **น่าเที่ยว** — ที่พัก (rooms inside,
kinds of lodging, guests a year) · ช้อปปิ้งและแฟชั่น (centres and markets, luxury brands and their product groups) ·
ความหลากหลาย (how many of the counted kinds are present) · พิพิธภัณฑ์ ศิลปะ แหล่งเรียนรู้ · ประวัติศาสตร์ · กลางคืน คอนเสิร์ต
โรงภาพยนตร์ · ธรรมชาติ หาด ภูเขา น้ำตก (no data yet, each with the open or CityMETER source looked at; since 0.8.0 places of
worship stand with history and the registers of arts and cinemas have their rows, §20). **น่าค้าขาย** — ผู้ซื้อ
(the three groups of §15 side by side, “สามกลุ่มไม่รวมกัน · ไม่ใช่จำนวนลูกค้า”) · กำลังจ่าย (luxury points of sale; land prices
and rents not in this demo, never the income of the people here) · คนทำงาน (offices and office workers, modelled) ·
กิจการรอบตัว (factories, industrial estates, camera shops) · คู่แข่ง พันธมิตร สาขาของเรา (the business type and brand
picker of D-15: “ยังไม่มีข้อมูล” until the page offers it). Every count carries its dataset's unit and, under 90 %, its star;
a dataset a row reads that does not reach the province is named on the row (“ยังไม่มีข้อมูลในจังหวัดนี้: …”); the modelled
figures say แบบจำลอง. The datasets' levels of §14 fold under the rows of each axis. The sentences of the people block, the
maps and the rows are 14 px; tags, keys and table heads 13 px; the provenance lines keep the panel's 12 px (V7-05).

<a id="river-crossings"></a>

## 17. Across a river: distances through the crossings (0.7.5, 2026-11-27)

Owner 2026-11-27 07:09: question whether residents can cross the river from Bang Kachao to Punnawithi — the straight line of 0.7.0–0.7.4 counted the people of Bang Krachao, across the Chao Phraya,
within 3 and 5 km of ปุณณวิถี. The rule that answers it is the Shopping Center page's D70 (its DATA_METHOD §32), the one
D-13 already asked for (1 · 3 · 5 km on 26 Nov 14:40; 400/800 m on 27 Nov 06:51, “คิดด้วย”). Ferries count as that page
counts them: owner 2026-11-27, the option count boats as Shopping Center does in Claude's question, over «ไม่นับเรือ» (D-18 in
`handoff/around/decisions.json`).

**The rule (Inference: a model of reach, not a route).** On the neighbourhood's bank, the straight line from the edge as
before. Across a barrier river, a place, a building or a cell is reached through the nearest crossing — edge → crossing
→ place, each leg a straight line, crossings chained when the way runs over more than one river — and it counts at a
distance only when that sum is within it; it is never nearer than the straight line. Not walking or driving time, not a
timetable: a ferry counts whatever its hours.

- **Barrier rivers**: OpenStreetMap `waterway=river` ways whose name is “แม่น้ำ…” (and the misspelling “แม้น้ำ…”) or whose
  English name holds “River”, a Thai name that is not คลอง or ห้วย; the name of a river relation when the way has none; an
  unnamed way that closes the gap between named parts of one river; a mouth within 2 km of the coast drawn on 20 km
  along its last segment, so the sea end leaves no way round.
- **Crossings**: highways of every class that cross a barrier river (not marked under construction, proposed, planned,
  abandoned, disused, razed or demolished, nor `highway=no`; a way marked `access=no` or `private` only when a tag opens
  it to people on foot, bicycles or vehicles), footbridges, fords, metro
  lines (subway, light rail, monorail) and rail tunnels, and ferries up to 1.6 km long that are not express boats (a name
  with “ด่วน” or “express”, or a way in an express route).
- **Banks**: per neighbourhood, a window of its outline's bounds plus 10 km on each side, the rivers drawn on a 20 m raster
  (lines 8-connected) and the banks the regions between them (4-connected). A crossing links two banks at each change
  of bank along it (the Shopping Center's §32 speaks of a crossing's two ends; a crossing over two rivers links three
  banks here), at its exact intersection with the river nearest that change. The neighbourhood's own banks are the banks
  of the raster cells inside its outline; a bank holding fewer than 6 of them or under 2 % — a sliver where an outline
  is drawn over the river's line — is left out, and an outline too small to hold a cell takes the bank of a point inside
  it. (Until the independent review of 27 November, points on the edge added banks too, and for four riverside outlines
  that took in the far bank: ธานี–ประเวศนคร สุโขทัย, วัดเกต–เจริญเมือง, จันทนิมิต–ตรีรัตน์ and ถนนแม่น้ำแคว–แกนเกสต์เฮาส์บ้านเหนือ.)

**Counts (Observed fact, of the file).** The extract of the Shopping Center page (D-14): `thailand-261124.osm.pbf`,
SHA-256 `62b496bf2383ddd266cfcd3456cd03064db1887399f2a4c869bbf953bfd12d24`, 330,871,226 bytes, © OpenStreetMap
contributors, ODbL 1.0; the file and the cache built from it stay outside the repository (cache SHA-256 in
`data/people/meta.json` `crossing.cacheSha256`). Barriers: 1,277 named ways, 42 gap ways, 29 mouths; crossings 3,264 —
2,744 bridges, 190 other roads, 227 footways, 5 fords, 8 metro lines and tunnels, 90 ferries. The Shopping Center page
publishes 1,437 named ways, 209 gap ways, 33 mouths and 3,411 crossings from the same file (bridges 2,840, other roads 243,
footways 225, fords 4, metro 8, ferries 91). The scripts here are this repository's own reading of the written rule, not
that page's scripts, and the difference is not traced to a rule; so the agreement is measured on what both publish, and
one place does not always give the same figure on both pages.

**Agreement with the Shopping Center page (Observed fact, `scripts/crossing/parity.py`).** From each of its 267 centres
with a river within 5 km, over the 250 m cells of its residents map: of the 73,460 cells it publishes across a river,
73,187 are across here too (99.63 %), and 229 more are across here only; of the 73,187, the distance through the crossings
is the same to 10 m for 94.50 %, within 20 m for 99.55 %, farther apart for 294, and reached through a crossing on one
side only for 35 (on the other side no crossing in the window reaches that bank).

**What changes in 0.7.5 (Observed fact, against 0.7.3).** 208 neighbourhoods have land across a barrier river in their
5 km map (a cell on another bank).

- Residents (§15) within 400 m, 800 m, 1, 3 and 5 km lose the people across a river whose way through the crossings is
  longer than the distance: the figure is lower than 0.7.3's in 70, 94, 100, 154 and 189 neighbourhoods, higher in
  none; inside the outline nothing changes. The other people figures (students, workers, rooms and guests, centres and
  markets) take the same rule, and the levels are computed again from the new figures. Within 5 km the fewest residents
  are 41 (on an island), the median 60,830 and the most 1,010,475 (modelled).
- The 400/800 m counts of `data/around.json` («ขอบเดินถึง»): 178 dataset figures in 65 neighbourhoods are lower (222 of
  their 400 m and 800 m values), none higher; the centres near the edge take the same rule.
- The four riverside outlines whose far bank the first build of 27 November took as home now count it through the
  crossings: within 1 km ธานี–ประเวศนคร สุโขทัย 16,435 → 14,763, วัดเกต–เจริญเมือง 29,569 → 28,440, จันทนิมิต–ตรีรัตน์ 19,501 →
  18,273, ถนนแม่น้ำแคว–แกนเกสต์เฮาส์บ้านเหนือ 19,115 → 19,034 (0.7.3 → 0.7.5).
- The round maps (§16): the cells across a river within the distance the tiles read in a straight line but beyond it
  through the crossings (or reached by none) are hatched in the map's ink — a cell already beyond it in a straight line
  is not the river's doing and stays plain, as on the neighbourhood's own bank; the nearest crossings within 5 km, at
  most 12, are small diamonds; and a cell across, within 5 km in a straight line and beyond it through the crossings
  (both read in tens of metres, as the hatch reads them), carries band 4 in its record and is left out of the
  directions, while a rim cell past 5 km in a straight line stays band 3 on either bank. Under the tiles, when at least
  1 % of the straight-line residents live across a river, a line names the river (nearest first, one name per river; a
  river OpenStreetMap names only in English keeps that name on the Thai page), that share and the crossing through which
  the distance of most of those still counted is measured — “วัดระยะผ่าน …”, a distance and never people the crossing
  carries (owner 2026-11-27 08:57 question whether boats really carry 16,000 people; the line read “ข้ามที่ …” before) — or the
  nearest crossing when none is counted at that distance; a fold sets the four figures through the crossings beside the
  straight ones (`st` in `data/people/<id>.json`: the straight figures at every distance where one differs; the fold
  reads 1, 3 and 5 km).
- ปุณณวิถี within 5 km: 18,777 of the 453,771 residents of the straight line live across the Chao Phraya; 16,588 still
  count through the crossings, the distance of 15,494 of them measured through เรือข้ามฟากวัดบางน้ำผึ้งนอก - วัดบางนานอก
  (way 40346702) — how far they live by that way, not how many the ferry carries — so the figure is 451,583. Without ferries it would be 434,994 (built for the owner's question, not published).

**Without ferries (D-19, owner 2026-11-29 00:41 and his answer exclude boats; done in 0.9.1).** His item 4: apply existing river and physical barrier rules to neighbourhood heatmaps; account for long detours from Bang Kachao or explain why they are unnecessary. The maps and figures already take the river (above); Bang
Krachao counted for ปุณณวิถี through its ferries (D-18). Without ferries the crossings are the bridges, tunnels, footways and
metro lines (`--crossing-kinds no-ferry`, every builder): ปุณณวิถี's nearest crossings within 5 km are three ferries, so all of
Bang Krachao falls beyond 5 km (434,994 residents within 5 km instead of 451,583). The rebuild — the rivers cache from the
OpenStreetMap file of D-14, the residents run, the people, surroundings, character and profile files — waits for that file:
this session could not reach it (the Drive connector stops at 10 MB, Geofabrik is outside its network, no folder of the
owner's computer is connected). Until then the page keeps D-18 and says ferries count.
Done in 0.9.1, from the same file by SHA-256 (`62b496bf…`) and its rivers cache: every builder with `--crossing-kinds
no-ferry`. Residents were run again (production, the register of October 2026) for the 132 outlines with a ferry crossing
within 5.3 km of their edge — a place counts through a crossing within 5 km only when that crossing lies within 5 km of the
edge, so no other outline can change — and the 93 new ones; the 592 others keep their figures, equal by construction, which
`scripts/build-people.py` checks before it takes them from the previous run (`meta.residents.carriedFromKinds`; it stops if a
carried outline has a ferry within reach). People files: 5 km and 3 km figures moved in 109 of them, the maps' distances in
124; «รอบย่านนี้» 245 of 23,056 figure pairs in 27 neighbourhoods; the profile measures its 800 m the same way. ปุณณวิถี within
5 km: 434,994 residents (451,583 with the ferries); its three nearest crossings are ferries, so its map draws no crossing.

**0.7.8 (Observed fact, against main).** With the 65 outlines of §2f, from the same OpenStreetMap file and river cache:
227 of the 534 neighbourhoods have land across a barrier river in their 5 km map (19 of the 65), 207 people files have a
figure through the crossings other than the straight one (18 of the 65), and 195 dataset figures of `data/around.json`
are moved by the rule (17 in the new rows). The 469 earlier rows, people files and maps are byte for byte main's.

**Records.** `data/people/meta.json` `crossing` {rule, kinds, osm, counts, method, cacheSha256, neighbourhoods} and
`maps.x`; per neighbourhood `map.x` {k: [cell, tens of metres through the crossings (−1: no crossing in the window
reaches that bank), tens of metres in a straight line] for the cells across; c: the nearest crossings reached within
5 km, at most 12, in the map's 25 m units; r: the rivers within 5 km, nearest first, one entry per river; a: the share
across per distance; u: the crossing through which the distance of most of those counted is measured}; `data/around.json`
`meta.crossing`, and `meta.release` the page's release (it read 0.6.1, the release that first built the file, until the
review of 27 November).

**Limits (Inference).** A building within about 20 m of a river's line can be read on the wrong bank (the 20 m raster).
190 crossings are ways OpenStreetMap draws over a barrier river without a bridge or tunnel tag — dams, weirs, culverts
or drawing errors among them — and they count as crossings, named on the page as a bridge or by the road they carry, as
on the Shopping Center page. A ferry counts whatever its timetable or capacity. Expressways, rail lines and canals are
not barriers. A neighbourhood whose 5 km holds a barrier river but no land across it (the river ends there, or the
outline sits on both banks) has no river line and no `map.x`.

**Rebuild.** Outside the repository: `python3 -I scripts/crossing/rivers.py --osm <thailand-261124.osm.pbf> --out
<rivers cache>` (about 90 s), then `scripts/residents/build-residents.py … --reach 5000 --crossing <rivers cache>` (the
request cache of §15; about 10 minutes), `scripts/build-people.py … --residents <that file> --crossing <rivers cache>` and
`scripts/build-around.py … --crossing <rivers cache>`; `--crossing-kinds no-ferry` builds the variant without ferries.
The people build reads the cache only when its SHA-256 is the one the residents file was built with, and stops when the
residents file was built from another cache or other kinds. `python3 -I
scripts/crossing/parity.py --cache <rivers cache> --shoppingcenter <a checkout of montri-th/shoppingcenter>` prints the
agreement above.

<a id="character"></a>

## 18. «ความเป็นย่าน»: the three levels as one triangle (0.7.10, 2026-11-27)

Owner 2026-11-27 18:05: how can the XY plot show 3 axes for living, visiting and trading;
his answers to Claude's questions (received by 18:23): use residents, visitors, and centres and markets for the value of each
axis (D-V11) and use a tiered triangle for the chart (D-V12; `handoff/visual/decisions.json`). The Shopping Center
page places a centre on two ranks, people living and people working nearby, and names its quarter; this is the same
reading on three corners.

**What each corner reads (Observed fact and modelled figures, ranked).** อยู่ = คนอยู่ (residents, modelled, §15) ·
เที่ยว = ผู้มาเยือนค้างคืน (guests a year, modelled, §15) · ค้าขาย = ศูนย์และตลาด (centres and markets counted, §15), each as the
level the tile of «ใครอยู่ตรงนี้» prints at the same distance (inside · 1 · 3 · 5 km from the edge, `f.reach`): the mid-rank
percentile among the reference set of 395 neighbourhoods (D-8). `scripts/build-character.py` copies those levels from
`data/people/<id>.json` into `data/character.json` (`rows[<id>][<distance>] = [res, gst, ctr]`) so the page can compare
one neighbourhood with all 534: the tile's own number (`p`, rounded by the page as the tile rounds it), 0 where nothing is
counted at that distance (the tile prints 0 with no level; the corner reads ไม่มี), null where the tile has no figure —
inside their outline 8 neighbourhoods have no triangle, 7 without a building of Building V4 there and 1 without a figure
of overnight visitors; the page says which figure is missing.
The corners are measures, not scores of น่าอยู่ · น่าเที่ยว · น่าค้าขาย: the topic rows keep no score, total or rank per axis
(D-V6b). People who come to work and study are not a corner: their figure has no level where half or more of it comes
from datasets with points for under 90 % of their records — at 1 km, all but 73 of the 534 (D-V11).

**The triangle.** Each corner at its level (0 at the centre, 100 at the outer line), the corner's dot in the LDS
`count` sample of its level with an outline (as the tiles' meters), a hollow ring where nothing is counted; the dashed
line is the middle level (50) and the grey band the middle half (25–75) of the reference set, which a mid-rank
percentile makes so by construction. No url(#…) reference (the guard of 0.7.9), width and height beside the viewBox,
the three numbers and the type in its title and beside it.

**The type (Inference).** Which corners reach 50 on the numbers the page prints: eight types — ครบสามด้าน, อยู่ + เที่ยว,
อยู่ + ค้าขาย, เที่ยว + ค้าขาย, ย่านอยู่, ย่านเที่ยว, ย่านค้าขาย, เบาบาง — with how many of the neighbourhoods drawn at that
distance share it. At 1 km in this release (534 drawn): ครบสามด้าน 136 · อยู่ + เที่ยว 15 · อยู่ + ค้าขาย 49 · เที่ยว + ค้าขาย 19 · ย่านอยู่ 46 · ย่านเที่ยว 42 · ย่านค้าขาย 24 · เบาบาง 203. The three levels rise together with the size of a place,
so most neighbourhoods are high on all three or low on all three.

**The five nearest (Inference).** The five neighbourhoods closest on the three levels at the same distance (straight
distance in level points; ties by code), each opening its own panel. Close levels do not make shoppers, sales or a
location alike, and a higher level does not make a better location.

<a id="daypart"></a>

## 19. «ช่วงไหนน่าจะคึก»: the 7 × 24 grid of a neighbourhood (0.7.10, 2026-11-27)

Owner 2026-11-27 18:04: the side panel lacks a 7×24 daypart heatmap; his answer to Claude's question:
option 1 styled like Shopping Center (D-V10). The proposal of 25 November left the grid out because no
hour of a neighbourhood is measured; that still holds — the family's datasets carry almost no opening hours — so the grid
is a **Hypothesis**: a generated prior on observed and modelled figures, read relative to the neighbourhood's own busiest
hour, never people, footfall, customers or sales (MBB §3.7).

**Look and reading (the Shopping Center page's busy block).** One line for the busiest hours of the week, the grid of
seven days by 24 hours in neutral foundation tones (a prior never takes a data colour), its five levels — เงียบ ·
ค่อนข้างเงียบ · ปานกลาง · คึก · คึกที่สุดของสัปดาห์ — and, folded, each day's busiest hours and the rules with their
strength. An area does not close, so there is no level 0. A cell's level is its share of the week's highest value: under
0.35, 0.55, 0.75 and 0.9, then 0.9 and above (the Shopping Center page's cut points).

**The rules (`js/daypart.js`, this page's reading of the Shopping Center page's rule family for an area).** A base pattern
of an area — the day into the evening, weekends fuller than weekdays — then Friday evening busier and Sunday night quieter,
then shifts whose strength comes from the people record within 1 km of the edge: residents (after work on weekdays,
families at weekends), overnight visitors (every day, evenings) and centres and markets (late morning to evening) by their
levels, as (level − 40) / 50 within 0–1 as there; offices and government offices (lunch, after work, fewer at weekends),
factories and industrial estates (after the shift, Sunday), schools (after school, weekend classes), universities
(afternoon to evening) and rail stations (weekday mornings and evenings) by how many there are — 1–2 a quarter of the
rule's shift (the fold reads เล็กน้อย, slight), 3–9 half (ปานกลาง, moderate), 10 or more the whole shift (no word, as the
Shopping Center page names none at full strength). The hours each rule shifts and by how much are written in `RULES`; the Shopping Center
builder's own weights are not in this repository, so this grid is not that page's numbers, only its kind. The grid reads
1 km whatever distance the tiles read. A count of a dataset with points for under 90 % of its records only switches a
rule on and sets its step; it is never shown as a level.

**Limits.** The grid says when activity is likely higher or lower than at this neighbourhood's own busiest hour; it does
not compare two neighbourhoods, count people or measure hours. Check it by walking the area in the hours it calls busiest
and in those it calls quiet.

## 20. The registry's research datasets, parks and places of worship (0.8.0, 2026-11-28)

Owner 2026-11-28 20:12: count Benjakitti Park within 800 m of Queen Sirikit district; give large parks more influence on livability than gyms; explore using all 44 linked datasets for neighbourhood insights, including those without demos;
21:21, on downloading the temple register's tab through his Chrome: approved.

**Which datasets.** The 16 demos of 0.7.10, the two demos the family added since (Housing Estate: land-allocation permits
at the point production draws; Tourism: attractions, kind 0 of its file), and 20 counted-only datasets (since 0.25.0 four, §34: the shops and places to learn have demos of their own): 18 research registers
of the Dataset Registry that have no demo yet (banks, gold, optical, salons and barbers, furniture, sport, apparel, beauty,
massage and spa, nails, beauty clinics, play places, pets, car services, hobby, IT and services, arts and edutainment,
cinemas and theatres), parks and places of worship. 38 datasets, each in its own unit, never added.

**Counted, not shown.** A register's count rule is its own: its `count_eligibility` and status fields, or the list it
prepared for Yolk (`MCP_COUNT_VIEW`), one unit per key it counts once (`scripts/build-registry-points.py`). A record is
placed by its own point when its `geometry_status` is one the register treats as the record's point, else by the host
centre it names (a Shopping Center venue id with a point), else it is not placed; a point farther than about 5 km from every
province is a wrong pin and not placed. The registers' rights gate does not let their geometry be redistributed, so the
points stay outside the repository: the page gets counts inside and within 400 m and 800 m, kinds inside, coverage, ranks,
levels, highlights and pairs — never a record, a key or a pin. Records without a point are counted by the province the
register names (`unplaced`) and read “ทะเบียนมี N … ในจังหวัดนี้ที่ยังไม่มีพิกัด”, never a 0 of a neighbourhood. A dataset
placed for under 90 % of its records keeps the star of D-4 and gives no highlight, no share in the Aha and no level.

**Parks** (`scripts/build-parks.py`): the park register names 2,227 parks without a checked point, so the ground of a park
comes from the Shopping Center page's OpenStreetMap extract (D-14, `thailand-261124.osm.pbf`, `62b496bf…`): leisure=park not
private, 400 m² or more, cut into 40 m UTM squares — one square = 1 ไร่. A neighbourhood's figure is ไร่ of park ground, never a
count of parks; the parks within 1 km are named in `data/parks.json`; a name matching the register's in the same province is
marked (an Inference, the mark only).

**Places of worship** (`scripts/build-worship.py`): the temple register (`01_PLACES`, 53,045 rows of the Buddhist, church and
mosque registers) has no point for any row, so the places come from the same OpenStreetMap file: amenity=place_of_worship
not private, one per place (a node or a smaller outline inside the outline of another is a part of it), kinds by the
`religion` tag only: Buddhist · Muslim · Christian · the rest and places without the tag. 25,611 places; the open map is not
complete everywhere, so a 0 reads as counted on that map. Matching the register by name and province (4,914 unique pairs)
is a candidate list for the register's owners, never a point of this page.

**The exports of 29 November, 04:20 (0.9.1).** All 18 registers exported again after ChatGPT's readiness work and built
with the readiness statuses of 0.9.0 (§22, item 5): cinemas and theatres 237 of 358 placed — 64 their own point (A: a point
with its source, `published_point_cited` · `osm_element_matched` · `address_point_matched`) and 173 at the centre's point by
its venue id (B: `host_venue_linked`, a branch the brand's official page puts in a centre; owner 2026-11-29 01:29: allowed, and to be put right in the sheet), 121 not yet (115 the register still checks, 6
at a centre the pinned Shopping Center file has no point for); still under 90 %, so starred (D-4): counts and the records
without a point, never a level or a highlight. A centre's point is not the cinema's door. Nail salons 50 of 132 (0.9.0's
export placed 51). The 16 others give the same counts inside every outline of 0.9.0.

**The exports of 29 November, 11:07 (0.10.0).** All 18 registers exported again after ChatGPT's next readiness rounds and
built with the same rules: cinemas and theatres 293 of 358 placed (91 their own point, 202 at the centre's point by its
venue id), play and family entertainment 269 of 438 (39 · 230; 4 in 0.9.1), museums, arts and learning 53 of 88 (47 · 6; 6 in
0.9.1), nail salons 51 of 132 (8 · 43). Each is still under 90 %, so starred (D-4). The 14 others place the same records as
the export of 04:20; their counts inside an outline change only where r11 changed or added it. The Shopping Center file
the host ids are read against is 1c15945's (`scripts/build-around.py` `SC_PINNED`: `venues.json` `ea22d6d7…`,
`locale/meta.json` `36a1c012…`).

**The exports of 29 November, 12:51 (0.10.1).** The 18 exported again while ChatGPT's readiness work went on: massage,
spa and onsen 126 of 508 placed (75 own, 51 at a centre's point; 49 at 11:07), pets 153 of 359 (61 · 92; 107), nail salons
65 of 131 (4 · 61; 51 of 132 at 11:07); the 15 others place the same records as at 11:07.

**The exports of 29 November, 21:07–21:08 (0.10.2).** The 18 exported again with the registry: salon and barber 298 of 667
placed (168 own, 130 at a centre's point; 249 at 12:51), massage, spa and onsen 125 of 508 (74 · 51; 126 at 12:51); the 16
others place the same records as at 12:51. Each is still under 90 %, so starred (D-4). 0.10.3 reads the same exports.

**Where the page names them** (0.8.2). Every provenance line that reads parks or places of worship names OpenStreetMap,
the Geofabrik extract's day (24 พ.ย. 2569) and its licence (© ผู้ร่วมให้ข้อมูล OpenStreetMap, ODbL), and counts the CityMETER
datasets apart (36 and these 2); a lens on either names it the same way and gives the extract's day as the data's date.
`scripts/build-data.py --osm-file` checks the file's SHA-256 against the one both were counted from and writes `meta.osm`,
each one's `source.osm` and `dates.asOf`. Until 0.8.2 the lines counted them among “38 ชุดข้อมูล CityMETER” with the
build's day (found by the registry's `30_DEMO_DATAVIZ_METHODS`, DV-25, 2026-11-29).

**Readiness.** The records each register still has to place, with why (no point · a host id without a point · a status the
register does not accept · a pin outside Thailand · a pin in another province), are a private worklist built by
`build-registry-points.py --worklist` for the registers' owners (the owner's 21:21 request: improve every record across all datasets until complete and ready for use). When a register adds points, rebuild with its new export; never write a point here.

**Reading them.** The topic rows (§16) read them where they belong: daily needs (banks, salons; pets, car services and IT
services as other services), green (park ground, then gyms), shopping (fashion and beauty beside centres and luxury),
massage, cinemas, play places, the chain shops round the neighbourhood (gold, optical, sport, hobby, furniture, beauty
clinics, nails, cameras), businesses round it (banks with factories and estates), places of worship with history.

## 21. «ใคร ใช้จ่ายกับอะไร และเมื่อไร»: the three groups side by side (0.8.0, 2026-11-28)

Owner 2026-11-28 19:36: explain each district’s appeal for living, visiting and trading; show 7×24 day-by-hour counts and shopping patterns for residents, visitors and commuters; defer commuters if necessary. `js/groups.js`, after the round maps and before the highlights and the topic rows (`renderNeighborhood`). For
each group, in the owner's order (D-V9): คนอยู่ · ผู้มาเยือน · คนมาทำงานและเรียน.

- **How many** — the people file's own figure within 1 km of the edge (§15): residents (modelled), overnight visitors a year
  (modelled), people who come to work and study (at least). Three groups, never added, never customers or footfall.
- **Where they can spend nearby** — the places of the datasets that serve the group, inside and within the 800 m walkable
  edge, each in its own unit; a starred dataset says its points are short. Residents: groceries, restaurants, pharmacies,
  parks, banks, salons, gyms, pets, car and other services, hospitals, housing estates. Visitors: lodging, attractions,
  centres, restaurants, fashion, beauty, luxury, massage, arts, cinemas, play places, parks. Workers and students:
  restaurants, groceries, banks, pharmacies, IT services, optical, beauty clinics, gyms, beauty, fashion. Which group a dataset serves is this page's
  reading (an Inference).
- **When** — the group's own 7 × 24 week in the busy-block tones of §19: a base week for the group (weekday, weekend),
  shifted by the places round it (parks in the early morning, school runs, late convenience stores; attractions in the
  day, centres late morning to evening, massage afternoon to late; offices, factories, schools and rail at their hours),
  levels 1–5 against the group's own busiest hour. A Hypothesis: no hour is measured; never people, footfall, customers or
  sales (MBB §3.7). The rules are folded under each week with their words.

The block ends with its own provenance line (the people files · the datasets · their dates · the outline and 800 m).

<a id="profile"></a>
## 22. Who stands out, the price level and the neighbourhoods alike (0.9.0, 2026-11-29)

Owner 2026-11-29 00:41 (items 1–3 of his message; item 4 is §17's ferries, item 5 the registers' new exports):
compare districts by headcount, frequency, spending and price levels inferred from schools, hotels and housing; profile residents, visitors and workers/students by time, purchases and purpose; simplify the icon-heavy district fingerprint for newcomers. One file, `data/profile.json` (schema `citymeter-commercialdistrict-profile/1`), written only by
`scripts/build-profile.py` from the shipped data (`data/neighborhoods.json`, `data/boundaries.geojson`, `data/people/`,
`data/around.json`, `data/condo/`), the pinned demo files and the private points of the counted-only registers (outside the
repository, as §20); `js/personas.js` reads it, loaded once (`partial('profile')`: without it the three parts stay away and
the rest of the panel is whole).

**Near** = inside the outline and within 800 m of its edge (the walkable edge of §12), straight line in 0.9.0; since 0.9.1
on the neighbourhood's bank straight and across a river through the crossings without ferries (`--crossing`, D-19), as
every other figure of the page. People figures are the people file's at 1 km (§15).

**The price level (Inference).** Seven readings, each from records that carry a price or a kind that sets one, each in its
own unit, each read as its mid-rank percentile (`100 × (below + ½ equal) / n`) among every neighbourhood that has it:

| reading | what | at least |
|---|---|---|
| ที่พัก | median recorded nightly price of the lodging dataset (baht; the source's recorded price, period unknown — never today's price) | 3 places with a price |
| ห้องชุด | median appraisal per m² of the condominium research register (`data/condo/`; an appraisal, not a sale price) | 3 records |
| ร้านอาหาร | share of restaurants with a price bucket of 300 baht or more | 10 with a bucket |
| สำนักงาน | median asking rent per m² a month of the office dataset | 2 with a rent |
| โรงเรียน | share of private and international schools among the formal ones | 3 schools |
| ซูเปอร์มาร์เก็ต | share of upmarket banners (Tops, Villa Market, Gourmet Market, Foodland, MaxValu, Don Don Donki, UFM Fuji Super, Rimping) | 3 stores |
| แบรนด์หรู | points of sale of the luxury brands dataset | 1 |

The level is the mean of the percentiles of the readings a neighbourhood has, given only with at least 2 (427 of 718 in
0.9.0; 465 of 811 in 0.9.1), in five words: ประหยัด (under 20) · ค่อนข้างประหยัด · กลาง · ค่อนข้างสูง · สูง (80 and over). Never a price, an income, a
spend or a land value. Housing estates carry no price in their data (plots and house types only) and tuition is known for
a few international schools only: the fold says so. A trading site (`peer: false`) has its readings and level but is
nobody's peer in a percentile.

**Who stands out (Inference; the hours a Hypothesis).** Per group — คนอยู่ · ผู้มาเยือน · คนมาทำงานและเรียน, the owner's order
(D-V9), never added — profiles with a rule on what is near and on the people figures within 1 km
(`scripts/build-profile.py#personas`; words, weeks and what each does in `js/personas.js#PERSONAS`):

- residents: คนทำงานในเมืองที่อยู่คอนโดราคาสูง / คนทำงานที่อยู่คอนโด (3+ condominium records; median appraisal 60,000 baht/m² or
  more splits them) · ครอบครัวในหมู่บ้านจัดสรร (2+ permits, 100+ plots) · ครอบครัวที่มีลูกวัยเรียน / ที่ส่งลูกเรียนเอกชนหรือนานาชาติ (2+
  formal schools, 1,500+ pupils; half or more private or international splits them) · นักศึกษาที่เช่าหอ (a university and 3+
  apartments, or 3,000+ students within 1 km) · คนในชุมชนเดิม (a market and a place of worship, under 20 condominium records);
- visitors: นักเดินทางธุรกิจและผู้มาประชุม (3+ places to stay with meeting rooms, or 3+ offices and a median price of 1,000
  baht) · นักท่องเที่ยวกำลังซื้อสูง (100+ rooms at 2,500 baht or more, or 3+ luxury points of sale) · งบประหยัด (30+ rooms under
  800 baht or in guesthouses and homestays) · พักผ่อนแบบรีสอร์ท (30+ resort rooms) · สายวัดและวัฒนธรรม (2+ attractions and 2+
  places of worship or a museum) · คนมาช้อปและเดินตลาด (a mall, 2+ markets, or a market or walking-street form) · ผู้ป่วยและญาติ
  (100+ beds);
- people who come to work and study: พนักงานออฟฟิศ / ในอาคารค่าเช่าสูง (2+ offices or 500+ office workers; a median rent of 700
  baht/m² splits them) · ข้าราชการ (3+ offices of government or 300+ recorded staff) · พนักงานโรงงาน (300+ registered workers or
  an industrial estate) · นักศึกษา (a university or 1,000+ students) · นักเรียนและผู้ปกครอง (1,000+ pupils) · บุคลากรการแพทย์ (200+
  beds) · พนักงานร้านค้า ห้าง และตลาด (a mall or 50+ restaurants and groceries).

A profile's clarity is its strength's mid-rank among the neighbourhoods where its rule holds; profiles measured in one unit
share one pool (condominiums, families, offices), so a split by price never lowers a rank. The order in a group is the
clarity, except the people who come to work and study: within 5 points of the clearest, offices, government, health,
factories and universities come before shops and schools, which stand in nearly every town and so rank high almost
everywhere (the review of 29 November: สีลม, อโศก and สำเพ็ง were led by school pupils). The first of each group always shows,
the next two when at least ชัด (50); words ชัดมาก (80) · ชัด (50) · มีให้เห็น — never “เด่น”, the highlights' word. Each profile says
why (its own counts, each in its unit, a star for a dataset with points for under 90 %), when (its written week: weekday and
weekend strips in the busy-block tones of §19, the busiest hours in words; no hour is measured), what it comes to do, and
what it can use nearby (its datasets or their kinds inside and within 800 m, one at a time, never added). Never people
counts, customers, footfall or sales.

**Alike (Inference).** Three likenesses, each 0–1: mix — the centred cosine of log density of §8, over the datasets in scope
for both (at least 8, and at least 3 present in both), above 0; scale — the three people figures within 1 km on a log10
scale, 1 − the mean gap (a tenfold gap = 0), required; price — 1 − the gap of the price levels ÷ 40, dropped when either has
no level. Alike = the geometric mean of the likenesses there are, so one far facet pulls it down and a facet at 0 leaves the
pair out; the five most alike nationwide. Trading sites (`peer: false`) take no list and are nobody's alike (444 lists in
0.9.0; 493 in 0.9.1). ศูนย์ฯ สิริกิติ์–พระราม 4 in 0.9.0: ราชดำริ–หลังสวน 79 % · ลุมพินี 73 % · สาทร–ช่องนนทรี 70 %, where 0.8.1's mix alone gave market towns of
another scale. «เทียบกับย่านเหล่านี้» opens the comparison with this one and the first three.

**The head in words (item 3).** The fingerprint of pictogram cells (§14) is no longer drawn: the head reads the price level
(its five-step meter, its word and N/100, what it rests on folded) and the first profile of each group as buttons to
«ใครคือคนหลักของย่าน». The matrices of §14 give way to lists in words: «ย่านที่เด่นหลายด้าน» names what puts each in the top
tenth, a province lists its neighbourhoods, a comparison keeps its dot chart and its folded table. The levels of §14 stay
the value of every dot and the axes.

**The registers' exports of 29 November (item 5).** The 18 research registers of §20 came back with new exports; two placed
more records — cinemas 0 → 4 (now in scope in 131 outlines), nail salons 49 → 51 — the other 16 place the same records and
give the same figures: inside every outline, and within 400/800 m in all 8,857 figures without a point across a river (the
39 others differ only by the river rule of 0.8.2). `data/neighborhoods.json` is the recount (`meta.recount`: the outlines
of 0.8.2 reproduce every unchanged count); `data/around.json` takes the new cinema and nail figures (`meta.patch`), every
other figure is 0.8.2's build — its OpenStreetMap inputs (parks, places of worship, the rivers cache) are outside this
build. No changed figure counts a point across a river. The offices and shopping centres of their own demos stay at the
commits 0.8.2 pins; their newer files wait for the rebuild that needs the OpenStreetMap file.

## 23. Monthly residents inside the neighbourhood (modelled, 0.13.0, 2026-12-17)

In «ใครอยู่ตรงนี้», choose one of five monthly estimates for January 2013 to November 2026: the registered total,
ages 0–14, 15–59, 60 and over, or women aged 15–59. Women aged 15–59 are also part of the 15–59 series.
The chart always covers the inside of the displayed outline. Changing the tiles' distance leaves that boundary fixed.

The builder uses the floor-area method of §15. For each subdistrict, divide the floor area of CityMETER Building V4
buildings inside the outline by the subdistrict's total building floor area, multiply that share by the subdistrict's
registered count for the month, and sum the contributions to the neighbourhood. Today's buildings and floor-area
shares apply to every month, including months before some of those buildings existed. The series measures changes
in the contributing subdistrict registers under this fixed allocation. It estimates neither historical occupancy
nor the actual number of people living there. The outline is the one this demo displays.

A month is missing if any contributing subdistrict has no register for it. The line and table distinguish missing
months from zero. When there is no Building V4 coverage inside the outline the page gives the same missing-building
message as the residents tile. The registered total has separate definitions through September 2015 and from October
2015. The full history marks the break and keeps its lines apart. The 1-, 5- and 10-year windows fit within one
definition. The shared trend rules compare the average of the latest 12 months with the preceding 12, using matched
months and requiring at least 22 of the 24 values in the same definition. The plotted values retain the model's
integer estimates. Hover/tap values and the table use the same rounding as the residents tile. When the two averages
in the summary round to the same figure, the summary uses the nearest ten. If those figures still match, the summary
shows the percentage change where it can be calculated. Two measured zeros are stated once.

`scripts/residents/build-residents-trend.py` builds the `residents` member of each `data/hood/<id>.json` pack.
`data/residents/meta.json` records the five series, the register and building inputs, the build date and the boundary.
`js/residents-trend.js` adapts a selected series to the shared 0.7.4 renderer and gives the chart its own source line.

<a id="23-one-file-per-neighbourhood-0110-2026-12-16"></a>

## 23a. One file per neighbourhood (0.11.0, 2026-12-16)

The portal that publishes the whole family counts files per site, and this demo had four per neighbourhood. Since
0.11.0 they live together in `data/hood/<id>.json` (schema `citymeter-commercialdistrict-hood/1`) with the members
`people`, `records`, `logos` and `rings`; each member is the former file's JSON unchanged (checked member by member
against the files of 0.10.13: 3,628 of 3,628 equal). Where this document names `data/people/<id>.json`,
`data/records/<id>.json`, `data/logos/<id>.json` or `data/rings/<id>.json`, read the member of that name in the
neighbourhood's pack. `data/people/meta.json` stays where it is.

- The build scripts still write the loose files and read either form; `python3 -I scripts/pack-hoods.py` folds the
  loose files into the packs and removes them. A kind written in a build replaces that kind in every pack, and a pack
  whose neighbourhood left `data/neighborhoods.json` is removed. `--check` stops when a loose file is left, a pack lacks
  a member, or the packs and the neighbourhoods differ.
- The page fetches a neighbourhood's pack once when it opens and each part takes its member, so opening a
  neighbourhood reads one file instead of four (about 45 KB on average; the largest 164 KB).

## 24. How the area has changed (0.12.0, 2026-12-16, time-series plan TS-68)

At the owner's request the neighbourhood and the overview end with «พื้นที่นี้เปลี่ยนไปอย่างไร» (`js/context-trends.js`, the same file in Shopping Center): the context CityMETER Administrative Area publishes on the same Pages site, one chart at a time behind a switch. No file is read from production.

| View | Administrative Area file | Level read | Years |
|---|---|---|---|
| Population | `population-pack/<PROVINCE>.json` → `population` | the neighbourhood's district (or the province, or the country) by month, against the area above it | January 2013 to the latest month |
| Births and deaths | `births-deaths.json` | the province by year, read part by part | 2011–2025 |
| Moves in and out | `moves.json` | the province by year (not offered for the country) | 2021–2025 |
| People employed | `employment.json` | the province by year, the mean of four quarters (a survey estimate) | 2020–2024 |
| Electricity, homes · businesses | `electricity-residential.json` · `electricity-business.json` | the province by year | 2018–2023 |

- The district of a neighbourhood: `data/hood-districts.json`, built by `scripts/build-hood-districts.py` from Shopping Center's district polygons (Royal Thai Survey Department 2019 via OCHA ROAP / HDX and geoBoundaries, CC BY 3.0 IGO, each with the CityMETER production district code; the file pins the commit and the SHA-256 it read). The neighbourhood's reference point is placed in a district of its own province; a point on the shore within 3 km of its province's districts takes the nearest; a point on a provincial border keeps its province and takes the nearest district of it (the file names it under `border`); a point farther out — small islands the 2019 polygons leave out, such as Ko Phi Phi, Ko Samet and Ko Lan — is not placed (`unplaced`), and the panel reads the province.
- Context for the place, never a figure about the neighbourhood: the files count people in the register, births, deaths, moves notified to house registers, people employed and electricity sold — not visitors, footfall, customers or sales.
- The yearly views read the province and say so above the chart (“ข้อมูลระดับจังหวัด · …”); each view keeps one source line (source, the date it was read, unit, outline). A site without Administrative Area (its files answer 404) shows no section.

## 25. Places inside the neighbourhood over time (0.14.0, 2026-12-17, time-series plan TS-101)

At the owner's request, place-level series are added up from each place before any area total: the series a place
carries is put in its research sheet first, then this page reads it and sums the places whose point stands inside the
displayed outline (a point on the line counts). `scripts/build-place-history.py` (the same bytes in Shopping Center)
writes `data/places/<id>.json` for every neighbourhood and `data/places/meta.json`; `scripts/pack-hoods.py` folds the
loose files into `data/hood/<id>.json` (member `places`). Inputs stay outside the repository in `.cache/place-history`;
the meta records each one's rows, bytes, SHA-256, where it came from and the day it was read.

| Series | Places | Unit | Period | Input |
| --- | --- | --- | --- | --- |
| Students in OBEC schools | schools of type 111 | students | academic years 2007–2026 | students per school and year from CityMETER production's school dataset (School place-history research sheet, tab `01_PLACE_HISTORY_STUDENTS`), points from the School demo |
| Students in every affiliation | every school | students | academic years 2022–2026 | the same rows; the source has every affiliation from 2022 only, so this line never joins the OBEC one |
| Airport Rail Link station entries and exits | Airport Rail Link stations | entries and exits | months 2022-01 – 2026-03 | Department of Rail Transport passengers by station (Transit research sheet, tab `43_PLACE_HISTORY_RIDERSHIP`, read through a narrow copy whose row counts and figures were checked against the tab), points from the Transit demo by `canonicalStopId` |
| Centers by year opened | shopping centers, community malls and outlets operating in the register | centers | the year each opened | the Shopping Center demo's register (`yearOpened` from its research sheet) |
| Latest staff round | health facilities | full-time doctors, registered nurses | each facility's latest round | GIS Health personnel pages (Hospital research sheet, tab `27_HEALTH_STAFF_FACILITY_LATEST`, the same file Administrative Area reads), points from the Hospital demo |
| Outpatient visits per fiscal year | health facilities CityMETER production carries, with a figure in every fiscal year | visits | fiscal years 2022–2025 (Thai 2565–2568, October–September) | the Hospital demo's `data/trend/opd-visits-facilities.json` (CityMETER production, from the Ministry of Public Health GIS Health system), matched by the facility's main code |
| Inpatient cases per fiscal year | the same | cases | the same | the Hospital demo's `data/trend/ipd-cases-facilities.json` |
| Land allocation records by year of request | Department of Lands land allocation records, at the point CityMETER production draws for each | records | the year of the request date, 1967–2025 | records and request dates (Housing Estate research sheet, tab `32_PLACE_HISTORY_DOL_PERMITS`, measure `land_office_date`), placed by the record id of the Housing Estate demo's `data/records.json` and `data/record-points.json` |
| University students (first semester) | reporting units (a university or campus) tied to exactly one campus point, with a figure in every year | students | academic years 2020–2025 (Thai 2563–2568), first semester | Ministry of Higher Education student files (University research sheet, tab `50_PLACE_HISTORY_STUDENTS`), matched to the University demo's units by a matching table made row by row with evidence (extract sheet, `XW_UNIVERSITY`), placed at the unit's campus in `data/universities.json` |
| Rooms in the hotel register (Uthai Thani) | registered hotels with a figure in every year | rooms | 2023–2025 | Uthai Thani's hotel register (Hotel research sheet, tab `52_PLACE_HISTORY_REGISTRY`), matched to the Hotel demo's hotels by a matching table made row by row with evidence (`XW_HOTEL`), placed at the hotel's point in `data/hotels.json` |

Rules:

1. A value is the sum over the places with a figure in that period; the page says how many places it adds up and how
   many stand inside. A place without a figure is left out of that value, never read as 0; a period without any is
   `no_data`.
2. Points are matched by id only (school uuid, the facility's main code, the station's canonical stop id, the venue
   id), never by name. Each point's place is decided twice — the spatial index with `covered_by`, and an even-odd test
   over every ring of the outline's bounding boxes — and the build stops when the two disagree away from an edge.
3. Nothing is summed across neighbourhoods: two outlines that overlap each count the places inside them.
4. The school source has no school in Bangkok. An outline wholly in Bangkok shows no student series and says the source
   has no school there; one partly in Bangkok shows the schools outside it and says so.
5. Centers by year opened are the centers operating today by the year they opened, not how many stood in a year (those
   that closed are not known); a center without a year is counted apart.
6. The staff round's dates differ by facility, so the line names the span of months; part-time doctors are left out
   (they can be counted at several facilities).
7. Only the Airport Rail Link has station figures in the source; a month in which a station has data on part of its days
   is named under the chart.

8. (0.15.0) Patients: a facility counts in a line only when it has a figure in all four fiscal years, as the Hospital
   demo adds up an area (the facilities that report changed sharply in fiscal 2024); the page says how many that is of
   the facilities with a figure in at least one year. These are the facilities production carries, not all the care in
   the area, counted where the facility stands.
9. (0.15.0) Land allocation records: the year is that of the date beside the request number in the land office part of
   the Department of Lands page (`land_office_date`); the research tab's other date, `land_date`, has no documented
   meaning and is not used. The source has no request date for the records in Bangkok (3,812), so a scope wholly in
   Bangkok shows no such series. A record whose production point holds more than 10 records (3,167 nationwide) is left
   out, as such a point may stand for an area rather than an estate; records without a year are counted apart. The bars
   are records by the year of their request, never estates, homes built or sales.
10. (0.15.0) Condominium registrations, which the owner chose on 17 Dec 2026 to count in this section only, wait: the
   Department of Lands condominium records carry neither a point nor an id shared with the condominium points the family
   draws, so placing them waits for a file with each record's point that the production team is preparing.

11. (0.16.0) University students: the first semester is the only one every academic year has (2024 and 2025 have both),
   so the line reads it alone; a unit counts at its campus point only when the University demo ties it to exactly one
   campus (133 of the 296 matched units), and only units with a figure in every year are added, so the line follows one
   set of units; a year in which two source rows give one unit different figures is left without a figure. The two
   matching tables were made name by name with evidence on every row, at the owner's request, as an exception for these
   tables only; every other series is matched by id. Students are counted where the campus stands, not where they live.
12. (0.16.0) Rooms in the hotel register: the usable source covers Uthai Thani only (18 hotels placed); no neighbourhood
   outline or centre in this release reaches them, so no scope shows the series yet.

Temple dates were collected place by place on 17 Dec 2026 but are not on this page: the temple register has no point.
Factory starts and closures and condominium registrations wait for a file from the production team with each record's
point (0.16.0: the series the factory and company demos carry are counts by area, not points). The first version of this paragraph (0.14.0) said
the permits carried no id that places them; they carry the record id the Housing Estate demo's records use (19,753 of
19,846).

## 26. The area the neighbourhood sits in (0.17.0, 2026-12-25, plan VP-05)

- **What it shows:** the local government (อปท.) or Bangkok khwaeng that holds the neighbourhood's reference point, and its province, each a link into CityMETER · Administrative Area (`?at=<province>/<M|S>/<code>`, `?at=<province>`; `&lang=en` from the English page). Administrative Area's unit panel lists the neighbourhood back, so the two pages agree (1 > 2 > 3).
- **File:** `data/admin-units.json` (schema `citymeter-admin-units/1`): `hoods` neighbourhood id → unit id, `units` unit id → [address, name, English name, kind]; the run's commit and the SHA-256 of Administrative Area's index in `source`. Written only by Administrative Area's `scripts/build-members.py --write-demos`.
- **Rule:** the unit whose outline, as Administrative Area draws it, holds the reference point (`within`); a point no outline holds takes the nearest unit of the same province within 100 m; never by name. A neighbourhood may span several units: the section names the one that holds its reference point, the point «พื้นที่นี้เปลี่ยนไปอย่างไร» reads its district from too.
- **Coverage (25 Dec 2026):** 904 of the 907 neighbourhoods; the three on islands no outline holds (CMN-TH-28F9B7D8E9, CMN-TH-B87F69B09D, CMN-TH-CB7D3EFAC5) show no section.
- **Two outline sources:** the unit comes from Administrative Area's outlines, the district of the trends from Shopping Center's district polygons (`data/hood-districts.json`, §24). For 892 neighbourhoods both are known: the unit's district (Administrative Area's index) and the district polygon have the same name for 860; 32 differ, most of them reference points near a district border (คลองเตย and วัฒนา on Sukhumvit, for one) and a few spellings. So the section names the unit and the province, never a district beside the trends' one.
- **Limits:** the outlines are CityMETER's for navigation, not legal boundaries; the section counts nothing.

## 27. The province among the 77 provinces (0.18.0, 2026-12-25, plan VP-02)

- **Since Administrative Area 0.13.1 (the same day):** the file holds 51 figures in five groups (the average household income of the 2025 survey and shops and services per head joined); the page draws whatever groups the file lists. The text below describes 0.18.0.
- **What it shows:** for the province of the neighbourhood, 29 province figures set against the other provinces, in four groups: the size of the market (totals, 10), spending-power signals (per head, 5), who lives in the province (shares and rates, 6) and the direction against the year before (8). The first two groups open, the other two folded; the page keeps the folds the reader opened while the panel redraws.
- **File:** Administrative Area's `data/context/province-figures.json` (schema `citymeter-province-figures/2`), read by URL on the same site (`../administrativearea/data/context/province-figures.json`), the way the trend files of §24 are read. No data file is added to this repository. The method of each figure is `DATA_METHOD.md` §21 of Administrative Area.
- **One row per figure:** its name; a small line with the period, the source agency and, where the count needs it, its basis; the value with its unit (no line break between the number and the unit); the rank from the highest value with the number of provinces that have a value, and the number of provinces that share the rank; a level track (mid-rank percentile) in neutral ink, not a data colour.
- **The lead line:** only figures the file marks as able to lead and that stand in the first tenth of the provinces with a value, four at most. With none, no lead line: a low rank is never raised as a finding.
- **How to read and sources (folded):** the file's rule, the denominator of every per-head figure, the notes and the full source name of every figure. Thai source names stay Thai on the English page.
- **Evidence labels:** a source's value is an observed fact; a per-head figure is computed from two sources; reading it as a spending-power signal is an inference, not income, spending or sales. The figures are the whole province's, not the neighbourhood's.
- **Limits:** per-head figures divide by registered people, so a province where more people live than are registered reads higher than it is; new vehicles are counted by the province of registration, shown as a count with that basis on the row and never as a lead; household income and expenditure by province are not in the file yet (they wait for the time-series work's file).
- **Code:** `js/province-context.js` (the same bytes as in Shopping Center; `tests/province-context.test.js` compares the two when they sit side by side), `provinceHTML` in `js/app.js`, the `.pf-*` rules in `styles.css`.

## 28. Opportunities, obstacles and risks (0.19.0, revised in 0.20.0 and 0.21.0, 2026-12-25, plan VP-07)

At the owner's request of 25 Dec 2026 (09:27: point out opportunities, obstacles and risks; 11:40 and again 13:55: use proxies from every dataset we hold, to the full).

- **Frame:** the lenses li.opportunity and li.threat of the Location Intelligence Profile (LDS 0.9.7): categorical evidence cards, no scale, no score, no weight, no probability, never added up. An obstacle is a condition of today, a risk what may weigh later. The diamond and the triangle always stand beside their words.
- **One card, one fact:** the value with its unit and its evidence label (observed, derived, modelled, projection) on the face; dataset, source, date and boundary, the fixed rule, and what to check next under it. Sentences, rules and names in both languages are in the file (`rules`, `labels`); `js/lens-cards.js` only fills the slots.
- **Where it is read:** in the neighbourhood and within 1 km of its outline under the river rule (§17), inside the outline for its own places, roads and junctions within 200 m of the outline, stations being built within 1 km, new roads within 5 km, expropriation zones within 200 m; then the district and the province that hold the reference point.

| Group | Cards | Fixed rule |
|---|---|---|
| People around | `res-high` `gst-high` `com-high` `res-low` `ctr-high` | the top or the bottom fifth of the 395 reference neighbourhoods |
| What it stands out for | `top-count` `top-density` `top-share` `top-rare` | the page's «เด่นเรื่อง»: the first tenth of the comparable neighbourhoods, three at most |
| Prices | `price-high` `price-low` | the top or the bottom of the page's five price steps (80 or more, under 20), from two kinds of price or more |
| Access and roads | `rail-near` `rail-soon` `road-high` `junction-high` `road-up` `road-down` `road-soon` `drive-high` `drive-low` `one-way` | the share of the 3 km circle that can drive to the middle place of the neighbourhood in 3 km or less, in the top or bottom fifth of 903 neighbourhoods; the share lost to one-way streets and medians in the top fifth and 10 points or more (0.21.0); a count of 30,000 vehicles or more; the mean of 2024–2025 against 2018–2019 in the top or bottom fifth of 1,939 highway sections, with 10,000 vehicles a day or more in the latest year |
| Change in the neighbourhood | `hist-up` `hist-down` `inres-up` `inres-down` | beyond ±2% under the shared trend rule; the same number of places reporting at both ends; 100 or more modelled residents |
| The district's people | `dist-pop-up` `dist-pop-down` `dist-work-down` `ahead-up` `ahead-down` `ahead-work-up` `ahead-work-down` | measured: 12 months against the 12 before, beyond ±2%; projected to December 2030: the whole tested 80% range on one side of the last measured December, and the middle more than 2% away; none for a district whose register moved 3% or more in one of the three base years (0.21.4) |
| The district's firms | `biz-dense` `biz-thin` `biz-up` `biz-down` `biz-closed` | VAT establishments per 1,000 registered people in the top or bottom fifth of the 345 districts that hold a neighbourhood; registrations or dissolutions changed by more than 2% and more than counts of that size swing on their own (1.96 × √ of the two periods' sum) |
| Against the districts alike | `peers-few` `peers-many` | shops or branches under 0.8 of the 25th percentile, or over 1.25 of the 75th, of the 20 districts most alike, both as a number and per registered person (0.20.0), where their median is 10 or more; six registers that reach the whole country (banks, grocery stores, pharmacies, optical shops, shopping centers and markets, lodging) |
| Land | `zone` | a decree still in term whose drafted line crosses the neighbourhood or lies within 200 m |
| One place carries it | `one-centre` `draw-went` | three kinds of shop or more, each with 5 places or more in the neighbourhood, have 60% or more of them in the building of one centre (0.25.0); a department store, centre or hypermarket in the neighbourhood or within 1 km of its outline closed since 1 January 2025 or gave a day of closing (0.25.0) |
| Flooding | `flood-seen` | satellites saw water over 1% or more of the area in 5 or more of 14 years (GISTDA 2011–2024), or over 25% or more in the worst year; the area is the local government or khwaeng that holds the reference point, else its district, else its province |
| The province | `prov-lead` `prov-up` `prov-down` `inc-up` `inc-down` `tight` `visit-swing` | the first or the last tenth of the provinces with a value; average household income (a survey every second year): a rise since 2017 in the top fifth and above the round before by more than 2%, or below both rounds by more than 2%; household spending against income in the first tenth of the 77 provinces (0.21.0); visits per registered person in the top fifth of the 77 provinces, under half of 2019 in the lowest year of 2020–2022, and guests in and near the neighbourhood in the top fifth of the reference set (0.25.0) |

- **Changed in 0.20.0:** (1) “fewer” and “more than the districts alike” must hold both as a number and per registered person: counted alone, a district with more people than its likes looked thick in everything; `peers-few` goes from 100 to 80 neighbourhoods and `peers-many` from 278 to 187. (2) Flooding and household income join, read from Administrative Area's own files (`data/context/flood.json`, `data/trend/household-income.json`), so a neighbourhood's card and the page of the unit that holds it say the same thing. Two of the 904 neighbourhoods stand on a border in a district other than the one their unit is registered in: each card names its own area.
- **Added in 0.21.0:** `tight`, an obstacle from household spending (the National Statistical Office's survey of 2025, `data/trend/household-spending.json` of Administrative Area), at 177 neighbourhoods in the seven provinces whose households spend the largest share of their income (Chon Buri 88%; the whole country 79%). A high share means little is left, so it is never read as spending power and never a province's lead. It is the average of a whole province, not the savings or debts of a neighbourhood's customers. The province's leads (`prov-lead`) now also read household spending and the spending of all households in the province.
- **Access by road (0.21.0):** CityMETER Road Accessibility (dataset 0.1.0, OpenStreetMap roads of 25 December 2026), a model of driving distance in the directions the source states. A neighbourhood takes the middle of its places of about 380 m with a road, one too small for that the middle of its own squares of about 143 m, or the reading of the point in its middle; three neighbourhoods have no reading, and one with a share of 0 (Walking Street in South Pattaya: the source has no way for cars) gets no card. A perfect grid of streets gives about 64%: the circle on the map is wider than what cars reach. Never travel time. © OpenStreetMap contributors, ODbL 1.0.
- **Bangkok's survey places (0.21.0):** `junction-high` reads CityMETER Road 0.9.4: 822 places at their latest survey since 2023 (43 junctions before), with the month in the name; one day of twelve hours for the whole place. The department's ten-year table is not used for cards: its source reads as a picture of all places, not as proof for one.
- **Files:** `data/lens-cards.json` (schema `citymeter-lens-cards/1`, read by the page) is written only by `scripts/build-lens-cards.mjs`; `data/nearby-proxies.json` (schema `citymeter-nearby-proxies/1`) only by `scripts/build-nearby-proxies.mjs`, from the published files of CityMETER Road 0.9.4, Transit 0.5.9, Land Expropriation 0.4.6, Company 0.6.5 and Road Accessibility 0.1.5 at the commits and SHA-256 it names, with those demos' own code where they have a rule. Counts join their road lines by record id. Road's estimated traffic is never read. The districts alike and their ranges are Administrative Area's market packs (`data/market`, its DATA_METHOD §22), read with its own decoder; a district without enough alike has no such card, and restaurants are left out because the map's coverage differs between provinces.
- **Added in 0.25.0 (at the owner's request of 31 December 2026: show risks and obstacles better):** three cards of risk. `one-centre` (10 neighbourhoods): most shops of the neighbourhood stand in one building, so it changes when that centre refits, changes tenants or closes in part. Read from the points of each set inside the checked outline of a centre, 5 m to spare (77 centres of CityMETER · Shopping Center, © OpenStreetMap contributors); each set is counted apart, and a centre without a checked outline cannot give this card, so its absence says nothing. `draw-went` (21): the list “what opens, grows or closes” of CityMETER · Administrative Area (its DATA_METHOD §29, 18 places with a point) names the place, its day and its source; “closed” only where a page written after that day says so, and the list does not hold every closing. `visit-swing` (150): the province lives on visits, and they once fell by more than half; a measured past, no forecast. None of the three is a probability, and the cards are still never added up.
- **Evidence labels:** the value of a card is what its label says; filing it under a lens is CityMETER's inference; what to check next is a recommendation.
- **Limits:** passing vehicles are not customers; prices of places are not incomes; firms are customers and competitors at once; fewer shops than the districts alike can mean room, little demand or a register still being filled; an expropriation line is a draft, not a legal boundary; Bangkok surveys some places only (822 since 2023); the district's and the province's figures are not the neighbourhood's; flooding was seen somewhere in the named area, not in the neighbourhood itself, satellites see little water between buildings, and it is not an official risk rating. Missing data is never an obstacle or a risk, and a lens without a card does not mean there is none.
- **Left out on purpose:** outpatient visits (fiscal 2022 opens inside the Covid years and the coverage changes), and the shophouse listings (46 to rent, 34 for sale in the whole country).
- **Rebuild:** `node scripts/build-nearby-proxies.mjs --family <folder of the sibling checkouts>`, then `node scripts/build-lens-cards.mjs --admin ../administrativearea`, in the release that changes any file they read; `tests/lens-cards.test.js` runs both with `--check`.
- **Late sources (0.21.2):** no card ranks by a source that will be two rounds late before the next monthly round. `scripts/late-figures.mjs` reads the round of each source from `data/freshness.json of CityMETER · Administrative Area` and looks 35 days ahead of the day the file is built, because one card says several figures in one sentence and the page cannot take one of them out on the day itself. This time it is the electricity of 2023, four figures; their values stay in “This province among the 77 provinces”.

## 29. English names of the neighbourhoods (0.21.3, 2026-12-26)

- **What it shows:** on the English page a neighbourhood reads its English name everywhere (map, lists, breadcrumb, sentences, title), with the registry's Thai name under the heading of its panel. The search finds a neighbourhood by either name. The Thai page does not change and does not load the file.
- **File:** `data/neighbourhood-names-en.json` (schema `commercialdistrict-names-en/1`): `names` neighbourhood id → English name, one for each of the 976 rows of `data/neighborhoods.json` (907 before 0.23.0), no two alike, none longer than 60 characters.
- **How a name is made:** the published English of the station, road, market or place in the name where there is one, common words in English (ตลาด = Market, หาด = Beach), otherwise the Royal Thai General System of Transcription. Two neighbourhoods of the same name carry their province in brackets.
- **State:** draft. The names were written on 26 December 2026 in the research sheet of this demo and checked by script; nobody has checked them with people of the place, and the central registry itself stays in Thai. The panel says so under “Registry record and more figures”.
- **What stays Thai:** other names, the 192 areas waiting for an outline and the registry's notes.
- **Rebuild:** export the sheet's tab of English names and write the file again; `tests/names-en.test.js` stops a missing, repeated, long or Thai name.

## 30. What gathers in a neighbourhood, and the places the registry does not have (0.22.0, 2026-12-31)

`scripts/build-gatherings.py --admin <administrativearea>` lays the neighbourhoods of 26 kinds of business (optical shops joined on 31 December 2026; the neighbourhoods of sights, arts places, hospitals, condominiums and housing estates that Administrative Area draws since then are left out, because they are not shops a street is made of) that CityMETER · Administrative Area draws from the points of each demo (`data/market/zones/<dataset>.json`, its DATA_METHOD, section 28) over the outlines of this page, and writes `data/gatherings.json` (`citymeter-gatherings/1`).

- **A kind gathers in a neighbourhood** when a quarter of that kind's own neighbourhood lies inside the outline, or fills a quarter of it. The number beside a kind is its whole neighbourhood, the same number its own demo shows, and can reach beyond the outline. 625 of 976 neighbourhoods have at least one kind, 189 have three or more (556 and 120 of 907 before the 69 of section 31 joined). The others say that none gathers by the rule, which is no judgement of the place, and name the nearest gatherings within 1 km of the outline, one of a kind and three at most (187 do). In a province where neither rule finds a place (Chai Nat, Chaiyaphum, Pattani), the page lists the largest gathering of each kind there instead.
- **What they stand with** is what more than half of a kind's shops stand by: a centre, a market, a station, a street and so on, as Administrative Area reads it. The names are the places most of those shops share. Standing together is an observation from points. It is no cause, and the page says so.
- **Since when** is the first and the latest opening year of the centres still open inside the outline (section 25), with how many years are known.
- **Why here** gives one habit of the whole country: the share of a kind that stands that way against other businesses in the same districts. What brands and research say comes from the research sheet of 30 December 2026, each line with its page.
- **Where it is heading** is the registered people of the subdistrict, or the district where a subdistrict is too small to read, from December 2018 to the latest month and as projected to December 2030, and rail stations under construction within 1 km.
- **The order** is by the number of kinds, then by shops. It compares places within one set of 25 datasets, whose reach differs: single restaurants, for one, are registered in seven provinces only. It ranks no sales, no visitors and no land.
- **Places the registry does not have.** Neighbourhoods of different kinds that overlap, with less than a quarter in any outline of the registry, make one place. 144 places held three kinds or more in 0.22.0: 75 are one centre or one market, which the registry's rules take for no neighbourhood, and 69 spread over several buildings. The 69 joined the registry on 31 December 2026 (section 31). The 75 stay on the page as places outside the registry, each with a draft name, taken from what at least four in ten of its shops stand by, and a draft outline that follows the buildings.

## 31. The 69 neighbourhoods admitted where business gathers (0.23.0, 2026-12-31)

At the owner's request of 31 December 2026 the 69 places of section 30 that spread over several buildings are neighbourhoods of the registry and of this page: 976 in all (907 before), 381.36 km².

- **Codes.** 64 are new: `CMN-TH-` and the first ten hexadecimal digits of the SHA-256 of `gathering-2026-12-31:<zone>`. Five open a code the registry already held without an outline (Soi Ratchadaphisek 36–Chatuchak, Hua Takhe–Lat Krabang 17, Phatthanakan Road–Prawet, Soi Vibhavadi Rangsit 64–Lak Si, Soi Lat Phrao 130–Bang Kapi); those keep their names. Nine stand beside or round a smaller neighbourhood of the registry and say so.
- **Names.** Looked up on public pages on 31 December 2026: two pages use the name for the place at 40, one or a near form of it at 29. They are drafts. Nobody local has checked them.
- **Outlines.** `amendments/gathering-outlines-2026-12-31.geojson`: the ground of the neighbourhoods of its kinds (CityMETER · Administrative Area, DATA_METHOD section 28). Every shop is first tied to its building; the line then follows the building edges plus about 11 m. Ground a neighbourhood of the registry already had stays with it. 69 outlines, 9,803.7 rai, from 28 to 567 rai; three have more than one piece. Draft, from the base map, not walked. © OpenStreetMap contributors, ODbL 1.0.
- **What is counted.** Records inside, from the same files and commits as every other neighbourhood; the surroundings, people, residents over time, prices, weeks, roads, stations and evidence cards by the same builders. The earlier 907 were made again beside them and came out the same.
- **Not counted yet.** 18 registers of shops and services whose points this page holds as counts only (banks, optical shops, salons, nails, pets, car service, services, furniture, gold, clothes, beauty, sport, hobby, clinics, massage, playgrounds, cinemas, arts) were read on 28 and 29 November 2026 and have not been read again. For the 69 the page says “not counted yet”, which is neither zero nor “no data in this province”. The kinds that gather there come from the newer points of section 30. Every neighbourhood was counted again together in 0.25.0 (§34).
- **Rank.** Counts and shares are ranked among 976 neighbourhoods now, so some highlights of the earlier ones moved: 1,260 cards in 587 neighbourhoods (1,137 in 525 before). The frozen reference set of 0.4.0 (395) stays, so the five-step levels round a neighbourhood do not move.
- **On the page.** A dotted draft line on the map, “admitted 31 December 2026 · draft outline” beside the name, the filter “Admitted where business gathers”, and a section on how the place was found.
- **Rebuild.** `scripts/admit-outlines.py` (`--self-test` works out the comparisons of the earlier release again and agrees with them), then the `--add` modes of `build-around.py`, `build-people.py`, `build-logos.py`, `build-profile.py` and `pack-hoods.py`, `build-place-history.py --later`, and the builders of sections 17 to 30.

## 32. What is known about each name (0.23.0; counted again in 0.24.0, 2027-01-01)

`data/name-check.json` (schema `citymeter-name-check/1`) says for each of the 1022 neighbourhoods what searches of public pages between 27 November and 31 December 2026 found about its name. The names were made in the research work; nobody local has been asked about any of them.

- **State.** `confirmed` at 731: a page uses the name, or the market, road or place in it, at this spot. `changed` at 101: pages call the spot by another name, given in `found`. `unclear` at 190: nothing found settles it.
- **How far.** `whole` is 1 only where the whole name was found. The whole name on a page of an agency, a university or journal, or a news house stands at 114 of the 1022; the others rest on a part of the name, or on listings and travel pages, where a name can stand in an address only.
- **What the found name is.** `what` reads it from the name itself: an area, a market, a road, a soi, a junction, a station, the coast, a temple, a centre, or a place.
- **Use.** Say a name without the word “draft” only where `state` is `confirmed`, `whole` is 1 and `seen` is `agency`, `research` or `news`. Join on the code; a name is for searching. The name of no neighbourhood has been changed by this file.
- **Rebuild.** `scripts/build-name-check.py --registry <export>` reads an export of the registry's sheet, which stays outside this repository together with the addresses of the pages; `tests/name-check.test.js` holds the counts and the words.

## 33. Three levels of a commercial neighbourhood, and 46 more of them (0.24.0, 2027-01-01)

At the owner's request of 31 December 2026 a commercial neighbourhood is read in three levels, and 46 places along commercial streets joined the registry: 1,022 neighbourhoods in all (976 before), 389.15 km².

- **The three levels.** A *wide neighbourhood* is an outline of the registry. Its *parts* are the spots inside it where places of business crowd together. A *single place* is one centre or one market: a place, never a neighbourhood.
- **How a part is found.** One rule for the whole country, the family's own for the neighbourhoods of a kind of business (CityMETER · Administrative Area, DATA_METHOD section 28). It reads 124,007 located places of 26 kinds of business and service (122,007 in 0.24.0); restaurants are those of a chain only, because single restaurants are registered in seven provinces. Places at most 200 m apart grow together from the densest point outwards, no further than 800 m from it. Eight places of three kinds make an area. What stands in one shopping centre with fewer than eight places beside it is that centre and no area.
- **Parts of a wide neighbourhood.** An area with half or more of its places in one outline belongs to it, and the page tells the parts where an outline holds two or more: 171 parts of 64 neighbourhoods, nine at most (Patong; 176 of 66 in 0.24.0). An outline with one such area is one place and has no parts.
- **Outside the registry.** An area with no place in any outline is listed from twelve places up: 482. Another 781 of eight to eleven places are counted and not listed. 26 are left out because the name people use for them is that of one market or one centre. The 482 are observations: none is a neighbourhood of the registry.
- **The 46.** At least twenty places, more than 150 m from every outline of the registry, and a name that people use with a source that says so. They stand in 19 provinces, 21 of them in Bangkok, on 4,867.6 rai, from 32 to 253 rai each. 41 codes are new: `CMN-TH-` and the first ten hexadecimal digits of the SHA-256 of `commercial-area-2026-12-31:<area>:<province>`. Five open a code the registry already held without an outline (Liap Duan Ram Inthra, Phutthamonthon Sai 4, U Thong market community, Khao Talo, Nong Hoi market front). `amendments/commercial-areas-2026-12-31.geojson` holds the outlines, along the buildings and about 11 m out. They are drafts, from the base map, not walked. © OpenStreetMap contributors, ODbL 1.0.
- **Names.** Looked up one by one on pages of public bodies, the press, brands and OpenStreetMap on 31 December 2026 and 1 January 2027, and kept in `amendments/area-names-2027-01-01.json` with where they were read. Of the 653 areas on the page 214 carry a name that people use, 257 the street they stand on, and 182 a draft from what stands nearest (0.25.0: the areas were drawn again on the places of today, and a name follows its area). The page says which of the three it is. Nobody local has checked any of them.
- **Not counted yet.** The history of single places waits at the 115 newest neighbourhoods: “not counted yet”, neither zero nor “no data in this province”. The 18 registers of section 31 were counted there in 0.25.0 (§34).
- **Rank.** Counts and shares are ranked among 1,022: 1,338 highlights in 629 neighbourhoods in 0.24.0 (1,260 in 587 before), 1,613 in 659 since 0.25.0. The levels of who is here keep their reference, the neighbourhoods of the data build of 29 November 2026. The earlier 976 were made again beside the 46 and came out the same.
- **What it does not say.** Where places stand on one day, of these 26 kinds. It is no count of every shop, no footfall, no sales and no rent, and nothing here says why places gather.
- **File.** `data/areas.json` (schema `citymeter-areas/1`): `parts` neighbourhood id → areas, `outside` the areas of no outline, `fields` the order of a row, `counts` the totals above. An area's id is `A` and the eight-letter geohash of its densest place, so a link keeps its place when the shops change (`?z=A…`).
- **Rebuild.** `scripts/admit-outlines.py` (a second batch adds to the first), the `--add` modes of the builders as in section 31, then `scripts/build-areas.py`; `--check` compares. `tests/areas.test.js` holds the rules.

## 34. Every set counted again in every neighbourhood (0.25.0, 2027-01-01)

At the owner's request of 31 December 2026 the page was reviewed on the data of today. The 18 registers of section 20 had been read on 28 and 29 November 2026 and were “not counted yet” in the 115 newest neighbourhoods; the other sets came from files of November. This release counts all 39 sets again, in all 1,022 neighbourhoods, on the outlines the page draws (`data/boundaries.geojson`, 2,044 cells of the two sets whose file did not change checked against 0.24.0: 2,043 equal).

- **One reading per set.** A set is counted as its own demo counts it, from the file and the commit its `source` names: rows the demo lists, at the point the demo draws. Every figure was compared with the demo's own count.
- **Shops open now.** Fifteen kinds of shops and services (banks, hair, nails, pets, car service, furniture, gold, clothes, beauty, sport, hobby, beauty clinics, massage and spa, play places, cinemas) and the places to learn have demos of their own since December. They carry names, pins and a way to open the record there. Four sets stay counted without a pin: parks and places of worship (OpenStreetMap), optical shops (the points stay with their demo) and the register of services.
- **Chain restaurants.** A set of its own: 28,433 branches of restaurant chains, 24,590 with a point, in all 77 provinces. The map of restaurants does not reach most provinces, so the chains say where people eat there. A branch the map of restaurants also knew stands with the chains only.
- **Where the map of restaurants reaches.** It is one sheet round Bangkok (longitude 100.333–100.932, latitude 13.482–13.959), not seven whole provinces. Thirty-nine neighbourhoods of Pathum Thani (19), Samut Sakhon (9), Nakhon Pathom (7) and Chachoengsao (4) lie across or beyond its edge. Until 0.24.1 they read 0 restaurants, which the map could not know. They have no figure now: the page says the map does not reach them, and nothing ranks them. `datasets[].sheet` holds the edge; a neighbourhood has a figure when the box round its outline lies on the sheet.
- **Points.** Records with a point for under 90% of a set are starred as before (D-4): a count is “at least”. Clothes, banks, optical shops and sport reached 90% in this round; chains, furniture and universities are below it.
- **What has closed, and where the big stores stand.** 17 grocery stores, 9 centres and one hotel left the counts, each because a page reports its closing or its owner gave the day and it went by (the lists with their sources: `scripts/checked-stores.json` of Grocery, `scripts/checked-venues.json` of Shopping Center, `scripts/point-review.json` of Hotel). 70 big stores and 8 centres whose point stood beside the building, 109 to 1,495 m away, stand in it now, so they count in the neighbourhood that holds it. Tenants of a closed store are not taken for closed.
- **One shop in two sets.** A brand that sells in two kinds stands in both sets (a shop for furniture and gifts). Two sets that share more than 10% of the smaller one's shops are no longer read as “come together”: Furniture, home and DIY and Gifts, books and hobbies (58%), Luxury Brands and Beauty stores (28%), Apparel shops and Sport shops (24%), Hair salons and barbers and Nail salons (10%). On the map of visited places such a shop counts once.
- **The map of visited places.** It now holds stays, sights, centres and markets, places to eat (chains too), shops, massage, cinemas, places to play and museums: 18 sets (eight before).
- **What moved.** 1,767 highlights in 676 neighbourhoods in the file (1,514 in 653 before), 1,613 cards in 659 on the page (1,338 in 629); 136 pairs at ρ 0.35 or more. 74% of the luxury points of the country lie inside the neighbourhoods, on 0.076% of its area.
- **What stayed.** The outlines, the names, the residents (registered people of October 2026, modelled), the display points of condominiums, and the history of single places, which is still “not counted yet” in the 115 newest neighbourhoods.
- **What it does not say.** Counts are of records a source lists, never of everything open today. Nothing here is footfall, sales, rent or a reason.
- **Rebuild.** `scripts/build-data.py --current … --current-outlines …` counts on the released outlines and carries every other field; then `build-around.py`, `build-people.py --previous`, `build-logos.py`, `build-profile.py`, `pack-hoods.py`, `build-character.py`, `build-rail.py`, and with CityMETER · Administrative Area `build-gatherings.py`, `build-areas.py` and `build-lens-cards.mjs`.

## Names, links and people round a point (release 0.22.0)

- **A name typed.** The list under the search box is made in the browser from the data of this page (`js/find.js`) and from the names of provinces, districts and subdistricts of CityMETER · Administrative Area (`data/market/names.json`). A name written another way, on the other keyboard layout or with a word one or two keys off is still found; a guess stands apart under its own heading. A press opens the view the name means, and nothing in the data changes.
- **People round a point.** About how many people live within a distance of a point comes from CityMETER · Resident: the registered people of November 2026, shared over the buildings that should be homes, in squares of about 180 m. It is an estimate, rounded to two figures. It says nothing about who passes by, who buys, or tenants and workers registered elsewhere.
- **Kept places.** A place kept with «เก็บ» stays in the reader's own browser; which place it is, is never sent.

## Counting the use of the page (release 0.23.0)

When the page is left, one line of numbers goes to citymeter.pages.dev itself: which page, its language, a small or a wide screen, opened from another page of the site, by a link or by itself, first time, again or often, the seconds it was on screen, and how many times something was opened, found by typing, shared, kept, compared or followed (`js/shell/tally.js` holds the whole list). There is no name of a place in it, no words typed, no address, no code for a reader or a device, and no cookie; nothing ties one line to another. The lines are kept for up to three months, and totals after that. A line under the answer says so and turns it off for that browser; a browser that asks not to be tracked is not counted, and neither is a copy of the page on another site.

## Names of private persons (release 0.24.1)

Eight rows in the lists of places of seven neighbourhoods read as in the demo they come from, without a private person's name. No outline, count or ranking changes. The rule is `scripts/person_names.py`; `scripts/withheld-names.json` says which fields it reads, the rows a reader found (by id) and the labels that only look like a person's, and `scripts/withhold-names.py` applies it again after a build (`--check` fails when a name came back).
