"""
Final data checks:
1. Natural Earth geography regions polygons - inspect field names and region names
2. NRCan Atlas 5M boundary directory
3. Try USGS ScienceBase direct file listing for DDS-60
4. Check NRCan open data for a newer geological provinces vector dataset
"""
import requests, zipfile, io, shapefile, json, re

session = requests.Session()
session.headers['User-Agent'] = 'GeoMapApp-teacher-site/1.0 (educational research)'

# --- 1. Natural Earth geography regions polygons ---
print("=== Natural Earth ne_10m_geography_regions_polys ===")
r = session.get("https://naciscdn.org/naturalearth/10m/physical/ne_10m_geography_regions_polys.zip", timeout=60)
print(f"  Status: {r.status_code}, Size: {len(r.content):,} bytes")
with zipfile.ZipFile(io.BytesIO(r.content)) as z:
    print("  Files:", z.namelist())
    shp_name = [n for n in z.namelist() if n.endswith('.shp')][0]
    dbf_name = shp_name.replace('.shp', '.dbf')
    shx_name = shp_name.replace('.shp', '.shx')
    with z.open(shp_name) as shp, z.open(dbf_name) as dbf, z.open(shx_name) as shx:
        sf = shapefile.Reader(shp=shp, dbf=dbf, shx=shx)
        fields = [f[0] for f in sf.fields[1:]]
        print(f"  Fields: {fields}")
        print(f"  Records: {len(sf)}")
        featuraz_names = set()
        subregion_names = set()
        for sr in sf.shapeRecords():
            rec = dict(zip(fields, sr.record))
            featuraz_names.add(rec.get('featurecla', rec.get('NAME', rec.get('name', '?'))))
            subregion_names.add(str(rec.get('subregion', rec.get('SUBREGION', rec.get('note', '?')))))
        print(f"\n  featurecla/NAME values: {sorted(featuraz_names)}")
        print(f"\n  subregion/note values (sample): {sorted(subregion_names)[:30]}")
        print("\n  Sample records:")
        for i, sr in enumerate(sf.shapeRecords()):
            if i >= 10: break
            rec = dict(zip(fields, sr.record))
            print(f"    {rec}")
print()

# --- 2. NRCan Atlas 5M boundary directory ---
print("=== NRCan Atlas 5M boundary directory ===")
r2 = session.get("https://ftp.geogratis.gc.ca/pub/nrcan_rncan/vector/framework_cadre/Atlas_of_Canada_5M/boundary/", timeout=15)
links = re.findall(r'href="([^"?/][^"]*)"', r2.text)
for l in sorted(set(links)):
    print(f"  {l}")
print()

# --- 3. USGS ScienceBase direct item files API ---
print("=== USGS ScienceBase item files for DDS-60 ===")
try:
    r3 = session.get(
        "https://www.sciencebase.gov/catalog/items?filter0=browseCategory%3DData&filter1=tags%3Ageologic+provinces&format=json&max=5",
        timeout=20
    )
    print(f"  Status: {r3.status_code}")
    if r3.status_code == 200 and r3.text:
        data3 = r3.json()
        for item in data3.get('items', [])[:3]:
            print(f"  {item.get('title','?')}")
            for f in item.get('files', [])[:3]:
                print(f"    {f.get('name','?')}: {f.get('url','?')[:80]}")
except Exception as e:
    print(f"  Error: {e}")
print()

# --- 4. Look for newer NRCan geological provinces via CKAN full-text search ---
print("=== CKAN: NRCan geological provinces (broader search) ===")
r4 = session.get(
    "https://open.canada.ca/data/api/action/package_search?q=geological+provinces&fq=organization:nrcan-rncan&rows=8",
    timeout=20
)
if r4.status_code == 200 and r4.text.strip():
    for pkg in r4.json()['result']['results']:
        print(f"  {pkg['title']}")
        for res in pkg.get('resources', []):
            fmt = res.get('format', '?').upper()
            u = res.get('url', '')
            if fmt in ('GEOJSON', 'SHP', 'ZIP', 'KMZ', 'WFS') and u:
                print(f"    {fmt}: {u}")
