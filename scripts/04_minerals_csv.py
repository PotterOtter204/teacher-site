# -*- coding: utf-8 -*-
"""Generate minerals.csv
Source: NRCan Map 900A - Principal Mineral Areas, Producing Mines, and Oil and Gas Fields
URL: https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/900A_and_top_100/SHP/900A_74th_2024_shape.zip
"""
import csv, io, pathlib, requests, shapefile, time, zipfile

OUTPUT = pathlib.Path(__file__).parent.parent / 'public' / 'geodata' / 'minerals.csv'
SHP_URL = ("https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/"
           "900A_and_top_100/SHP/900A_74th_2024_shape.zip")
NOM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {'User-Agent': 'GeoMapApp-teacher-site/1.0 (educational research)'}

PROV_CODE = {
    'ALBERTA': 'AB', 'BRITISH COLUMBIA': 'BC', 'MANITOBA': 'MB',
    'NEW BRUNSWICK': 'NB', 'NEWFOUNDLAND AND LABRADOR': 'NL',
    'NORTHWEST TERRITORIES': 'NT', 'NOVA SCOTIA': 'NS', 'NUNAVUT': 'NU',
    'ONTARIO': 'ON', 'PRINCE EDWARD ISLAND': 'PE', 'QUEBEC': 'QC',
    'SASKATCHEWAN': 'SK', 'YUKON': 'YT',
    'NEWFOUNDLAND': 'NL', 'LABRADOR': 'NL',
}

# Priority types to include from 900A (maps to spec categories)
PRIORITY_TYPES = {'gold', 'nickel', 'diamonds', 'potash', 'uranium', 'iron ore',
                  'copper-zinc', 'lead-zinc', 'copper', 'zinc'}


def classify_product(prd):
    p = str(prd).lower()
    if 'diamond' in p: return 'diamonds'
    if 'potash' in p: return 'potash'
    if 'uranium' in p: return 'uranium'
    if 'iron ore' in p or ('iron' in p and 'ore' in p): return 'iron ore'
    if 'nickel' in p: return 'nickel'
    if 'copper' in p and 'zinc' in p: return 'copper-zinc'
    if 'lead' in p and 'zinc' in p: return 'lead-zinc'
    if 'gold' in p: return 'gold'
    if 'copper' in p: return 'copper'
    if 'zinc' in p: return 'zinc'
    if 'niobium' in p: return 'minerals'
    return None


def nominatim(query):
    time.sleep(1.2)
    r = requests.get(NOM_URL, params={'q': query, 'format': 'json', 'limit': 1},
                     headers=HEADERS, timeout=15)
    data = r.json()
    if data:
        return round(float(data[0]['lat']), 2), round(float(data[0]['lon']), 2)
    return None, None


def main():
    print("Downloading NRCan 900A shapefile...")
    r = requests.get(SHP_URL, headers=HEADERS, timeout=120)
    r.raise_for_status()
    print(f"  Downloaded: {len(r.content):,} bytes")

    mines = []
    with zipfile.ZipFile(io.BytesIO(r.content)) as z:
        layer = 'ProducingMines'
        prefix = f'900A_74th_shape/900A_74th_2024_{layer}'
        with z.open(f'{prefix}.shp') as shp, \
             z.open(f'{prefix}.dbf') as dbf, \
             z.open(f'{prefix}.shx') as shx:
            sf = shapefile.Reader(shp=shp, dbf=dbf, shx=shx, encoding='utf-8')
            fields = [f[0] for f in sf.fields[1:]]
            print(f"  Fields: {fields}")
            print(f"  Records: {len(sf)}")

            for sr in sf.shapeRecords():
                rec = dict(zip(fields, sr.record))
                name = str(rec.get('NAME_E', '') or '').strip()
                prd = str(rec.get('PRD_DESC_E', rec.get('PRODUCT_E', '')) or '').strip()
                prov_raw = str(rec.get('PROVINCE_E', '') or '').strip().upper()
                prov = PROV_CODE.get(prov_raw, prov_raw[:2] if len(prov_raw) >= 2 else '??')

                # Coordinates: try attribute fields first, then geometry
                lat = rec.get('LATITUDE') or rec.get('LAT')
                lon = rec.get('LONGITUDE') or rec.get('LON')
                if (not lat or not lon) and sr.shape.points:
                    lon, lat = sr.shape.points[0]

                if not name or not lat or not lon:
                    continue

                typ = classify_product(prd)
                if not typ or typ not in PRIORITY_TYPES:
                    continue

                mines.append({
                    'name': name,
                    'type': typ,
                    'province': prov,
                    'latitude': round(float(lat), 2),
                    'longitude': round(float(lon), 2),
                    'status': 'active',
                })

    print(f"  Found {len(mines)} classifiable mines in ProducingMines")

    # Closed/additional mines from spec not in ProducingMines layer
    CLOSED = [
        ("Flin Flon", "copper-zinc", "MB", "Flin Flon, Manitoba, Canada"),
        ("Myra Falls", "copper-zinc", "BC", "Myra Falls, Campbell River, British Columbia, Canada"),
        ("Bathurst", "lead-zinc", "NB", "Bathurst, New Brunswick, Canada"),
        ("Schefferville", "iron ore", "QC", "Schefferville, Quebec, Canada"),
        ("Victor Mine", "diamonds", "ON", "Attawapiskat, Ontario, Canada"),
        ("Pine Point", "lead-zinc", "NT", "Pine Point, Northwest Territories, Canada"),
        ("Thetford Mines", "minerals", "QC", "Thetford Mines, Quebec, Canada"),
        ("Diavik", "diamonds", "NT", "Lac de Gras, Northwest Territories, Canada"),
    ]

    active_names_lower = {m['name'].lower() for m in mines}
    for name, typ, prov, query in CLOSED:
        if name.lower() in active_names_lower:
            # Mark as closed if found in active list
            for m in mines:
                if m['name'].lower() == name.lower():
                    m['status'] = 'closed'
            continue
        lat, lon = nominatim(query)
        if lat:
            mines.append({
                'name': name,
                'type': typ,
                'province': prov,
                'latitude': lat,
                'longitude': lon,
                'status': 'closed',
            })
            print(f"  Geocoded (closed): {name} -> {lat}, {lon}")
        else:
            print(f"  WARNING: Could not geocode: {name}")

    # Deduplicate by name (keep first occurrence)
    seen = {}
    for m in mines:
        if m['name'] not in seen:
            seen[m['name']] = m
    final = sorted(seen.values(), key=lambda x: (x['province'], x['name']))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['name', 'type', 'province', 'latitude', 'longitude', 'status'])
        w.writeheader()
        for m in final:
            w.writerow({k: m[k] for k in ['name', 'type', 'province', 'latitude', 'longitude', 'status']})

    print(f"Written: {OUTPUT} ({len(final)} rows)")
    from collections import Counter
    for t, c in sorted(Counter(m['type'] for m in final).items()):
        print(f"  {c:3d}x  {t}")


if __name__ == '__main__':
    main()
