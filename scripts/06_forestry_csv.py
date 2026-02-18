# -*- coding: utf-8 -*-
"""Generate forestry.csv
Source: Nominatim geocoding of named forestry mill towns.
NRCan does not publish a vector shapefile of current mill/sawmill locations.
Town coordinates from OpenStreetMap/Nominatim are sufficient for student mapping at national scale.
"""
import csv, pathlib, requests, time

OUTPUT = pathlib.Path(__file__).parent.parent / 'public' / 'geodata' / 'forestry.csv'
NOM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {'User-Agent': 'GeoMapApp-teacher-site/1.0 (educational research)'}

# (display_name, type, province, nominatim_query)
MILLS = [
    # British Columbia
    ("Prince George",    "pulp and paper", "BC", "Prince George, British Columbia, Canada"),
    ("Kamloops",         "sawmill",        "BC", "Kamloops, British Columbia, Canada"),
    ("Quesnel",          "pulp and paper", "BC", "Quesnel, British Columbia, Canada"),
    ("Mackenzie",        "sawmill",        "BC", "Mackenzie, British Columbia, Canada"),
    ("Campbell River",   "pulp mill",      "BC", "Campbell River, British Columbia, Canada"),
    ("Port Alberni",     "pulp and paper", "BC", "Port Alberni, British Columbia, Canada"),
    # Ontario
    ("Thunder Bay",      "pulp and paper", "ON", "Thunder Bay, Ontario, Canada"),
    ("Kapuskasing",      "pulp and paper", "ON", "Kapuskasing, Ontario, Canada"),
    ("Dryden",           "pulp mill",      "ON", "Dryden, Ontario, Canada"),
    ("Kenora",           "sawmill",        "ON", "Kenora, Ontario, Canada"),
    ("Sault Ste. Marie", "pulp and paper", "ON", "Sault Ste. Marie, Ontario, Canada"),
    # Quebec
    ("Alma",             "pulp and paper", "QC", "Alma, Quebec, Canada"),
    ("Baie-Comeau",      "pulp and paper", "QC", "Baie-Comeau, Quebec, Canada"),
    ("Trois-Rivieres",   "pulp and paper", "QC", "Trois-Rivieres, Quebec, Canada"),
    ("Amos",             "sawmill",        "QC", "Amos, Quebec, Canada"),
    ("La Tuque",         "pulp mill",      "QC", "La Tuque, Quebec, Canada"),
    # Atlantic
    ("Edmundston",       "pulp and paper", "NB", "Edmundston, New Brunswick, Canada"),
    ("Miramichi",        "sawmill",        "NB", "Miramichi, New Brunswick, Canada"),
    ("Corner Brook",     "pulp and paper", "NL", "Corner Brook, Newfoundland, Canada"),
    # Prairies
    ("Hinton",           "pulp mill",      "AB", "Hinton, Alberta, Canada"),
    ("The Pas",          "sawmill",        "MB", "The Pas, Manitoba, Canada"),
    ("Prince Albert",    "pulp mill",      "SK", "Prince Albert, Saskatchewan, Canada"),
]


def nominatim(query):
    time.sleep(1.2)
    r = requests.get(NOM_URL, params={'q': query, 'format': 'json', 'limit': 1},
                     headers=HEADERS, timeout=15)
    data = r.json()
    if data:
        return round(float(data[0]['lat']), 2), round(float(data[0]['lon']), 2)
    return None, None


def main():
    rows = []
    for name, typ, prov, query in MILLS:
        lat, lon = nominatim(query)
        if lat:
            rows.append({
                'name': name,
                'type': typ,
                'province': prov,
                'latitude': lat,
                'longitude': lon,
            })
            print(f"  {name}: {lat}, {lon}")
        else:
            print(f"  WARNING: No result for {query}")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['name', 'type', 'province', 'latitude', 'longitude'])
        w.writeheader()
        w.writerows(rows)

    print(f"Written: {OUTPUT} ({len(rows)} rows)")


if __name__ == '__main__':
    main()
