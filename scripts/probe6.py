"""
- Check NRCan geological provinces zip contents
- Get resource URLs for Pulp and Paper Mills / Sawmills from open.canada.ca
- Search for world tectonic/basin alternative (GPlates, CGS, etc.)
"""
import requests, zipfile, io, json

session = requests.Session()
session.headers['User-Agent'] = 'GeoMapApp-teacher-site/1.0 (educational research)'

# --- 1. Download NRCan Geological Provinces zip ---
print("=== NRCan Geological Provinces zip contents ===")
r = session.get(
    "https://ftp.geogratis.gc.ca/pub/nrcan_rncan/raster/atlas_6_ed/eng/6405_geological_provinces.zip",
    timeout=60
)
print(f"  Status: {r.status_code}, Size: {len(r.content):,} bytes")
if r.status_code == 200:
    with zipfile.ZipFile(io.BytesIO(r.content)) as z:
        for name in z.namelist():
            info = z.getinfo(name)
            print(f"  {name} ({info.file_size:,} bytes)")
print()

# --- 2. Get resource URLs for Pulp and Paper Mills dataset ---
print("=== open.canada.ca CKAN: Pulp and Paper Mills details ===")
r2 = session.get(
    "https://open.canada.ca/data/api/action/package_search?q=pulp+and+paper+mills&rows=5",
    timeout=20
)
if r2.status_code == 200 and r2.text.strip():
    for pkg in r2.json()['result']['results']:
        print(f"  [{pkg['name']}] {pkg['title']}")
        for res in pkg.get('resources', []):
            print(f"    {res.get('format','?')}: {res.get('url','')}")
print()

# --- 3. Get resource URLs for Sawmills dataset ---
print("=== open.canada.ca CKAN: Sawmills / Canada's Sawmills ===")
r3 = session.get(
    "https://open.canada.ca/data/api/action/package_search?q=sawmills+canada&rows=5",
    timeout=20
)
if r3.status_code == 200 and r3.text.strip():
    for pkg in r3.json()['result']['results']:
        print(f"  [{pkg['name']}] {pkg['title']}")
        for res in pkg.get('resources', []):
            print(f"    {res.get('format','?')}: {res.get('url','')}")
print()

# --- 4. World tectonic / basin alternatives ---
print("=== World tectonic data: alternative sources ===")
# Try GPlates export service
urls_to_test = [
    ("NRCan tectonic plates", "https://open.canada.ca/data/api/action/package_search?q=tectonic+plates&rows=3"),
    ("USGS world geology mirror", "https://certmapper.cr.usgs.gov/arcgis/rest/services/geology/World_Geology_3857/MapServer?f=json"),
    ("OneGeology portal WFS", "https://ogc.bgs.ac.uk/cgi-bin/BGS_GSN_Bedrock_and_Structural_Geology/wfs?SERVICE=WFS&REQUEST=GetCapabilities"),
]
for label, url in urls_to_test:
    if 'package_search' in url:
        try:
            r4 = session.get(url, timeout=15)
            if r4.status_code == 200 and r4.text.strip():
                data = r4.json()
                for pkg in data['result']['results']:
                    print(f"  {label}: {pkg['title']}")
        except:
            print(f"  {label}: FAILED")
    else:
        try:
            r4 = session.head(url, timeout=10)
            print(f"  [{r4.status_code}] {label}: {url}")
        except Exception as e:
            print(f"  [ERR] {label}: {e}")
print()

# --- 5. Check NRCan geological atlas for vector data (GeoGratis FTP browser) ---
print("=== NRCan GeoGratis - geology vector files ===")
test_urls = [
    "https://ftp.geogratis.gc.ca/pub/nrcan_rncan/vector/framework_cadre/",
    "https://ftp.geogratis.gc.ca/pub/nrcan_rncan/geology_geologie/",
    "https://open.canada.ca/data/api/action/package_search?q=geological+framework+provinces+vector&fq=organization:nrcan-rncan&rows=5",
]
for url in test_urls:
    try:
        r5 = session.get(url, timeout=15)
        print(f"  [{r5.status_code}] {url[:80]}")
        if 'package_search' in url and r5.status_code == 200 and r5.text.strip():
            for pkg in r5.json()['result']['results']:
                print(f"    {pkg['title']}")
                for res in pkg.get('resources', []):
                    fmt = res.get('format', '?').upper()
                    u = res.get('url', '')
                    if fmt in ('GEOJSON', 'SHP', 'ZIP', 'KMZ') and u:
                        print(f"      {fmt}: {u}")
    except Exception as e:
        print(f"  [ERR] {url[:60]}: {e}")
