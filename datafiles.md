# Geodata File Spec — Senior 2 Geography, Cluster 2: Natural Resources

## Context

These files are for a Senior 2 (Grade 10) Geography class in Manitoba, Canada. Students will import them into Google My Maps to build layered thematic maps. There are three KML files (polygon region layers) and five CSV files (point data). All files must be importable into Google My Maps without modification.

The pedagogical sequence matters:
- **Class 2**: Students import the two Canada KML files and use them to predict where resources should be found based on geology and climate.
- **Class 3**: Students import the four Canada CSV files on top of their KML layers to verify predictions.
- **Class 4**: Students create a new map, import the world KML and world CSV, and analyze global patterns.

---

## General Requirements

### KML Files
- Valid KML 2.2 format. Google My Maps must be able to import them directly.
- Each KML file contains named `<Placemark>` elements with `<Polygon>` geometry.
- Each placemark must have a `<name>` and a `<description>`. The description should be a short paragraph (2-3 sentences) explaining the region and its resource relevance, written at a Grade 10 reading level.
- Polygons should use `<coordinates>` in `longitude,latitude,0` format (KML standard).
- Style each polygon with a distinct semi-transparent fill color using `<Style>` elements. Use `<PolyStyle><color>` in KML's aabbggrr hex format (e.g., `7f0000ff` for semi-transparent red). Outlines should be thin and dark (`<LineStyle><color>ff333333</color><width>1</width>`).
- Polygons should be simplified — enough vertices to be recognizable but not so many that the file is huge. Aim for roughly 30-80 vertices per polygon. These don't need to be survey-accurate; they need to be visually correct at the zoom levels students will use (provincial/national scale).
- Coordinate precision: 2 decimal places is sufficient (e.g., `-97.14,49.89,0`).

### CSV Files
- Standard CSV with headers. UTF-8 encoding. No BOM.
- First row is headers. No blank rows.
- Required columns for all CSVs: `name`, `latitude`, `longitude`. Additional columns vary by file.
- Latitude and longitude in decimal degrees, WGS84 (standard GPS coordinates). Precision to 2 decimal places is fine.
- Google My Maps imports CSV by reading lat/lon columns and using a selected column as the marker title. All CSVs use `name` as the title column.
- No commas in field values, or if unavoidable, quote the field. Prefer avoiding commas entirely for simplicity.

---

## File 1: `canada_geological_regions.kml`

### Purpose
Base layer showing Canada's major geological provinces. Students use this to understand why mineral and fossil fuel deposits are located where they are.

### Regions (6 polygons)

Each region below needs a polygon covering the approximate area, a fill color, and a description.

| Region | Fill Color (KML aabbggrr) | Approximate Extent |
|--------|--------------------------|-------------------|
| Canadian Shield | `7f2244aa` (semi-transparent dark red-brown) | Covers most of Ontario north of the Great Lakes, all of Quebec north of the St. Lawrence lowlands, most of Labrador, northern Manitoba and Saskatchewan east of Lake Winnipeg, parts of NWT south of Great Bear/Great Slave Lakes, and Nunavut west of Hudson Bay. This is the largest region — a massive horseshoe around Hudson Bay. |
| Western Canada Sedimentary Basin | `7f22aa44` (semi-transparent dark green) | Southern and central Alberta, southwestern Saskatchewan, northeastern BC (Peace River area). The basin extends from roughly the Rocky Mountain foothills east to about the Saskatchewan-Manitoba border, and from the US border north to about 58°N in Alberta. |
| Cordillera | `7f886644` (semi-transparent brown-gold) | The mountain belt of BC and Yukon. Covers essentially all of BC west of the Rocky Mountain Trench, and all of Yukon. Eastern boundary roughly follows the Continental Divide / Rocky Mountain front ranges. |
| Appalachians | `7f4466aa` (semi-transparent blue-brown) | Atlantic provinces: New Brunswick, Nova Scotia, Prince Edward Island, and the island of Newfoundland. Also the very southeastern tip of Quebec (Gaspé Peninsula and Eastern Townships). |
| Hudson Bay Lowlands | `7f88aacc` (semi-transparent light blue) | The flat marshy area around the south and west shores of Hudson Bay and James Bay. Covers the lowland areas of northern Ontario (west of James Bay), northern Manitoba (northeast of Lake Winnipeg), and a small strip of northeastern Saskatchewan. Relatively small region. |
| Arctic Platform | `7fcccccc` (semi-transparent light grey) | The Arctic islands (Baffin, Ellesmere, Victoria, Banks, Devon, etc.) and the northern mainland of Nunavut and NWT north of the treeline that isn't part of the Shield. This is the sedimentary rock platform underlying the Arctic archipelago. |

### Descriptions (include in each Placemark)

- **Canadian Shield**: "The Canadian Shield is one of the oldest rock formations on Earth — mostly igneous and metamorphic rock between 1 and 4 billion years old. Volcanic and tectonic processes concentrated minerals here over deep time. This is where Canada's major deposits of gold, nickel, copper, zinc, iron ore, diamonds, and uranium are found."
- **Western Canada Sedimentary Basin**: "The Western Canada Sedimentary Basin is made of layers of ancient seabed deposited over hundreds of millions of years. Organic matter trapped in these layers was compressed and heated into oil and natural gas. This basin contains the Alberta oil sands, conventional oil and gas fields, and significant potash deposits in Saskatchewan."
- **Cordillera**: "The Cordillera is a belt of folded and faulted mountains formed by tectonic plate collisions. The complex geology creates diverse mineral deposits including copper, molybdenum, gold, silver, lead, and zinc. The mountains and heavy precipitation also make this region important for hydroelectric power and forestry."
- **Appalachians**: "The Appalachian region is built on ancient folded mountains, now heavily eroded. The geology hosts coal deposits (especially in Nova Scotia and New Brunswick), some base metals, and building stone. The surrounding continental shelf supports important Atlantic fisheries."
- **Hudson Bay Lowlands**: "The Hudson Bay Lowlands are a flat region of young sedimentary rock and thick peat deposits overlying the edge of the Canadian Shield. The area is mostly muskeg and wetland. It has limited mineral development but significant potential for peat and some lignite deposits. The rivers draining through this region are important for hydroelectric power."
- **Arctic Platform**: "The Arctic Platform consists of flat-lying sedimentary rocks underlying Canada's northern islands and coastal mainland. These rocks are believed to contain significant oil and natural gas reserves, though extraction is limited by extreme climate and remoteness. The region also hosts deposits of iron, lead, and zinc."

---

## File 2: `canada_ecozones.kml`

### Purpose
Second base layer showing climate and vegetation zones. Students use this to understand why renewable resources (forests, fisheries, agriculture) are distributed as they are.

### Regions (6 polygons)

| Region | Fill Color (KML aabbggrr) | Approximate Extent |
|--------|--------------------------|-------------------|
| Boreal Forest | `7f336633` (semi-transparent dark green) | The massive boreal belt stretching from Newfoundland and Labrador across Quebec, Ontario, Manitoba, Saskatchewan, to northern Alberta and into BC's interior plateau. Southern boundary roughly follows the 48th-50th parallel in the east, dipping south around the Great Lakes, then running northwest. Northern boundary is the treeline — roughly 55°N-60°N depending on longitude. This is the largest ecozone. |
| Temperate / Mixed Forest | `7f44aa66` (semi-transparent medium green) | The Great Lakes-St. Lawrence lowlands and the southern fringe of Ontario and Quebec. Also the Acadian forest of New Brunswick, Nova Scotia, and PEI. Roughly the area south of the boreal belt and north of the US border in central-eastern Canada. Includes the narrow Pacific maritime strip of coastal BC (from Vancouver to roughly Prince Rupert). |
| Prairies / Grasslands | `7f44ccee` (semi-transparent gold-yellow) | Southern Alberta, southern Saskatchewan, and southwestern Manitoba. The agricultural belt — roughly from the US border north to about 52°N-53°N, and from the Rocky Mountain foothills east to about central Manitoba. |
| Tundra / Arctic | `7feeeeee` (semi-transparent near-white) | Everything north of the treeline: northern Nunavut, northern NWT, Arctic islands, northern Quebec (Ungava), and the northern coast of Labrador and Manitoba/Ontario along Hudson Bay. |
| Montane / Cordilleran | `7f668844` (semi-transparent olive) | The mountainous interior of BC and Yukon — overlapping with the geological Cordillera but emphasizing the montane and subalpine ecosystems. Excludes the coastal rainforest strip. Interior plateaus and mountain valleys. |
| Atlantic / Pacific Maritime | `7f884422` (semi-transparent dark blue-teal) | Two separate polygons within one placemark (use `<MultiGeometry>`): (1) Atlantic coast — a narrow coastal strip along Nova Scotia, New Brunswick, and Newfoundland's south coast including the Grand Banks shelf area. (2) Pacific coast — a narrow strip along BC's coast including Vancouver Island and Haida Gwaii. These zones are defined by ocean influence on climate and the presence of fisheries. |

### Descriptions

- **Boreal Forest**: "Canada's boreal forest is the largest intact forest ecosystem on Earth, stretching across the country in a wide belt. The cold winters and short growing seasons support spruce, pine, fir, and larch. This zone is the foundation of Canada's forestry industry and contains vast freshwater systems that support inland fisheries and hydroelectric generation."
- **Temperate / Mixed Forest**: "The temperate and mixed forest zone has milder climates and richer soils than the boreal. It supports a wider variety of tree species including maple, oak, birch, and cedar. This zone overlaps with Canada's most densely populated areas and includes productive agricultural land in the St. Lawrence and Great Lakes lowlands."
- **Prairies / Grasslands**: "The prairie grasslands have deep, fertile soils developed under thousands of years of grass growth. The semi-arid to sub-humid climate and flat terrain make this Canada's agricultural heartland — the primary region for wheat, canola, barley, and cattle ranching. Beneath the surface, the soils overlie the sedimentary basin's potash and petroleum deposits."
- **Tundra / Arctic**: "The tundra is a treeless landscape with permafrost, extreme cold, and very short growing seasons. Vegetation is limited to mosses, lichens, and low shrubs. Wildlife includes caribou, muskox, and migratory birds. Human population is sparse. Resource development is limited by climate and remoteness, though mineral and fossil fuel potential exists."
- **Montane / Cordilleran**: "The mountain ecosystems of BC and Yukon vary dramatically with elevation — from valley-bottom grasslands and forests to alpine tundra. The heavy precipitation on western slopes supports dense forests important for BC's forestry industry. Mountain rivers provide major hydroelectric potential. The varied terrain creates diverse habitats for wildlife."
- **Atlantic / Pacific Maritime**: "Canada's maritime zones are shaped by the ocean. The Atlantic coast supports one of the world's historically richest fishing grounds — cod, lobster, crab, shrimp, and scallops (though cod stocks collapsed in the 1990s from overfishing). The Pacific coast supports salmon, halibut, and herring fisheries, plus the temperate rainforest. Both coasts depend on ocean currents, water temperature, and coastal geography."

---

## File 3: `world_tectonic_and_basins.kml`

### Purpose
Base layer for the world map. Shows major sedimentary basins and shield/craton regions at a global scale so students can verify that the geology-resource pattern they learned from Canada holds worldwide.

### Approach
This file should be more schematic than the Canada KMLs. Use simplified polygons — we're showing broad global patterns, not precise boundaries. Aim for 15-20 polygons total.

### Regions

**Major Sedimentary Basins (fill: `7f22aa44` semi-transparent green, all same color):**

| Basin | Approximate Extent |
|-------|-------------------|
| Western Canada Sedimentary Basin | Alberta/Saskatchewan (can be smaller/simpler than the Canada KML version) |
| US Gulf Coast Basin | Texas coast through Louisiana, Mississippi, Alabama coast. Offshore and onshore. |
| Permian Basin | West Texas and southeastern New Mexico |
| Venezuelan / Orinoco Basin | Northern Venezuela, Orinoco belt region |
| North Sea Basin | Between UK, Norway, Denmark, and Netherlands — offshore area |
| West Siberian Basin | Vast lowland area of central Russia east of the Urals, roughly 55°N-70°N |
| Persian Gulf Basin | Saudi Arabia, Iraq, Kuwait, UAE, Qatar, Iran's southwest coast. The entire Gulf region. |
| Niger Delta Basin | Southern Nigeria, offshore into Gulf of Guinea |
| North Africa (Saharan) Basins | Libya and Algeria — the Sirte, Murzuq, and Illizi basins. Can be simplified as one large polygon covering central-southern Libya and southeastern Algeria. |
| South China Sea / Malay Basin | Offshore Southeast Asia — between Vietnam, Malaysia, Brunei, Philippines |

**Major Shield / Craton Regions (fill: `7f4444aa` semi-transparent dark red-brown, all same color):**

| Shield | Approximate Extent |
|--------|-------------------|
| Canadian Shield | Simplified version — just the core horseshoe around Hudson Bay |
| Guiana Shield | Southern Venezuela, Guyana, Suriname, French Guiana, northern Brazil |
| Brazilian Shield | Central and eastern Brazil — Minas Gerais, Carajás region |
| West African Craton | Mauritania, Mali, Guinea, Sierra Leone, western Ivory Coast |
| Congo Craton | DRC, Republic of Congo, parts of Cameroon and Central African Republic |
| Kaapvaal Craton (Southern Africa) | South Africa, Botswana, Zimbabwe — the Witwatersrand and Bushveld region |
| Australian Shield (Pilbara + Yilgarn) | Western Australia — two cratons, can be shown as one large polygon covering western WA |
| Indian Shield (Dharwar Craton) | Southern and central India — Deccan plateau region |

### Descriptions
Each basin placemark description: one sentence identifying it as a sedimentary basin and naming the primary fossil fuel resource (e.g., "The Persian Gulf Basin is the world's largest petroleum-bearing sedimentary basin, containing roughly half of the world's proven oil reserves.").

Each shield placemark description: one sentence identifying it as ancient cratonic rock and naming the primary mineral resources (e.g., "The Kaapvaal Craton in southern Africa is one of the oldest pieces of continental crust on Earth. It hosts the world's largest deposits of gold, platinum, chromium, and manganese.").

---

## File 4: `minerals.csv` (Canada)

### Purpose
Point data for major Canadian mines and mineral deposits.

### Columns
`name,type,province,latitude,longitude,status`

- `name`: Name of the mine or deposit (e.g., "Voisey's Bay")
- `type`: Mineral type — use these categories consistently: `gold`, `nickel`, `copper-zinc`, `iron ore`, `diamonds`, `potash`, `uranium`, `copper`, `zinc`, `lead-zinc`
- `province`: Province or territory abbreviation (ON, QC, MB, SK, AB, BC, NL, NB, NS, NT, NU, YT)
- `latitude`: Decimal degrees
- `longitude`: Decimal degrees (negative for western hemisphere)
- `status`: `active` or `closed`

### Data Points (aim for ~40 rows)

Include at minimum these major operations. Add additional entries to reach ~40 rows, drawing from NRCan's major mines data. Coordinates should place the marker at or very near the actual mine site.

**Gold:**
- Red Lake (ON) — active
- Timmins area / Porcupine (ON) — active
- Kirkland Lake (ON) — active
- Detour Lake (ON) — active
- Val-d'Or (QC) — active
- Malartic (QC, Canadian Malartic mine) — active
- Meadowbank / Amaruq (NU) — active
- Brucejack (BC) — active

**Nickel:**
- Sudbury (ON) — active
- Thompson (MB) — active
- Voisey's Bay (NL) — active
- Raglan (QC, Nunavik) — active

**Copper-Zinc:**
- Flin Flon (MB) — closed
- Kidd Creek (ON, near Timmins) — active
- Myra Falls (BC, Vancouver Island) — closed
- Bathurst (NB) — closed

**Iron Ore:**
- Labrador City / Wabush (NL) — active
- Schefferville area (QC/NL border) — closed
- Mary River (NU, Baffin Island) — active

**Diamonds:**
- Diavik (NT) — closed (recently closed but include it)
- Ekati (NT) — active
- Gahcho Kué (NT) — active
- Victor (ON, James Bay lowlands) — closed

**Potash:**
- Rocanville (SK) — active
- Esterhazy (SK) — active
- Allan (SK) — active
- Vanscoy (SK) — active
- Bethune (SK, K+S mine) — active

**Uranium:**
- McArthur River (SK) — active
- Cigar Lake (SK) — active
- Key Lake mill (SK) — active

**Additional entries to reach ~40:** Fill with other significant operations — e.g., Highland Valley Copper (BC), Mount Polley (BC), Musselwhite gold (ON), Hemlo gold (ON), Niobec niobium (QC), Thetford Mines asbestos (QC — closed), Pine Point lead-zinc (NT — closed).

---

## File 5: `energy.csv` (Canada)

### Columns
`name,production_type,province,latitude,longitude`

- `name`: Facility or field name
- `production_type`: Use these categories consistently: `oil sands`, `conventional oil`, `natural gas`, `hydro`, `nuclear`, `wind`, `offshore oil`
- `province`: Abbreviation
- `latitude`, `longitude`: Decimal degrees

### Data Points (aim for ~35 rows)

**Oil Sands (cluster in northern Alberta):**
- Syncrude Mildred Lake (AB)
- Suncor Base Plant (AB)
- CNRL Horizon (AB)
- Fort Hills (AB)
- Kearl (AB, Imperial Oil)
- Jackpine (AB, Shell/CNRL)

**Conventional Oil / Natural Gas:**
- Pembina oil field (AB, near Drayton Valley)
- Montney formation area (BC/AB border, near Dawson Creek)
- Viking field area (AB, east-central)
- Swift Current area (SK, conventional oil)
- Weyburn (SK, CO2 enhanced oil recovery)

**Offshore Oil:**
- Hibernia (NL, Grand Banks)
- Hebron (NL, Grand Banks)
- Terra Nova (NL, Grand Banks)
- Sable Island area (NS, offshore gas — closed but include)

**Hydro:**
- La Grande / James Bay complex (QC, several stations — use a single point near LG-2)
- Churchill Falls (NL)
- Manic-5 / Daniel-Johnson Dam (QC)
- WAC Bennett Dam (BC)
- Revelstoke Dam (BC)
- Mica Dam (BC)
- Limestone Generating Station (MB, Nelson River)
- Kettle Generating Station (MB, Nelson River)
- Robert-Bourassa (QC — this is LG-2, may already be covered above; if so use Beauharnois or another QC station)
- Niagara (ON, Sir Adam Beck)
- Grand Falls-Windsor (NL)

**Nuclear:**
- Bruce Nuclear (ON, Tiverton)
- Darlington (ON, Clarington)
- Pickering (ON — closing but still significant)
- Point Lepreau (NB)

**Wind (just a few to show they exist):**
- Rivière-du-Moulin (QC)
- Blackspring Ridge (AB)
- South Kent (ON)

---

## File 6: `forestry.csv` (Canada)

### Columns
`name,type,province,latitude,longitude`

- `name`: Mill or operation name, or town name if more recognizable
- `type`: `pulp mill`, `sawmill`, `pulp and paper`, `lumber`
- `province`: Abbreviation
- `latitude`, `longitude`: Decimal degrees

### Data Points (aim for ~25 rows)

The key pattern: forestry operations cluster along the southern edge of the boreal belt and on the BC coast. Students should see this band clearly.

**British Columbia:**
- Prince George (multiple mills — use one point)
- Kamloops
- Quesnel
- Mackenzie
- Campbell River (Vancouver Island)
- Port Alberni (Vancouver Island)

**Ontario:**
- Thunder Bay
- Kapuskasing
- Dryden
- Kenora
- Sault Ste. Marie

**Quebec:**
- Alma / Lac-Saint-Jean area
- Baie-Comeau
- Trois-Rivières
- Amos (Abitibi region)
- La Tuque

**Atlantic:**
- Edmundston (NB)
- Miramichi (NB)
- Corner Brook (NL)

**Prairies (limited but present):**
- Hinton (AB)
- The Pas (MB)
- Prince Albert (SK)

---

## File 7: `fisheries.csv` (Canada)

### Columns
`name,type,province,latitude,longitude,species`

- `name`: Port or community name
- `type`: `commercial fishing`, `aquaculture`, `freshwater fishing`
- `province`: Abbreviation
- `latitude`, `longitude`: Decimal degrees
- `species`: Primary species — keep it short (e.g., "lobster and crab", "salmon", "walleye and whitefish")

### Data Points (aim for ~20 rows)

**Atlantic Coast:**
- Lunenburg (NS) — commercial fishing — lobster and groundfish
- Yarmouth (NS) — commercial fishing — lobster
- Canso (NS) — commercial fishing — crab and shrimp
- Shippagan (NB) — commercial fishing — crab and shrimp
- Caraquet (NB) — commercial fishing — herring and crab
- St. John's (NL) — commercial fishing — shrimp and crab
- Grand Bank (NL) — commercial fishing — historically cod, now shrimp and crab
- Bonavista (NL) — commercial fishing — shrimp and crab
- Channel-Port aux Basques (NL) — commercial fishing — groundfish

**Pacific Coast:**
- Prince Rupert (BC) — commercial fishing — salmon and halibut
- Ucluelet (BC) — commercial fishing — salmon and groundfish
- Campbell River (BC) — commercial fishing and aquaculture — salmon
- Port Hardy (BC) — commercial fishing — salmon and herring
- Tofino (BC) — commercial fishing — crab and prawns

**Freshwater:**
- Gimli (MB) — freshwater fishing — walleye and whitefish (Lake Winnipeg)
- Selkirk (MB) — freshwater fishing — walleye and catfish (Lake Winnipeg / Red River)
- Port Dover (ON) — freshwater fishing — perch and walleye (Lake Erie)
- Tobermory (ON) — freshwater fishing — whitefish and trout (Lake Huron)
- La Ronge (SK) — freshwater fishing — walleye and northern pike

---

## File 8: `world_resources.csv`

### Columns
`name,country,resource_type,latitude,longitude,significance`

- `name`: Name of the resource site, field, region, or mine
- `country`: Country name (full, not abbreviated)
- `resource_type`: Use these categories consistently: `oil and gas`, `minerals`, `agriculture`, `fisheries`
- `latitude`, `longitude`: Decimal degrees
- `significance`: One-line note explaining why this point matters (e.g., "World's largest lithium reserves" or "Produces 60% of global cobalt"). Keep it under 15 words.

### Data Points (aim for 50-60 rows)

The key pattern: resources are unevenly distributed globally. Students should immediately see clustering and be able to identify resource-rich and resource-poor regions.

**Oil and Gas (~15 points):**
- Ghawar field — Saudi Arabia — largest conventional oil field on Earth
- Rumaila field — Iraq — one of the world's largest oil fields
- Burgan field — Kuwait — second largest oil field
- Upper Zakum — UAE — major offshore oil field
- Maracaibo Basin — Venezuela — heavy oil reserves among world's largest
- Niger Delta — Nigeria — major oil and gas producing region
- Hassi Messaoud — Algeria — largest oil field in Africa
- Prudhoe Bay — United States (Alaska) — largest US oil field
- Permian Basin — United States (Texas) — highest-producing US oil region
- Samotlor field — Russia — largest Russian oil field
- Kashagan field — Kazakhstan — major Caspian Sea oil deposit
- North Sea (UK sector) — United Kingdom — key European oil and gas source
- Vaca Muerta — Argentina — major shale oil and gas formation
- Campos Basin — Brazil — deep-water pre-salt oil reserves
- Alberta Oil Sands — Canada — world's third largest oil reserves

**Minerals (~20 points):**
- Katanga Province — DRC — produces 70% of world's cobalt
- Witwatersrand Basin — South Africa — historically richest gold deposit on Earth
- Bushveld Complex — South Africa — world's largest platinum and chromium reserves
- Carajás — Brazil — world's largest iron ore mine
- Pilbara region — Australia — largest iron ore exporting region
- Escondida — Chile — world's largest copper mine
- Chuquicamata — Chile — one of the largest open-pit copper mines
- Salar de Atacama — Chile — largest lithium-producing region
- Salar de Uyuni — Bolivia — world's largest lithium reserve
- Grasberg — Indonesia — one of the world's largest gold and copper mines
- Bayan Obo — China — largest rare earth element deposit
- Norilsk — Russia — major nickel and palladium producer
- Morenci — United States (Arizona) — largest copper mine in North America
- Sudbury Basin — Canada — one of the world's largest nickel deposits
- Olympic Dam — Australia — largest uranium deposit and major copper-gold
- Kalgoorlie Super Pit — Australia — one of the largest open-pit gold mines
- Jwaneng — Botswana — richest diamond mine in the world by value
- Muruntau — Uzbekistan — one of the largest open-pit gold mines
- Kiruna — Sweden — largest underground iron ore mine

**Agriculture (~12 points — place these at the centre of the agricultural region, not at a specific farm):**
- US Corn Belt — United States — world's largest corn and soybean producing region
- Canadian Prairies — Canada — major wheat and canola exporter
- Ukrainian Black Earth — Ukraine — one of the world's most fertile agricultural zones
- Punjab region — India — India's breadbasket for wheat and rice
- Mato Grosso — Brazil — world's largest soybean producing state
- Pampas — Argentina — major beef and grain producing region
- Mekong Delta — Vietnam — major rice exporting region
- Nile Delta — Egypt — agricultural heartland of North Africa
- Beauce region — France — centre of European wheat production
- Java — Indonesia — major rice producing island
- Murray-Darling Basin — Australia — Australia's primary agricultural region
- North China Plain — China — China's wheat and corn belt

**Fisheries (~8 points — place at the approximate centre of the fishing ground or at a major port):**
- Grand Banks — Canada (offshore NL) — historically one of world's richest fishing grounds
- North Sea — between UK/Norway/Denmark — major European fishery
- Peruvian upwelling zone — Peru — world's largest anchovy fishery
- Sea of Japan — Japan — major Pacific fishing ground
- Barents Sea — Norway/Russia — important Arctic fishery for cod
- Gulf of Thailand — Thailand — major Southeast Asian fishery
- Iceland shelf — Iceland — productive cold-water fishery for cod and haddock
- Namibian coast — Namibia — productive upwelling fishery

---

## Validation

After generating all files, verify:

1. **KML files** open without errors in Google Earth or any KML viewer. Check that polygons render in approximately the right locations and don't have obvious gaps or overlaps where they shouldn't.
2. **CSV files** have consistent headers, no empty rows, no encoding issues. Spot-check 5-10 coordinates per file by pasting lat/lon into Google Maps to confirm they land in the right location.
3. **Category values** are consistent within each file — no typos or variations (e.g., don't mix "oil sands" and "Oil Sands" and "oilsands").
4. **All coordinates are in the right hemisphere** — Canadian longitudes are negative (western hemisphere). Australian, African, and South American longitudes vary. Double-check signs.

---

## Output

Deliver all 8 files:
- `canada_geological_regions.kml`
- `canada_ecozones.kml`
- `world_tectonic_and_basins.kml`
- `minerals.csv`
- `energy.csv`
- `forestry.csv`
- `fisheries.csv`
- `world_resources.csv`