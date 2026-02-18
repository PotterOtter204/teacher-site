# -*- coding: utf-8 -*-
"""Generate energy.csv
Sources:
  - NACEI Power Plants XLS (hydro, nuclear, wind)
  - NRCan 900A OilAndGas shapefile (conventional oil/gas, offshore)
  - Nominatim (oil sands operations, supplemental)
"""
import csv, io, pathlib, requests, shapefile, time, zipfile, openpyxl

OUTPUT = pathlib.Path(__file__).parent.parent / 'public' / 'geodata' / 'energy.csv'
SHP_URL = ("https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/"
           "900A_and_top_100/SHP/900A_74th_2024_shape.zip")
NACEI_URL = ("https://ftp.maps.canada.ca/pub/nacei_cnaie/energy_infrastructure/"
             "PowerPlantsAllGE100MW_NorthAmerica_201708.xlsx")
NOM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {'User-Agent': 'GeoMapApp-teacher-site/1.0 (educational research)'}

PROV_CODE = {
    'ALBERTA': 'AB', 'BRITISH COLUMBIA': 'BC', 'MANITOBA': 'MB',
    'NEW BRUNSWICK': 'NB', 'NEWFOUNDLAND AND LABRADOR': 'NL',
    'NORTHWEST TERRITORIES': 'NT', 'NOVA SCOTIA': 'NS', 'NUNAVUT': 'NU',
    'ONTARIO': 'ON', 'PRINCE EDWARD ISLAND': 'PE', 'QUEBEC': 'QC',
    'SASKATCHEWAN': 'SK', 'YUKON': 'YT',
    'NEWFOUNDLAND': 'NL', 'NEW FOUNDLAND': 'NL',
}
# NACEI province column value -> abbr
NACEI_PROV = {
    'Alberta': 'AB', 'British Columbia': 'BC', 'Manitoba': 'MB',
    'New Brunswick': 'NB', 'Newfoundland and Labrador': 'NL',
    'Newfoundland': 'NL', 'Northwest Territories': 'NT',
    'Nova Scotia': 'NS', 'Nunavut': 'NU', 'Ontario': 'ON',
    'Prince Edward Island': 'PE', 'Quebec': 'QC', 'Saskatchewan': 'SK',
    'Yukon': 'YT',
}

NACEI_TYPE_MAP = {
    'hydro': 'hydro',
    'water': 'hydro',
    'nuclear': 'nuclear',
    'wind': 'wind',
    'solar': None,  # skip
    'natural gas': 'natural gas',
    'coal': None,  # skip
    'oil': 'conventional oil',
}

OIL_TYPE_MAP = {
    'crude oil': 'conventional oil',
    'natural gas': 'natural gas',
    'oil': 'conventional oil',
    'gas': 'natural gas',
    'oil sands': 'oil sands',
    'oil sand': 'oil sands',
    'offshore': 'offshore oil',
}


def classify_nacei(source):
    s = str(source).lower()
    for k, v in NACEI_TYPE_MAP.items():
        if k in s:
            return v
    return None


def classify_oil(prd):
    p = str(prd).lower()
    for k, v in OIL_TYPE_MAP.items():
        if k in p:
            return v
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
    plants = []

    # --- NACEI XLS: hydro, nuclear, wind ---
    print("Downloading NACEI Power Plants XLS...")
    r = requests.get(NACEI_URL, headers=HEADERS, timeout=120)
    r.raise_for_status()
    print(f"  Downloaded: {len(r.content):,} bytes")
    wb = openpyxl.load_workbook(io.BytesIO(r.content), read_only=True)
    print(f"  Sheets: {wb.sheetnames}")
    ws = wb[wb.sheetnames[0]]
    rows = list(ws.iter_rows(values_only=True))
    wb.close()

    headers = [str(h).strip() if h else '' for h in rows[0]]
    print(f"  Headers: {headers}")

    # Find key column indices
    def col(name):
        name_l = name.lower()
        for i, h in enumerate(headers):
            if h and name_l in h.lower():
                return i
        return None

    ci_name = col('facility') or col('name') or col('plant')
    ci_lat = col('latitude') or col('lat')
    ci_lon = col('longitude') or col('lon')
    ci_country = col('country')
    ci_prov = col('province') or col('state')
    ci_source = col('primary energy') or col('source') or col('type') or col('fuel')
    print(f"  Column indices: name={ci_name}, lat={ci_lat}, lon={ci_lon}, country={ci_country}, prov={ci_prov}, source={ci_source}")

    nacei_count = 0
    for row in rows[1:]:
        if ci_country is not None and row[ci_country]:
            country = str(row[ci_country]).strip().lower()
            if 'canada' not in country and 'can' != country:
                continue

        name = str(row[ci_name]).strip() if ci_name is not None and row[ci_name] else ''
        lat = row[ci_lat] if ci_lat is not None else None
        lon = row[ci_lon] if ci_lon is not None else None
        prov_raw = str(row[ci_prov]).strip() if ci_prov is not None and row[ci_prov] else ''
        source = str(row[ci_source]).strip() if ci_source is not None and row[ci_source] else ''

        if not name or not lat or not lon:
            continue

        prov = NACEI_PROV.get(prov_raw, prov_raw[:2] if len(prov_raw) >= 2 else '??')
        typ = classify_nacei(source)
        if not typ:
            continue

        plants.append({
            'name': name,
            'production_type': typ,
            'province': prov,
            'latitude': round(float(lat), 2),
            'longitude': round(float(lon), 2),
        })
        nacei_count += 1

    print(f"  Added {nacei_count} Canada plants from NACEI")

    # --- 900A OilAndGas: conventional oil, natural gas, offshore, oil sands ---
    print("Downloading NRCan 900A shapefile...")
    r2 = requests.get(SHP_URL, headers=HEADERS, timeout=120)
    r2.raise_for_status()
    print(f"  Downloaded: {len(r2.content):,} bytes")

    with zipfile.ZipFile(io.BytesIO(r2.content)) as z:
        layer = 'OilAndGas'
        prefix = f'900A_74th_shape/900A_74th_2024_{layer}'
        with z.open(f'{prefix}.shp') as shp, \
             z.open(f'{prefix}.dbf') as dbf, \
             z.open(f'{prefix}.shx') as shx:
            sf = shapefile.Reader(shp=shp, dbf=dbf, shx=shx, encoding='utf-8')
            fields = [f[0] for f in sf.fields[1:]]
            print(f"  Fields: {fields}")
            print(f"  Records: {len(sf)}")

            og_count = 0
            for sr in sf.shapeRecords():
                rec = dict(zip(fields, sr.record))
                name = str(rec.get('NAME_E', '') or '').strip()
                prd = str(rec.get('PRD_DESC_E', rec.get('PRODUCT_E', '')) or '').strip()
                prov_raw = str(rec.get('PROVINCE_E', '') or '').strip().upper()
                prov = PROV_CODE.get(prov_raw, prov_raw[:2] if len(prov_raw) >= 2 else '??')

                lat = rec.get('LATITUDE') or rec.get('LAT')
                lon = rec.get('LONGITUDE') or rec.get('LON')
                if (not lat or not lon) and sr.shape.points:
                    lon, lat = sr.shape.points[0]

                if not name or not lat or not lon:
                    continue

                typ = classify_oil(prd)
                if not typ:
                    continue

                plants.append({
                    'name': name,
                    'production_type': typ,
                    'province': prov,
                    'latitude': round(float(lat), 2),
                    'longitude': round(float(lon), 2),
                })
                og_count += 1

    print(f"  Added {og_count} oil/gas entries from 900A")

    # --- Nominatim: oil sands operations (not in 900A OilAndGas as named facilities) ---
    OIL_SANDS = [
        ("Syncrude Mildred Lake", "oil sands", "AB", "Mildred Lake, Alberta, Canada"),
        ("Suncor Base Plant", "oil sands", "AB", "Suncor Energy, Fort McMurray, Alberta, Canada"),
        ("CNRL Horizon", "oil sands", "AB", "Horizon Oil Sands, Alberta, Canada"),
        ("Fort Hills", "oil sands", "AB", "Fort Hills, Alberta, Canada"),
        ("Kearl", "oil sands", "AB", "Kearl, Alberta, Canada"),
    ]
    for name, typ, prov, query in OIL_SANDS:
        # Check if already present
        if any(name.lower() in p['name'].lower() or p['name'].lower() in name.lower() for p in plants):
            continue
        lat, lon = nominatim(query)
        if lat:
            plants.append({
                'name': name,
                'production_type': typ,
                'province': prov,
                'latitude': lat,
                'longitude': lon,
            })
            print(f"  Geocoded: {name} -> {lat}, {lon}")
        else:
            print(f"  WARNING: Could not geocode: {name}")

    # Deduplicate by name
    seen = {}
    for p in plants:
        if p['name'] not in seen:
            seen[p['name']] = p
    final = sorted(seen.values(), key=lambda x: (x['production_type'], x['province'], x['name']))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['name', 'production_type', 'province', 'latitude', 'longitude'])
        w.writeheader()
        for p in final:
            w.writerow({k: p[k] for k in ['name', 'production_type', 'province', 'latitude', 'longitude']})

    print(f"Written: {OUTPUT} ({len(final)} rows)")
    from collections import Counter
    for t, c in sorted(Counter(p['production_type'] for p in final).items()):
        print(f"  {c:3d}x  {t}")


if __name__ == '__main__':
    main()
