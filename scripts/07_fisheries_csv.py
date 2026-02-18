# -*- coding: utf-8 -*-
"""Generate fisheries.csv
Source: Nominatim geocoding of named fishing communities and ports.
Species information from spec (publicly documented per community).
DFO does not publish a coordinate dataset of commercial fishing ports.
"""
import csv, pathlib, requests, time

OUTPUT = pathlib.Path(__file__).parent.parent / 'public' / 'geodata' / 'fisheries.csv'
NOM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {'User-Agent': 'GeoMapApp-teacher-site/1.0 (educational research)'}

# (display_name, type, province, species, nominatim_query)
PORTS = [
    # Atlantic Coast
    ("Lunenburg",                "commercial fishing", "NS", "lobster and groundfish",
     "Lunenburg, Nova Scotia, Canada"),
    ("Yarmouth",                 "commercial fishing", "NS", "lobster",
     "Yarmouth, Nova Scotia, Canada"),
    ("Canso",                    "commercial fishing", "NS", "crab and shrimp",
     "Canso, Nova Scotia, Canada"),
    ("Shippagan",                "commercial fishing", "NB", "crab and shrimp",
     "Shippagan, New Brunswick, Canada"),
    ("Caraquet",                 "commercial fishing", "NB", "herring and crab",
     "Caraquet, New Brunswick, Canada"),
    ("St. John's",               "commercial fishing", "NL", "shrimp and crab",
     "St. John's, Newfoundland, Canada"),
    ("Grand Bank",               "commercial fishing", "NL", "shrimp and crab",
     "Grand Bank, Newfoundland, Canada"),
    ("Bonavista",                "commercial fishing", "NL", "shrimp and crab",
     "Bonavista, Newfoundland, Canada"),
    ("Channel-Port aux Basques", "commercial fishing", "NL", "groundfish",
     "Channel-Port aux Basques, Newfoundland, Canada"),
    # Pacific Coast
    ("Prince Rupert",            "commercial fishing", "BC", "salmon and halibut",
     "Prince Rupert, British Columbia, Canada"),
    ("Ucluelet",                 "commercial fishing", "BC", "salmon and groundfish",
     "Ucluelet, British Columbia, Canada"),
    ("Campbell River",           "commercial fishing", "BC", "salmon",
     "Campbell River, British Columbia, Canada"),
    ("Port Hardy",               "commercial fishing", "BC", "salmon and herring",
     "Port Hardy, British Columbia, Canada"),
    ("Tofino",                   "commercial fishing", "BC", "crab and prawns",
     "Tofino, British Columbia, Canada"),
    # Freshwater
    ("Gimli",                    "freshwater fishing", "MB", "walleye and whitefish",
     "Gimli, Manitoba, Canada"),
    ("Selkirk",                  "freshwater fishing", "MB", "walleye and catfish",
     "Selkirk, Manitoba, Canada"),
    ("Port Dover",               "freshwater fishing", "ON", "perch and walleye",
     "Port Dover, Ontario, Canada"),
    ("Tobermory",                "freshwater fishing", "ON", "whitefish and trout",
     "Tobermory, Ontario, Canada"),
    ("La Ronge",                 "freshwater fishing", "SK", "walleye and northern pike",
     "La Ronge, Saskatchewan, Canada"),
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
    for name, typ, prov, species, query in PORTS:
        lat, lon = nominatim(query)
        if lat:
            rows.append({
                'name': name,
                'type': typ,
                'province': prov,
                'latitude': lat,
                'longitude': lon,
                'species': species,
            })
            print(f"  {name}: {lat}, {lon}")
        else:
            print(f"  WARNING: No result for {query}")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['name', 'type', 'province', 'latitude', 'longitude', 'species'])
        w.writeheader()
        w.writerows(rows)

    print(f"Written: {OUTPUT} ({len(rows)} rows)")


if __name__ == '__main__':
    main()
