# -*- coding: utf-8 -*-
"""Generate world_tectonic_and_basins.kml
Source: Natural Earth ne_10m_geography_regions_polys for available shields/basins.
Sedimentary basins (for oil/gas) are not well represented in Natural Earth; those
are constructed as simplified polygons from well-documented geographic descriptions.
"""
import io, pathlib, requests, zipfile, shapefile
from shapely.geometry import shape, Polygon, MultiPolygon
from shapely.ops import unary_union

OUTPUT = pathlib.Path(__file__).parent.parent / 'public' / 'geodata' / 'world_tectonic_and_basins.kml'
NE_URL = "https://naciscdn.org/naturalearth/10m/physical/ne_10m_geography_regions_polys.zip"
HEADERS = {'User-Agent': 'GeoMapApp-teacher-site/1.0 (educational research)'}

BASIN_COLOR = '7f22aa44'   # semi-transparent green for sedimentary basins
SHIELD_COLOR = '7f4444aa'  # semi-transparent dark red-brown for shields/cratons

# Natural Earth NAME -> (display_name, region_type, description)
NE_FEATURE_MAP = {
    'CANADIAN SHIELD': ('Canadian Shield', 'shield',
        "The Canadian Shield is ancient Precambrian rock forming the stable core of North America. "
        "It hosts major deposits of gold, nickel, diamonds, and uranium."),
    'GUIANA SHIELD': ('Guiana Shield', 'shield',
        "The Guiana Shield in northern South America is Precambrian bedrock hosting gold, diamonds, "
        "bauxite, and iron ore deposits."),
    # Amazon Basin is not in the spec; not included
}

# Shields/cratons to construct as simplified polygons (lon, lat coords)
CONSTRUCTED_SHIELDS = [
    ('Brazilian Shield', 'shield',
     "The Brazilian Shield in central and eastern Brazil hosts the world's largest iron ore deposits "
     "(Carajas) and significant gold, manganese, and bauxite resources.",
     [(-50, -5), (-35, -5), (-35, -25), (-55, -25), (-60, -15), (-50, -5)]),

    ('West African Craton', 'shield',
     "The West African Craton is ancient stable rock hosting gold deposits in Ghana and Mali, "
     "bauxite in Guinea, and iron ore in Mauritania.",
     [(-18, 10), (-10, 17), (-5, 23), (5, 23), (5, 10), (-5, 5), (-10, 8), (-18, 10)]),

    ('Congo Craton', 'shield',
     "The Congo Craton is Precambrian rock underlying central Africa, hosting major copper, cobalt, "
     "coltan, and diamond deposits in the Democratic Republic of Congo.",
     [(14, -5), (30, -5), (30, -15), (20, -20), (12, -15), (10, -5), (14, -5)]),

    ('Kaapvaal Craton', 'shield',
     "The Kaapvaal Craton in southern Africa hosts the Witwatersrand gold fields, Bushveld platinum "
     "and chromium deposits, and Kimberley diamond pipes.",
     [(22, -25), (32, -25), (32, -32), (22, -32), (18, -28), (22, -25)]),

    ('Australian Shield', 'shield',
     "The Australian Shield (Pilbara and Yilgarn cratons) in Western Australia hosts some of the "
     "world's largest iron ore, gold, and nickel deposits.",
     [(114, -22), (122, -22), (122, -30), (116, -35), (114, -28), (114, -22)]),

    ('Indian Shield', 'shield',
     "The Dharwar Craton of peninsular India is ancient bedrock hosting gold, iron ore, and "
     "manganese deposits. The Deccan Plateau is underlain by this stable shield region.",
     [(73, 8), (80, 8), (82, 15), (80, 20), (75, 20), (73, 15), (73, 8)]),
]

# Sedimentary basins (oil/gas focus) - constructed polygons
CONSTRUCTED_BASINS = [
    ('Western Canada Sedimentary Basin', 'basin',
     "The Western Canada Sedimentary Basin contains the Alberta oil sands (world's third largest "
     "oil reserve), conventional oil and gas, and major potash deposits in Saskatchewan.",
     [(-120, 57), (-122, 58), (-114, 60), (-110, 58), (-101, 55), (-101, 49),
      (-114, 49), (-116, 52), (-118, 55), (-120, 57)]),

    ('US Gulf Coast Basin', 'basin',
     "The Gulf Coast Basin is a major petroleum-producing region with major oil and natural gas "
     "fields onshore in Texas and Louisiana and offshore in the Gulf of Mexico.",
     [(-97, 29), (-90, 29), (-88, 30), (-85, 30), (-85, 28), (-90, 25),
      (-97, 26), (-97, 29)]),

    ('Permian Basin', 'basin',
     "The Permian Basin of west Texas and New Mexico is the highest-producing oil and gas region "
     "in the United States, a major driver of the US shale oil revolution.",
     [(-105, 31), (-100, 31), (-100, 34), (-104, 34), (-105, 33), (-105, 31)]),

    ('Venezuelan Orinoco Basin', 'basin',
     "The Orinoco Belt of Venezuela contains the world's largest proven oil reserves in the form "
     "of extra-heavy crude oil and bitumen.",
     [(-68, 6), (-60, 6), (-60, 8), (-64, 10), (-68, 9), (-68, 6)]),

    ('North Sea Basin', 'basin',
     "The North Sea Basin is a major European oil and natural gas producing region, shared among "
     "the United Kingdom, Norway, Denmark, and the Netherlands.",
     [(0, 51), (6, 51), (8, 55), (6, 58), (3, 58), (-2, 57), (0, 54), (0, 51)]),

    ('West Siberian Basin', 'basin',
     "The West Siberian Basin is one of the world's largest oil and gas producing regions, "
     "containing Russia's major fields including Samotlor.",
     [(59, 55), (75, 55), (80, 62), (80, 70), (70, 72), (60, 68), (55, 62),
      (57, 58), (59, 55)]),

    ('Persian Gulf Basin', 'basin',
     "The Persian Gulf Basin is the world's largest petroleum-bearing sedimentary basin, "
     "containing roughly half of the world's proven oil reserves.",
     [(36, 22), (50, 22), (58, 24), (58, 30), (50, 32), (42, 32), (36, 28), (36, 22)]),

    ('Niger Delta Basin', 'basin',
     "The Niger Delta Basin is West Africa's main oil and gas producing region, with reserves "
     "that have made Nigeria one of Africa's largest petroleum exporters.",
     [(3, 3), (9, 3), (9, 6), (6, 8), (3, 7), (3, 3)]),

    ('North Africa Saharan Basins', 'basin',
     "The Saharan basins of Libya and Algeria contain major oil and gas fields. Hassi Messaoud "
     "in Algeria is the largest oil field in Africa.",
     [(5, 25), (25, 25), (25, 30), (20, 33), (10, 33), (3, 30), (5, 25)]),

    ('South China Sea Basin', 'basin',
     "The South China Sea and Malay Basin contain significant offshore oil and gas reserves "
     "shared among Vietnam, Malaysia, Brunei, and the Philippines.",
     [(100, 1), (110, 1), (118, 7), (115, 12), (108, 15), (103, 10), (100, 6), (100, 1)]),
]


def polygon_to_kml(geom, precision=2):
    def ring_to_kml(coords):
        return ' '.join(f'{x:.{precision}f},{y:.{precision}f},0' for x, y in coords)

    if geom.geom_type == 'Polygon':
        polys = [geom]
    elif geom.geom_type == 'MultiPolygon':
        polys = list(geom.geoms)
    else:
        return ''

    parts = []
    for poly in polys:
        outer = ring_to_kml(poly.exterior.coords)
        parts.append(f"""      <Polygon>
        <outerBoundaryIs><LinearRing><coordinates>{outer}</coordinates></LinearRing></outerBoundaryIs>
      </Polygon>""")

    return f"    <MultiGeometry>\n{''.join(parts)}\n    </MultiGeometry>"


def main():
    # Download Natural Earth
    print("Downloading Natural Earth geography regions...")
    r = requests.get(NE_URL, headers=HEADERS, timeout=120)
    r.raise_for_status()
    print(f"  Downloaded: {len(r.content):,} bytes")

    ne_geoms = {}  # display_name -> geom
    ne_info = {}   # display_name -> (type, description)

    with zipfile.ZipFile(io.BytesIO(r.content)) as z:
        shp_name = next(n for n in z.namelist() if n.endswith('.shp'))
        dbf_name = shp_name.replace('.shp', '.dbf')
        shx_name = shp_name.replace('.shp', '.shx')
        with z.open(shp_name) as shp, z.open(dbf_name) as dbf, z.open(shx_name) as shx:
            sf = shapefile.Reader(shp=shp, dbf=dbf, shx=shx, encoding='utf-8')
            fields = [f[0] for f in sf.fields[1:]]
            for sr in sf.shapeRecords():
                rec = dict(zip(fields, sr.record))
                name_upper = str(rec.get('NAME', '') or '').upper().strip()
                if name_upper in NE_FEATURE_MAP:
                    display, rtype, desc = NE_FEATURE_MAP[name_upper]
                    geom = shape(sr.shape.__geo_interface__)
                    if not geom.is_valid:
                        geom = geom.buffer(0)
                    if display in ne_geoms:
                        ne_geoms[display] = unary_union([ne_geoms[display], geom])
                    else:
                        ne_geoms[display] = geom
                        ne_info[display] = (rtype, desc)
                    print(f"  Found NE: {rec.get('NAME')}")

    styles = []
    placemarks = []

    # Add basin style and shield style
    styles.append(f"""  <Style id="basin">
    <LineStyle><color>ff333333</color><width>1</width></LineStyle>
    <PolyStyle><color>{BASIN_COLOR}</color></PolyStyle>
  </Style>""")
    styles.append(f"""  <Style id="shield">
    <LineStyle><color>ff333333</color><width>1</width></LineStyle>
    <PolyStyle><color>{SHIELD_COLOR}</color></PolyStyle>
  </Style>""")

    def add_placemark(name, rtype, desc, geom):
        geom_simplified = geom.simplify(0.15, preserve_topology=True)
        desc_escaped = desc.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        geom_kml = polygon_to_kml(geom_simplified)
        placemarks.append(f"""  <Placemark>
    <name>{name}</name>
    <description>{desc_escaped}</description>
    <styleUrl>#{rtype}</styleUrl>
{geom_kml}
  </Placemark>""")
        print(f"  Added: {name} ({rtype})")

    # Add Natural Earth features
    for display, (rtype, desc) in ne_info.items():
        add_placemark(display, rtype, desc, ne_geoms[display])

    # Add constructed shields
    for name, rtype, desc, coords in CONSTRUCTED_SHIELDS:
        if name not in ne_geoms:
            geom = Polygon(coords)
            add_placemark(name, rtype, desc, geom)

    # Add constructed basins
    for name, rtype, desc, coords in CONSTRUCTED_BASINS:
        geom = Polygon(coords)
        add_placemark(name, rtype, desc, geom)

    kml = f"""<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>World Tectonic Regions and Sedimentary Basins</name>
    <description>Major global sedimentary basins (green) and shield/craton regions (red-brown). Source: Natural Earth ne_10m_geography_regions_polys for shields where available; sedimentary basins are simplified schematic polygons for educational use.</description>
{chr(10).join(styles)}
{chr(10).join(placemarks)}
  </Document>
</kml>"""

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(kml, encoding='utf-8')
    print(f"Written: {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == '__main__':
    main()
