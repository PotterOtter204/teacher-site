"""
Final investigation:
1. Atlas of Canada 5M vector directory
2. Natural Earth 10m geology direct download page
3. NRCan GeoScan API for geological provinces
4. CGMW geological map of world
"""
import requests, re, zipfile, io, json

session = requests.Session()
session.headers['User-Agent'] = 'GeoMapApp-teacher-site/1.0 (educational research)'

# --- 1. Atlas of Canada 5M directory ---
print("=== Atlas of Canada 5M vector files ===")
r = session.get("https://ftp.geogratis.gc.ca/pub/nrcan_rncan/vector/framework_cadre/Atlas_of_Canada_5M/", timeout=15)
links = re.findall(r'href="([^"?/][^"]*)"', r.text)
for l in sorted(set(links)):
    print(f"  {l}")
print()

# --- 2. Natural Earth downloads page ---
print("=== Natural Earth: geology products ===")
urls = [
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/",
    "https://naciscdn.org/naturalearth/10m/physical/ne_10m_geography_regions_polys.zip",
]
for url in urls:
    r2 = session.head(url, timeout=15)
    cl = r2.headers.get('Content-Length', '?')
    ct = r2.headers.get('Content-Type', '?')
    print(f"  [{r2.status_code}] {url.split('/')[-1]} — {ct}, size={cl}")
print()

# --- 3. Try NRCan GeoScan OData API ---
print("=== NRCan GeoScan API: geological provinces ===")
try:
    r3 = session.get(
        "https://geoscan.nrcan.gc.ca/api/publication?q=geological+provinces+Canada&output=json&max=5",
        timeout=15
    )
    print(f"  Status: {r3.status_code}")
    if r3.status_code == 200:
        data3 = r3.json()
        print(f"  Response: {str(data3)[:500]}")
except Exception as e:
    print(f"  Error: {e}")
print()

# --- 4. CGMW / Commission for Geological Map of World ---
print("=== CGMW: Commission for the Geological Map of the World ===")
cgmw_urls = [
    "https://ccgm.org/geoserver/wfs?service=WFS&request=GetCapabilities",
    "https://geoserver.ccgm.org/geoserver/ows?service=wfs&version=2.0.0&request=GetCapabilities",
]
for url in cgmw_urls:
    try:
        r4 = session.get(url, timeout=10)
        print(f"  [{r4.status_code}] {url[:60]}")
        if r4.status_code == 200:
            print(f"    Content-Type: {r4.headers.get('Content-Type','?')}")
            print(f"    Content (first 300): {r4.text[:300]}")
    except Exception as e:
        print(f"  [ERR] {url[:60]}: {e}")
print()

# --- 5. Try GPlates export service ---
print("=== GPlates web service ===")
gplates_urls = [
    "https://gws.gplates.org/info/",
    "https://gws.gplates.org/static_polygons/",
]
for url in gplates_urls:
    try:
        r5 = session.get(url, timeout=10)
        print(f"  [{r5.status_code}] {url}")
        if r5.status_code == 200:
            print(f"    {r5.text[:300]}")
    except Exception as e:
        print(f"  [ERR] {url}: {e}")
