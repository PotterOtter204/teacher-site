"""
Browse NRCan SHP directory, read DFO CKAN results, check 900A GDB contents.
"""
import requests, json, zipfile, io

session = requests.Session()
session.headers['User-Agent'] = 'Mozilla/5.0 (research; teacher-site geodata)'

# 1. Browse NRCan 900A SHP directory
print("=== NRCan 900A SHP directory ===")
r = session.get("https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/900A_and_top_100/SHP/", timeout=20)
# Parse simple Apache directory listing
import re
links = re.findall(r'href="([^"]+)"', r.text)
for l in links:
    if not l.startswith('?') and not l.startswith('/') and l != '../':
        print(" ", l)
print()

# 2. DFO CKAN search — print dataset titles and resource URLs
print("=== DFO CKAN datasets ===")
r = session.get("https://open.canada.ca/data/api/action/package_search?q=fisheries&fq=organization:dfo-mpo&rows=10", timeout=30)
data = r.json()
for pkg in data['result']['results']:
    print(f"  [{pkg['name']}] {pkg['title']}")
    for res in pkg.get('resources', []):
        fmt = res.get('format', '?')
        url = res.get('url', '')
        if fmt.upper() in ('CSV', 'SHP', 'SHAPEFILE', 'ZIP', 'GEOJSON', 'KML', 'XLS', 'XLSX'):
            print(f"    {fmt}: {url}")
print()

# 3. Download 900A GDB zip and list contents
print("=== NRCan 900A GDB zip contents ===")
r = session.get("https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/900A_and_top_100/900A.gdb.zip", timeout=30)
with zipfile.ZipFile(io.BytesIO(r.content)) as z:
    for name in z.namelist()[:40]:
        print(" ", name)
print()

# 4. Try alternative sources for Canadian geological provinces
print("=== NRCan geology alternative: checking open.canada.ca ===")
r2 = session.get("https://open.canada.ca/data/api/action/package_search?q=geological+provinces+Canada&rows=5", timeout=20)
data2 = r2.json()
for pkg in data2['result']['results']:
    print(f"  [{pkg['name']}] {pkg['title']}")
    for res in pkg.get('resources', []):
        fmt = res.get('format', '?')
        url = res.get('url', '')
        if url:
            print(f"    {fmt}: {url}")
