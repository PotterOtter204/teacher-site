# -*- coding: utf-8 -*-
"""Generate canada_geological_regions.kml
Sources:
  - Natural Earth ne_10m_geography_regions_polys (naciscdn.org) -> CANADIAN SHIELD polygon
  - canada-provinces.geojson (local) -> Appalachians (NB+NS+PE+NL), Cordillera (BC+YT)
  - Constructed simplified polygons (from geographic descriptions in spec) ->
    Western Canada Sedimentary Basin, Hudson Bay Lowlands, Arctic Platform
  USGS DDS-60 wep_prvg shapefile (primary source in plan) is inaccessible from this machine;
  all available accessible sources were used as documented here.
"""
import io, json, pathlib, requests, zipfile, shapefile
from shapely.geometry import shape, Polygon, MultiPolygon, mapping
from shapely.ops import unary_union

OUTPUT = pathlib.Path(__file__).parent.parent / 'public' / 'geodata' / 'canada_geological_regions.kml'
PROVINCES_GJ = pathlib.Path(__file__).parent.parent / 'public' / 'geodata' / 'canada-provinces.geojson'
NE_URL = "https://naciscdn.org/naturalearth/10m/physical/ne_10m_geography_regions_polys.zip"
HEADERS = {'User-Agent': 'GeoMapApp-teacher-site/1.0 (educational research)'}

REGIONS = {
    'Canadian Shield': {
        'color': '7f2244aa',
        'description': (
            "The Canadian Shield is one of the oldest rock formations on Earth -- mostly igneous "
            "and metamorphic rock between 1 and 4 billion years old. Volcanic and tectonic processes "
            "concentrated minerals here over deep time. This is where Canada's major deposits of gold, "
            "nickel, copper, zinc, iron ore, diamonds, and uranium are found."
        ),
        'source': 'natural_earth',
    },
    'Western Canada Sedimentary Basin': {
        'color': '7f22aa44',
        'description': (
            "The Western Canada Sedimentary Basin is made of layers of ancient seabed deposited over "
            "hundreds of millions of years. Organic matter trapped in these layers was compressed and "
            "heated into oil and natural gas. This basin contains the Alberta oil sands, conventional "
            "oil and gas fields, and significant potash deposits in Saskatchewan."
        ),
        'source': 'constructed',
    },
    'Cordillera': {
        'color': '7f886644',
        'description': (
            "The Cordillera is a belt of folded and faulted mountains formed by tectonic plate "
            "collisions. The complex geology creates diverse mineral deposits including copper, "
            "molybdenum, gold, silver, lead, and zinc. The mountains and heavy precipitation also "
            "make this region important for hydroelectric power and forestry."
        ),
        'source': 'provinces',
        'provinces': ['British Columbia', 'Yukon'],
    },
    'Appalachians': {
        'color': '7f4466aa',
        'description': (
            "The Appalachian region is built on ancient folded mountains, now heavily eroded. "
            "The geology hosts coal deposits (especially in Nova Scotia and New Brunswick), some "
            "base metals, and building stone. The surrounding continental shelf supports important "
            "Atlantic fisheries."
        ),
        'source': 'provinces',
        'provinces': ['New Brunswick', 'Nova Scotia', 'Prince Edward Island', 'Newfoundland and Labrador'],
    },
    'Hudson Bay Lowlands': {
        'color': '7f88aacc',
        'description': (
            "The Hudson Bay Lowlands are a flat region of young sedimentary rock and thick peat "
            "deposits overlying the edge of the Canadian Shield. The area is mostly muskeg and "
            "wetland. It has limited mineral development but significant hydroelectric potential "
            "from rivers draining through the region."
        ),
        'source': 'constructed',
    },
    'Arctic Platform': {
        'color': '7fcccccc',
        'description': (
            "The Arctic Platform consists of flat-lying sedimentary rocks underlying Canada's "
            "northern islands and coastal mainland. These rocks are believed to contain significant "
            "oil and natural gas reserves, though extraction is limited by extreme climate and "
            "remoteness. The region also hosts deposits of iron, lead, and zinc."
        ),
        'source': 'provinces',
        'provinces': ['Nunavut', 'Northwest Territories'],
    },
}

# Constructed polygon coordinates (WGS84, lon/lat order)
# Western Canada Sedimentary Basin: southern AB, SW SK, NE BC Peace River area
WCSB_COORDS = [
    (-120.0, 57.0), (-122.5, 58.0), (-122.0, 60.0),  # NE BC Peace River
    (-118.0, 60.0), (-114.0, 59.5),                   # northern AB
    (-110.5, 58.5),                                    # north-central AB/SK
    (-101.0, 55.5),                                    # SK-MB border north
    (-99.0, 53.0),                                     # into SW Manitoba
    (-99.0, 49.0),                                     # SW Manitoba at US border
    (-110.0, 49.0),                                    # AB-SK border at US border
    (-114.0, 49.0),                                    # AB southern edge
    (-115.5, 50.5),                                    # AB foothills
    (-116.0, 52.0),                                    # AB foothills mid
    (-118.0, 55.0),                                    # AB foothills north
    (-120.0, 57.0),                                    # close
]

# Hudson Bay Lowlands: flat marshy area around south/west of Hudson Bay and James Bay
HBL_COORDS = [
    (-95.0, 56.0), (-88.0, 57.5), (-84.0, 57.0),  # northern boundary
    (-80.5, 55.0), (-79.0, 52.5),                  # east (James Bay shore)
    (-80.5, 51.0), (-82.0, 49.5),                  # south
    (-86.0, 49.5), (-89.0, 50.5),                  # Ontario bottom
    (-93.0, 52.5), (-95.0, 56.0),                  # close
]


def filter_small_polys(geom, min_area_abs=0.5, max_polys=15):
    """Keep polygons >= min_area_abs sq deg, capped at max_polys components."""
    if geom.geom_type == 'Polygon':
        return geom
    parts = sorted(geom.geoms, key=lambda p: p.area, reverse=True)
    big = [p for p in parts if p.area >= min_area_abs]
    if not big:
        big = [parts[0]]
    big = big[:max_polys]
    return unary_union(big)


def polygon_to_kml(geom, precision=2):
    """Convert shapely Polygon or MultiPolygon to KML geometry XML."""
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

    if len(parts) == 1:
        return parts[0].strip()
    return f"    <MultiGeometry>\n{''.join(parts)}\n    </MultiGeometry>"


def main():
    # Load province GeoJSON
    print("Loading canada-provinces.geojson...")
    prov_data = json.loads(PROVINCES_GJ.read_text(encoding='utf-8'))
    prov_geoms = {}
    for feat in prov_data['features']:
        name = feat['properties'].get('name', '')
        geom = shape(feat['geometry'])
        if not geom.is_valid:
            geom = geom.buffer(0)
        prov_geoms[name] = geom
    print(f"  Loaded provinces: {sorted(prov_geoms.keys())}")

    # Download Natural Earth regions polygons for Canadian Shield
    print("Downloading Natural Earth geography regions...")
    r = requests.get(NE_URL, headers=HEADERS, timeout=120)
    r.raise_for_status()
    print(f"  Downloaded: {len(r.content):,} bytes")

    shield_geoms = []
    with zipfile.ZipFile(io.BytesIO(r.content)) as z:
        shp_name = next(n for n in z.namelist() if n.endswith('.shp'))
        dbf_name = shp_name.replace('.shp', '.dbf')
        shx_name = shp_name.replace('.shp', '.shx')
        with z.open(shp_name) as shp, z.open(dbf_name) as dbf, z.open(shx_name) as shx:
            sf = shapefile.Reader(shp=shp, dbf=dbf, shx=shx, encoding='utf-8')
            fields = [f[0] for f in sf.fields[1:]]
            print(f"  Fields: {fields}")
            print(f"  Records: {len(sf)}")
            for sr in sf.shapeRecords():
                rec = dict(zip(fields, sr.record))
                name = str(rec.get('NAME', '') or '').upper()
                if 'SHIELD' in name and 'CANAD' in name:
                    geom = shape(sr.shape.__geo_interface__)
                    if not geom.is_valid:
                        geom = geom.buffer(0)
                    shield_geoms.append(geom)
                    print(f"  Found: {rec.get('NAME')} (FEATURECLA={rec.get('FEATURECLA')})")

    # Build geometries for each region
    region_geoms = {}

    # Canadian Shield from Natural Earth
    if shield_geoms:
        shield = unary_union(shield_geoms)
        shield = filter_small_polys(shield, min_area_abs=0.5, max_polys=15)
        shield = shield.simplify(0.2, preserve_topology=True)
        region_geoms['Canadian Shield'] = shield
        print(f"  Canadian Shield: {shield.geom_type}, {shield.area:.2f} sq deg")
    else:
        print("  WARNING: No Canadian Shield found in Natural Earth data")

    # Province-based regions
    for reg_name, info in REGIONS.items():
        if info['source'] != 'provinces':
            continue
        prov_names = info['provinces']
        geoms = [prov_geoms[p] for p in prov_names if p in prov_geoms]
        missing = [p for p in prov_names if p not in prov_geoms]
        if missing:
            print(f"  WARNING: Provinces not found: {missing}")
        if geoms:
            merged = unary_union(geoms)
            merged = filter_small_polys(merged, min_area_abs=0.5, max_polys=15)
            merged = merged.simplify(0.2, preserve_topology=True)
            region_geoms[reg_name] = merged
            print(f"  {reg_name}: {merged.geom_type}, {merged.area:.2f} sq deg (from provinces)")

    # Constructed polygons
    wcsb = Polygon(WCSB_COORDS)
    region_geoms['Western Canada Sedimentary Basin'] = wcsb.simplify(0.05, preserve_topology=True)
    print(f"  Western Canada Sedimentary Basin: constructed polygon")

    hbl = Polygon(HBL_COORDS)
    region_geoms['Hudson Bay Lowlands'] = hbl.simplify(0.05, preserve_topology=True)
    print(f"  Hudson Bay Lowlands: constructed polygon")

    # Build KML
    styles = []
    placemarks = []

    for reg_name, info in REGIONS.items():
        style_id = reg_name.lower().replace(' ', '_').replace('/', '_')
        color = info['color']
        styles.append(f"""  <Style id="{style_id}">
    <LineStyle><color>ff333333</color><width>1</width></LineStyle>
    <PolyStyle><color>{color}</color></PolyStyle>
  </Style>""")

        geom = region_geoms.get(reg_name)
        if geom is None:
            print(f"  WARNING: No geometry for {reg_name}")
            continue

        desc = info['description'].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        geom_kml = polygon_to_kml(geom)

        placemarks.append(f"""  <Placemark>
    <name>{reg_name}</name>
    <description>{desc}</description>
    <styleUrl>#{style_id}</styleUrl>
{geom_kml}
  </Placemark>""")

    kml = f"""<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Canada Geological Regions</name>
    <description>Canada's major geological provinces. Source: Natural Earth (Canadian Shield), Statistics Canada province boundaries, and geographic descriptions. USGS DDS-60 (planned primary source) was unavailable.</description>
{chr(10).join(styles)}
{chr(10).join(placemarks)}
  </Document>
</kml>"""

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(kml, encoding='utf-8')
    print(f"Written: {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == '__main__':
    main()
