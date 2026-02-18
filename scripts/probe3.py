"""
Look inside the NRCan 900A shapefile zip, check the Fisheries Act Registry CSV,
and search for DFO datasets with spatial/coordinate data.
"""
import requests, json, zipfile, io, csv

session = requests.Session()
session.headers['User-Agent'] = 'Mozilla/5.0 (research; teacher-site geodata)'

# 1. Download 900A latest shapefile zip and list contents
print("=== NRCan 900A 74th (2024) shapefile zip contents ===")
url = "https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/900A_and_top_100/SHP/900A_74th_2024_shape.zip"
r = session.get(url, timeout=60)
print(f"  Status: {r.status_code}, Size: {len(r.content)} bytes")
with zipfile.ZipFile(io.BytesIO(r.content)) as z:
    for name in z.namelist():
        info = z.getinfo(name)
        print(f"  {name} ({info.file_size:,} bytes)")
print()

# 2. Check the Fisheries Act Registry CSV for location data
print("=== DFO Fisheries Act Registry CSV (first 5 rows) ===")
r2 = session.get(
    "https://api-proxy.edh-cde.dfo-mpo.gc.ca/catalogue/records/2c09d2fd-9a8e-4d8c-b5af-95747e36eaac/attachments/fa-registry-dataset-ensemble-de-donnees-du-registre-de-lp_2023-06-21.csv",
    timeout=30
)
if r2.status_code == 200:
    text = r2.text[:3000]
    lines = text.split('\n')
    for line in lines[:6]:
        print(" ", line[:200])
else:
    print(f"  Status: {r2.status_code}")
print()

# 3. Search DFO CKAN for datasets with geographic/spatial content
print("=== DFO CKAN search: fishing ports / harbours / spatial ===")
searches = [
    "https://open.canada.ca/data/api/action/package_search?q=fishing+harbour&fq=organization:dfo-mpo&rows=5",
    "https://open.canada.ca/data/api/action/package_search?q=aquaculture+site+location&fq=organization:dfo-mpo&rows=5",
    "https://open.canada.ca/data/api/action/package_search?q=commercial+landings+port&fq=organization:dfo-mpo&rows=5",
]
for url in searches:
    r3 = session.get(url, timeout=20)
    data = r3.json()
    for pkg in data['result']['results']:
        print(f"  [{pkg['name']}] {pkg['title']}")
        for res in pkg.get('resources', []):
            fmt = res.get('format', '?')
            u = res.get('url', '')
            if fmt.upper() in ('CSV', 'SHP', 'SHAPEFILE', 'ZIP', 'GEOJSON'):
                print(f"    {fmt}: {u}")
    print()

# 4. Search for NRCan geology data
print("=== NRCan CKAN search: geological provinces ===")
r4 = session.get(
    "https://open.canada.ca/data/api/action/package_search?q=geological+provinces+sedimentary+basin&fq=organization:nrcan-rncan&rows=5",
    timeout=20
)
data4 = r4.json()
for pkg in data4['result']['results']:
    print(f"  [{pkg['name']}] {pkg['title']}")
    for res in pkg.get('resources', []):
        fmt = res.get('format', '?')
        u = res.get('url', '')
        if u:
            print(f"    {fmt}: {u}")
print()

# 5. Try Natural Earth for geology/tectonic data
print("=== Natural Earth geology check ===")
ne_url = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_geology.geojson"
r5 = session.head(ne_url, timeout=15)
print(f"  ne_10m_geology.geojson: {r5.status_code}")
ne_url2 = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_geography_regions_polys.geojson"
r6 = session.head(ne_url2, timeout=15)
print(f"  ne_110m_geography_regions_polys.geojson: {r6.status_code}")
