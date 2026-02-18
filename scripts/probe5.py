"""
- List all unique products in 900A ProducingMines and OilAndGas
- Search for NRCan geological provinces GIS data
- Search for NRCan forestry mill data
- Test Nominatim geocoding for fisheries ports and forestry towns
- Check DFO BC aquaculture CSV for site coordinates
"""
import requests, json, zipfile, io, shapefile, collections

session = requests.Session()
session.headers['User-Agent'] = 'GeoMapApp-teacher-site/1.0 (educational research; contact via github)'

# --- 1. Unique products in 900A shapefiles ---
print("=== 900A ProducingMines - unique PRODUCT_E and PRD_DESC_E ===")
r = session.get("https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/900A_and_top_100/SHP/900A_74th_2024_shape.zip", timeout=60)
with zipfile.ZipFile(io.BytesIO(r.content)) as z:
    for layer in ['ProducingMines', 'OilAndGas']:
        with z.open(f'900A_74th_shape/900A_74th_2024_{layer}.shp') as shp, \
             z.open(f'900A_74th_shape/900A_74th_2024_{layer}.dbf') as dbf, \
             z.open(f'900A_74th_shape/900A_74th_2024_{layer}.shx') as shx:
            sf = shapefile.Reader(shp=shp, dbf=dbf, shx=shx)
            fields = [f[0] for f in sf.fields[1:]]
            products = collections.Counter()
            for sr in sf.shapeRecords():
                rec = dict(zip(fields, sr.record))
                key = f"{rec.get('PRODUCT_E','?')} | {rec.get('PRD_DESC_E', rec.get('PRODUCT_E','?'))}"
                products[key] += 1
            print(f"\n  [{layer}] ({len(sf)} records)")
            for k, v in sorted(products.items()):
                print(f"    {v:3d}x  {k}")
print()

# --- 2. Search open.canada.ca for geological provinces ---
print("=== open.canada.ca: geological provinces / bedrock / shields ===")
for q in ["geological provinces bedrock Canada", "shield craton sedimentary geology"]:
    r2 = session.get(f"https://open.canada.ca/data/api/action/package_search?q={q.replace(' ','+')}&rows=4", timeout=20)
    if r2.status_code == 200 and r2.text.strip():
        data2 = r2.json()
        for pkg in data2['result']['results']:
            print(f"  {pkg['title'][:80]}")
            for res in pkg.get('resources', []):
                fmt = res.get('format', '?').upper()
                u = res.get('url', '')
                if fmt in ('GEOJSON', 'SHP', 'ZIP', 'KML', 'KMZ') and u:
                    print(f"    {fmt}: {u}")
print()

# --- 3. Search for NRCan forestry mill data ---
print("=== open.canada.ca: forestry mills / pulp paper ===")
for q in ["pulp paper mill Canada", "forestry sawmill Canada locations", "forest industry Canada"]:
    r3 = session.get(f"https://open.canada.ca/data/api/action/package_search?q={q.replace(' ','+')}&rows=4", timeout=20)
    if r3.status_code == 200 and r3.text.strip():
        data3 = r3.json()
        for pkg in data3['result']['results']:
            print(f"  {pkg['title'][:80]}")
            for res in pkg.get('resources', []):
                fmt = res.get('format', '?').upper()
                u = res.get('url', '')
                if fmt in ('GEOJSON', 'SHP', 'ZIP', 'CSV', 'XLSX') and u:
                    print(f"    {fmt}: {u}")
print()

# --- 4. Nominatim geocoding test for fisheries ports ---
print("=== Nominatim geocode test: fisheries ports ===")
import time
ports = [
    "Lunenburg, Nova Scotia, Canada",
    "Prince Rupert, British Columbia, Canada",
    "Gimli, Manitoba, Canada",
    "Ucluelet, British Columbia, Canada",
    "Grand Bank, Newfoundland, Canada",
]
for port in ports:
    r4 = session.get("https://nominatim.openstreetmap.org/search",
        params={'q': port, 'format': 'json', 'limit': 1},
        headers={'User-Agent': 'GeoMapApp-teacher-site/1.0 (educational research)'},
        timeout=10)
    results = r4.json()
    if results:
        top = results[0]
        print(f"  {port}: lat={top['lat']}, lon={top['lon']} ({top['display_name'][:60]})")
    else:
        print(f"  {port}: NO RESULT")
    time.sleep(1.1)  # Nominatim rate limit: 1 req/sec
print()

# --- 5. Check DFO BC aquaculture incidental catch CSV for site locations ---
print("=== DFO BC aquaculture CSV - first few rows (check for lat/lon) ===")
r5 = session.get(
    "https://api-proxy.edh-cde.dfo-mpo.gc.ca/catalogue/records/0bf04c4e-d2b0-4188-9053-08dc4a7a2b03/attachments/incidental-accidentel-2011-ongoing-rpt-pac-dfo-mpo-aquaculture-eng.csv",
    timeout=30
)
if r5.status_code == 200:
    lines = r5.text.split('\n')
    for line in lines[:5]:
        print(f"  {line[:200]}")
else:
    print(f"  Status: {r5.status_code}")
