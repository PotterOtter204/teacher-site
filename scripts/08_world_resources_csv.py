# -*- coding: utf-8 -*-
"""Generate world_resources.csv
Source: Nominatim geocoding of named resource sites.
For major global resource sites (mines, oil fields, agricultural regions, fisheries),
Nominatim/OpenStreetMap has entries for most named locations.
"""
import csv, pathlib, requests, time

OUTPUT = pathlib.Path(__file__).parent.parent / 'public' / 'geodata' / 'world_resources.csv'
NOM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {'User-Agent': 'GeoMapApp-teacher-site/1.0 (educational research)'}

# (name, country, resource_type, significance, nominatim_query)
SITES = [
    # --- Oil and Gas ---
    ("Ghawar field", "Saudi Arabia", "oil and gas",
     "World's largest conventional oil field",
     "Ghawar, Saudi Arabia"),
    ("Rumaila field", "Iraq", "oil and gas",
     "One of the world's largest oil fields",
     "Rumaila, Basra, Iraq"),
    ("Burgan field", "Kuwait", "oil and gas",
     "Second largest oil field in the world",
     "Burgan, Kuwait"),
    ("Upper Zakum", "United Arab Emirates", "oil and gas",
     "Major offshore oil field in Persian Gulf",
     "Abu Dhabi, United Arab Emirates"),
    ("Maracaibo Basin", "Venezuela", "oil and gas",
     "Heavy oil reserves among world's largest",
     "Maracaibo, Venezuela"),
    ("Niger Delta", "Nigeria", "oil and gas",
     "Major oil and gas producing region of Africa",
     "Port Harcourt, Nigeria"),
    ("Hassi Messaoud", "Algeria", "oil and gas",
     "Largest oil field in Africa",
     "Hassi Messaoud, Algeria"),
    ("Prudhoe Bay", "United States", "oil and gas",
     "Largest oil field ever found in North America",
     "Prudhoe Bay, Alaska, United States"),
    ("Permian Basin", "United States", "oil and gas",
     "Highest-producing oil and gas region in the US",
     "Midland, Texas, United States"),
    ("Samotlor field", "Russia", "oil and gas",
     "Largest oil field in Russia",
     "Nizhnevartovsk, Russia"),
    ("Kashagan field", "Kazakhstan", "oil and gas",
     "Largest oil discovery in the Caspian Sea region",
     "Atyrau, Kazakhstan"),
    ("North Sea", "United Kingdom", "oil and gas",
     "Key source of European oil and natural gas",
     "Aberdeen, Scotland, United Kingdom"),
    ("Vaca Muerta", "Argentina", "oil and gas",
     "Major shale oil and gas formation",
     "Neuquen, Argentina"),
    ("Campos Basin", "Brazil", "oil and gas",
     "Deep-water pre-salt oil reserves",
     "Campos, Rio de Janeiro, Brazil"),
    ("Alberta Oil Sands", "Canada", "oil and gas",
     "World's third largest proven oil reserves",
     "Fort McMurray, Alberta, Canada"),
    # --- Minerals ---
    ("Katanga Province", "Democratic Republic of the Congo", "minerals",
     "Produces 70% of world's cobalt supply",
     "Lubumbashi, Democratic Republic of the Congo"),
    ("Witwatersrand Basin", "South Africa", "minerals",
     "Historically richest gold deposit on Earth",
     "Johannesburg, South Africa"),
    ("Bushveld Complex", "South Africa", "minerals",
     "World's largest platinum and chromium reserves",
     "Rustenburg, South Africa"),
    ("Carajas", "Brazil", "minerals",
     "World's largest iron ore mine",
     "Carajas, Para, Brazil"),
    ("Pilbara region", "Australia", "minerals",
     "Largest iron ore exporting region on Earth",
     "Karratha, Western Australia, Australia"),
    ("Escondida", "Chile", "minerals",
     "World's largest copper mine by output",
     "Antofagasta, Chile"),
    ("Chuquicamata", "Chile", "minerals",
     "One of the largest open-pit copper mines",
     "Calama, Chile"),
    ("Salar de Atacama", "Chile", "minerals",
     "Largest lithium-producing region in the world",
     "Salar de Atacama, Chile"),
    ("Salar de Uyuni", "Bolivia", "minerals",
     "World's largest lithium carbonate reserve",
     "Uyuni, Bolivia"),
    ("Grasberg", "Indonesia", "minerals",
     "One of the world's largest gold and copper mines",
     "Timika, Papua, Indonesia"),
    ("Bayan Obo", "China", "minerals",
     "Largest rare earth element deposit in the world",
     "Baotou, Inner Mongolia, China"),
    ("Norilsk", "Russia", "minerals",
     "Major global producer of nickel and palladium",
     "Norilsk, Russia"),
    ("Morenci", "United States", "minerals",
     "Largest copper mine in North America",
     "Morenci, Arizona, United States"),
    ("Sudbury Basin", "Canada", "minerals",
     "One of the world's largest nickel deposits",
     "Sudbury, Ontario, Canada"),
    ("Olympic Dam", "Australia", "minerals",
     "Largest uranium deposit; major copper and gold mine",
     "Olympic Dam, South Australia, Australia"),
    ("Kalgoorlie", "Australia", "minerals",
     "One of the largest open-pit gold mines",
     "Kalgoorlie, Western Australia, Australia"),
    ("Jwaneng", "Botswana", "minerals",
     "Richest diamond mine in the world by value",
     "Jwaneng, Botswana"),
    ("Muruntau", "Uzbekistan", "minerals",
     "One of the largest open-pit gold mines in the world",
     "Muruntau, Uzbekistan"),
    ("Kiruna", "Sweden", "minerals",
     "Largest underground iron ore mine in the world",
     "Kiruna, Sweden"),
    # --- Agriculture ---
    ("US Corn Belt", "United States", "agriculture",
     "World's largest corn and soybean producing region",
     "Des Moines, Iowa, United States"),
    ("Canadian Prairies", "Canada", "agriculture",
     "Major global wheat and canola exporting region",
     "Regina, Saskatchewan, Canada"),
    ("Ukrainian Black Earth", "Ukraine", "agriculture",
     "One of the world's most fertile agricultural zones",
     "Poltava, Ukraine"),
    ("Punjab region", "India", "agriculture",
     "India's breadbasket for wheat and rice",
     "Ludhiana, Punjab, India"),
    ("Mato Grosso", "Brazil", "agriculture",
     "World's largest soybean producing state",
     "Cuiaba, Mato Grosso, Brazil"),
    ("Pampas", "Argentina", "agriculture",
     "Major beef and grain producing region",
     "Buenos Aires, Argentina"),
    ("Mekong Delta", "Vietnam", "agriculture",
     "Major rice exporting region of Southeast Asia",
     "Can Tho, Vietnam"),
    ("Nile Delta", "Egypt", "agriculture",
     "Agricultural heartland of North Africa",
     "Alexandria, Egypt"),
    ("Beauce region", "France", "agriculture",
     "Centre of European wheat production",
     "Chartres, France"),
    ("Java", "Indonesia", "agriculture",
     "Major rice producing island of Southeast Asia",
     "Yogyakarta, Indonesia"),
    ("Murray-Darling Basin", "Australia", "agriculture",
     "Australia's primary agricultural and irrigation region",
     "Mildura, Victoria, Australia"),
    ("North China Plain", "China", "agriculture",
     "China's wheat and corn belt",
     "Zhengzhou, Henan, China"),
    # --- Fisheries ---
    ("Grand Banks", "Canada", "fisheries",
     "Historically one of world's richest fishing grounds",
     "Grand Bank, Newfoundland, Canada"),
    ("North Sea fishery", "United Kingdom", "fisheries",
     "Major European fishery for cod and herring",
     "Aberdeen, Scotland, United Kingdom"),
    ("Peruvian upwelling zone", "Peru", "fisheries",
     "World's largest anchovy fishery",
     "Callao, Peru"),
    ("Sea of Japan", "Japan", "fisheries",
     "Major Pacific fishing ground for Japan and Korea",
     "Niigata, Japan"),
    ("Barents Sea", "Norway", "fisheries",
     "Important Arctic fishery for cod and capelin",
     "Tromso, Norway"),
    ("Gulf of Thailand", "Thailand", "fisheries",
     "Major Southeast Asian fishery",
     "Songkhla, Thailand"),
    ("Iceland shelf", "Iceland", "fisheries",
     "Productive cold-water fishery for cod and haddock",
     "Reykjavik, Iceland"),
    ("Namibian coast", "Namibia", "fisheries",
     "Productive upwelling fishery for hake and anchovy",
     "Walvis Bay, Namibia"),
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
    failed = []
    for name, country, res_type, significance, query in SITES:
        lat, lon = nominatim(query)
        if lat:
            rows.append({
                'name': name,
                'country': country,
                'resource_type': res_type,
                'latitude': lat,
                'longitude': lon,
                'significance': significance,
            })
            print(f"  {name}: {lat}, {lon}")
        else:
            print(f"  WARNING: No result for '{query}'")
            failed.append((name, country, res_type, significance, query))

    if failed:
        print(f"\n{len(failed)} sites failed geocoding:")
        for f in failed:
            print(f"  {f[0]}: {f[4]}")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['name', 'country', 'resource_type', 'latitude', 'longitude', 'significance'])
        w.writeheader()
        w.writerows(rows)

    print(f"\nWritten: {OUTPUT} ({len(rows)} rows)")
    from collections import Counter
    for t, c in sorted(Counter(r['resource_type'] for r in rows).items()):
        print(f"  {c:3d}x  {t}")


if __name__ == '__main__':
    main()
