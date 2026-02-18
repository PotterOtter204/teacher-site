"""
Final probes:
1. USGS certmapper redirect (world geology)
2. NRCan framework vector directory
3. ECCC pulp/paper effluent CSV (mill names/locations)
4. Sawmills ZIP contents
5. Wikidata SPARQL for major mines with coordinates
6. NRCan GIN (Geoscience Information Network) geology
"""
import requests, json, zipfile, io, time

session = requests.Session()
session.headers['User-Agent'] = 'GeoMapApp-teacher-site/1.0 (educational research)'

# --- 1. USGS certmapper redirect ---
print("=== USGS certmapper (world geology) ===")
try:
    r = session.get("https://certmapper.cr.usgs.gov/arcgis/rest/services/geology/World_Geology_3857/MapServer?f=json", timeout=20)
    print(f"  Status: {r.status_code}")
    if r.status_code == 200:
        data = r.json()
        print(f"  Service name: {data.get('serviceDescription','?')[:100]}")
        for layer in data.get('layers', [])[:10]:
            print(f"  Layer: {layer.get('id')} - {layer.get('name')}")
except Exception as e:
    print(f"  Error: {e}")
print()

# --- 2. NRCan GeoGratis vector framework directory ---
print("=== NRCan vector framework directory ===")
try:
    import re
    r2 = session.get("https://ftp.geogratis.gc.ca/pub/nrcan_rncan/vector/framework_cadre/", timeout=15)
    links = re.findall(r'href="([^"]+)"', r2.text)
    for l in links:
        if not l.startswith('?') and not l.startswith('/') and l != '../':
            print(f"  {l}")
except Exception as e:
    print(f"  Error: {e}")
print()

# --- 3. ECCC pulp/paper effluent CSV ---
print("=== ECCC Pulp/Paper Effluent Quality CSV (2020) - mill names and locations ===")
try:
    r3 = session.get(
        "https://www.canada.ca/content/dam/eccc/documents/csv/cesindicators/pulp-paper-effluent-quality/2022/pulp-paper-effluent-quality-2020.csv",
        timeout=30
    )
    lines = r3.text.split('\n')
    print(f"  Headers: {lines[0][:200]}")
    for line in lines[1:6]:
        print(f"  Row: {line[:200]}")
except Exception as e:
    print(f"  Error: {e}")
print()

# --- 4. Sawmills ZIP contents ---
print("=== NRCan Sawmills ZIP (atlas_6_ed) ===")
try:
    r4 = session.get(
        "https://ftp.geogratis.gc.ca/pub/nrcan_rncan/raster/atlas_6_ed/eng/6397_sawmills.zip",
        timeout=60
    )
    print(f"  Status: {r4.status_code}, Size: {len(r4.content):,} bytes")
    with zipfile.ZipFile(io.BytesIO(r4.content)) as z:
        for name in z.namelist():
            info = z.getinfo(name)
            print(f"  {name} ({info.file_size:,} bytes)")
except Exception as e:
    print(f"  Error: {e}")
print()

# --- 5. Wikidata SPARQL: major mines with coordinates ---
print("=== Wikidata SPARQL: major mines with coordinates (test) ===")
sparql = """
SELECT ?mine ?mineLabel ?countryLabel ?lat ?lon WHERE {
  ?mine wdt:P31/wdt:P279* wd:Q820477 .  # instance of: mine
  ?mine wdt:P17 ?country .
  ?mine wdt:P625 ?coord .
  BIND(geof:latitude(?coord) AS ?lat)
  BIND(geof:longitude(?coord) AS ?lon)
  FILTER(?lat != 0 && ?lon != 0)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en" }
} LIMIT 10
"""
try:
    r5 = session.post(
        "https://query.wikidata.org/sparql",
        data={'query': sparql},
        headers={'Accept': 'application/json', 'User-Agent': 'GeoMapApp-teacher-site/1.0'},
        timeout=30
    )
    print(f"  Status: {r5.status_code}")
    if r5.status_code == 200:
        results = r5.json()
        for row in results['results']['bindings'][:5]:
            name = row.get('mineLabel', {}).get('value', '?')
            country = row.get('countryLabel', {}).get('value', '?')
            lat = row.get('lat', {}).get('value', '?')
            lon = row.get('lon', {}).get('value', '?')
            print(f"  {name} ({country}): {lat}, {lon}")
except Exception as e:
    print(f"  Error: {e}")
print()

# --- 6. NRCan Geoscience Info - check for geological provinces vector ---
print("=== NRCan CGMW / geology bedrock vector ===")
urls = [
    "https://ftp.geogratis.gc.ca/pub/nrcan_rncan/vector/geology/",
    "https://ftp.geogratis.gc.ca/pub/nrcan_rncan/vector/geology/bedrock_geologie_fond/",
    "https://open.canada.ca/data/api/action/package_search?q=bedrock+geology+vector+polygon&fq=organization:nrcan-rncan&rows=5",
]
for url in urls:
    try:
        r6 = session.get(url, timeout=15)
        print(f"  [{r6.status_code}] {url}")
        if 'package_search' in url and r6.status_code == 200 and r6.text.strip():
            for pkg in r6.json()['result']['results']:
                print(f"    {pkg['title']}")
                for res in pkg.get('resources', []):
                    fmt = res.get('format', '?').upper()
                    u = res.get('url', '')
                    if fmt in ('GEOJSON', 'SHP', 'ZIP', 'KMZ') and u:
                        print(f"      {fmt}: {u}")
        elif r6.status_code == 200:
            import re
            links = re.findall(r'href="([^"?/][^"]*)"', r6.text)
            for l in links[:20]:
                print(f"    {l}")
    except Exception as e:
        print(f"  [ERR] {url}: {e}")
