"""
Inspect actual field names in 900A shapefiles, NACEI XLS, DFO aquaculture data,
and check Natural Earth for tectonic/geology polygons.
"""
import requests, zipfile, io, shapefile, openpyxl, json

session = requests.Session()
session.headers['User-Agent'] = 'Mozilla/5.0 (research; teacher-site geodata)'

# --- 1. Inspect 900A shapefile fields ---
print("=== NRCan 900A shapefile fields and sample rows ===")
url = "https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/900A_and_top_100/SHP/900A_74th_2024_shape.zip"
r = session.get(url, timeout=60)
with zipfile.ZipFile(io.BytesIO(r.content)) as z:
    for layer in ['MetalWorks', 'ProducingMines', 'OilAndGas']:
        shp_path = f'900A_74th_shape/900A_74th_2024_{layer}.shp'
        dbf_path = f'900A_74th_shape/900A_74th_2024_{layer}.dbf'
        shx_path = f'900A_74th_shape/900A_74th_2024_{layer}.shx'
        with z.open(shp_path) as shp_f, z.open(dbf_path) as dbf_f, z.open(shx_path) as shx_f:
            sf = shapefile.Reader(shp=shp_f, dbf=dbf_f, shx=shx_f)
            fields = [f[0] for f in sf.fields[1:]]  # skip deletion flag
            print(f"\n  [{layer}] Fields: {fields}")
            print(f"  [{layer}] Record count: {len(sf)}")
            for i, sr in enumerate(sf.shapeRecords()):
                if i >= 5: break
                rec = dict(zip(fields, sr.record))
                pt = sr.shape.points[0] if sr.shape.points else ('?', '?')
                print(f"    Row {i}: lon={pt[0]:.4f}, lat={pt[1]:.4f} | {rec}")
print()

# --- 2. Inspect NACEI XLS ---
print("=== NACEI Power Plants XLS columns and sample ===")
r2 = session.get("https://ftp.maps.canada.ca/pub/nacei_cnaie/energy_infrastructure/PowerPlantsAllGE100MW_NorthAmerica_201708.xlsx", timeout=60)
wb = openpyxl.load_workbook(io.BytesIO(r2.content), read_only=True)
for sheet_name in wb.sheetnames:
    ws = wb[sheet_name]
    print(f"\n  Sheet: {sheet_name}")
    rows = list(ws.iter_rows(values_only=True))
    if rows:
        print(f"  Headers: {list(rows[0])}")
        for row in rows[1:4]:
            print(f"  Row: {row}")
wb.close()
print()

# --- 3. DFO Aquaculture sites ---
print("=== DFO CKAN: aquaculture ===")
r3 = session.get(
    "https://open.canada.ca/data/api/action/package_search?q=aquaculture+site&fq=organization:dfo-mpo&rows=8",
    timeout=20
)
if r3.status_code == 200 and r3.text.strip():
    data3 = r3.json()
    for pkg in data3['result']['results']:
        print(f"  {pkg['title']}")
        for res in pkg.get('resources', []):
            fmt = res.get('format', '?').upper()
            u = res.get('url', '')
            if fmt in ('CSV', 'GEOJSON', 'SHP', 'ZIP', 'XLSX') and u:
                print(f"    {fmt}: {u}")
print()

# --- 4. Natural Earth geology check via GitHub raw ---
print("=== Natural Earth geology GeoJSON (GitHub) ===")
ne_urls = [
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_geology.geojson",
    "https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson",
]
for u in ne_urls:
    r4 = session.head(u, timeout=15)
    cl = r4.headers.get('Content-Length', '?')
    print(f"  [{r4.status_code}] {u.split('/')[-1]} size={cl}")
print()

# --- 5. Check AAFC ecozone GeoJSON field names ---
print("=== AAFC Ecozone GeoJSON - first feature properties ===")
r5 = session.get(
    "https://agriculture.canada.ca/atlas/data_donnees/nationalEcologicalFramework/data_donnees/geoJSON/ez/nef_ca_ter_ecozone_v2_2.geojson",
    timeout=60
)
data5 = json.loads(r5.text)
print(f"  Feature count: {len(data5['features'])}")
if data5['features']:
    props = data5['features'][0]['properties']
    print(f"  First feature properties: {props}")
    print(f"  Geometry type: {data5['features'][0]['geometry']['type']}")
    # Show all unique ecozone names
    names = set()
    for f in data5['features']:
        p = f['properties']
        for key in p:
            if 'name' in key.lower() or 'zone' in key.lower() or 'eco' in key.lower():
                names.add(f"{key}={p[key]}")
    print(f"  Unique name/zone fields (sample):")
    for n in sorted(names)[:30]:
        print(f"    {n}")
