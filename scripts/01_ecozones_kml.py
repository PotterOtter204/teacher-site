# -*- coding: utf-8 -*-
"""
Generate canada_ecozones.kml
Source: AAFC National Ecological Framework v2.2 GeoJSON
  https://agriculture.canada.ca/atlas/data_donnees/nationalEcologicalFramework/data_donnees/geoJSON/ez/nef_ca_ter_ecozone_v2_2.geojson
Dissolves 15 NRCan ecozones into 6 spec categories using shapely.
"""
import json, pathlib, requests
from shapely.geometry import shape, mapping
from shapely.ops import unary_union

OUTPUT_DIR = pathlib.Path(__file__).parent.parent / 'public' / 'geodata'
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

AAFC_URL = ("https://agriculture.canada.ca/atlas/data_donnees/"
            "nationalEcologicalFramework/data_donnees/geoJSON/ez/"
            "nef_ca_ter_ecozone_v2_2.geojson")

# 15 NRCan ecozones → 6 spec categories
CATEGORY_MAP = {
    'Boreal Shield':        'Boreal Forest',
    'Boreal Plains':        'Boreal Forest',
    'Taiga Plains':         'Boreal Forest',
    'Taiga Shield':         'Boreal Forest',
    'Taiga Cordillera':     'Boreal Forest',
    'Mixedwood Plains':     'Temperate / Mixed Forest',
    'Atlantic Maritime':    'Temperate / Mixed Forest',
    'Prairies':             'Prairies / Grasslands',
    'Northern Arctic':      'Tundra / Arctic',
    'Southern Arctic':      'Tundra / Arctic',
    'Arctic Cordillera':    'Tundra / Arctic',
    'Hudson Plains':        'Tundra / Arctic',
    'Montane Cordillera':   'Montane / Cordilleran',
    'Boreal Cordillera':    'Montane / Cordilleran',
    'Pacific Maritime':     'Atlantic / Pacific Maritime',
}

CATEGORIES = {
    'Boreal Forest': {
        'color': '7f336633',
        'description': (
            "Canada's boreal forest is the largest intact forest ecosystem on Earth, "
            "stretching across the country in a wide belt. The cold winters and short "
            "growing seasons support spruce, pine, fir, and larch. This zone is the "
            "foundation of Canada's forestry industry and contains vast freshwater "
            "systems that support inland fisheries and hydroelectric generation."
        ),
    },
    'Temperate / Mixed Forest': {
        'color': '7f44aa66',
        'description': (
            "The temperate and mixed forest zone has milder climates and richer soils "
            "than the boreal. It supports a wider variety of tree species including "
            "maple, oak, birch, and cedar. This zone overlaps with Canada's most "
            "densely populated areas and includes productive agricultural land in "
            "the St. Lawrence and Great Lakes lowlands."
        ),
    },
    'Prairies / Grasslands': {
        'color': '7f44ccee',
        'description': (
            "The prairie grasslands have deep, fertile soils developed under thousands "
            "of years of grass growth. The semi-arid to sub-humid climate and flat "
            "terrain make this Canada's agricultural heartland — the primary region "
            "for wheat, canola, barley, and cattle ranching. Beneath the surface, the "
            "soils overlie the sedimentary basin's potash and petroleum deposits."
        ),
    },
    'Tundra / Arctic': {
        'color': '7feeeeee',
        'description': (
            "The tundra is a treeless landscape with permafrost, extreme cold, and very "
            "short growing seasons. Vegetation is limited to mosses, lichens, and low "
            "shrubs. Wildlife includes caribou, muskox, and migratory birds. Human "
            "population is sparse. Resource development is limited by climate and "
            "remoteness, though mineral and fossil fuel potential exists."
        ),
    },
    'Montane / Cordilleran': {
        'color': '7f668844',
        'description': (
            "The mountain ecosystems of BC and Yukon vary dramatically with elevation "
            "— from valley-bottom grasslands and forests to alpine tundra. The heavy "
            "precipitation on western slopes supports dense forests important for BC's "
            "forestry industry. Mountain rivers provide major hydroelectric potential. "
            "The varied terrain creates diverse habitats for wildlife."
        ),
    },
    'Atlantic / Pacific Maritime': {
        'color': '7f884422',
        'description': (
            "Canada's maritime zones are shaped by the ocean. The Atlantic coast "
            "supports one of the world's historically richest fishing grounds — cod, "
            "lobster, crab, shrimp, and scallops (though cod stocks collapsed in the "
            "1990s from overfishing). The Pacific coast supports salmon, halibut, and "
            "herring fisheries, plus the temperate rainforest. Both coasts depend on "
            "ocean currents, water temperature, and coastal geography."
        ),
    },
}

def coords_to_kml(coords, precision=2):
    """Convert a coordinate ring to KML coordinate string."""
    return ' '.join(f'{x:.{precision}f},{y:.{precision}f},0' for x, y in coords)

def filter_small_polys(geom, min_area_abs=0.3, max_polys=12):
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
    """Convert a shapely Polygon or MultiPolygon to KML geometry XML."""
    if geom.geom_type == 'Polygon':
        polys = [geom]
    elif geom.geom_type == 'MultiPolygon':
        polys = list(geom.geoms)
    else:
        return ''

    parts = []
    for poly in polys:
        outer = coords_to_kml(poly.exterior.coords, precision)
        parts.append(f"""        <Polygon>
          <outerBoundaryIs><LinearRing><coordinates>{outer}</coordinates></LinearRing></outerBoundaryIs>
        </Polygon>""")
    if len(parts) == 1:
        return parts[0].strip()
    return f"""      <MultiGeometry>\n{''.join(parts)}\n      </MultiGeometry>"""

def main():
    print("Downloading AAFC ecozone GeoJSON...")
    r = requests.get(AAFC_URL, timeout=120,
                     headers={'User-Agent': 'GeoMapApp-teacher-site/1.0 (educational research)'})
    r.raise_for_status()
    geojson = r.json()
    print(f"  Downloaded: {len(geojson['features'])} features")

    # Group features by category
    category_geoms = {cat: [] for cat in CATEGORIES}
    for feat in geojson['features']:
        name = feat['properties'].get('ECOZONE_NAME_EN', '')
        cat = CATEGORY_MAP.get(name)
        if cat:
            geom = shape(feat['geometry'])
            if geom.is_valid:
                category_geoms[cat].append(geom)
            else:
                category_geoms[cat].append(geom.buffer(0))
        else:
            print(f"  WARNING: unmapped ecozone: {name!r}")

    # Build KML
    styles = []
    placemarks = []
    for cat_name, info in CATEGORIES.items():
        style_id = cat_name.lower().replace(' ', '_').replace('/', '_')
        color = info['color']
        styles.append(f"""  <Style id="{style_id}">
    <LineStyle><color>ff333333</color><width>1</width></LineStyle>
    <PolyStyle><color>{color}</color></PolyStyle>
  </Style>""")

        geoms = category_geoms.get(cat_name, [])
        if not geoms:
            print(f"  WARNING: no geometries for {cat_name}")
            continue

        print(f"  Dissolving {len(geoms)} features -> {cat_name}")
        dissolved = unary_union(geoms)
        # Filter out tiny island components, then simplify aggressively
        filtered = filter_small_polys(dissolved, min_area_abs=0.3, max_polys=12)
        simplified = filtered.simplify(0.15, preserve_topology=True)

        geometry_kml = polygon_to_kml(simplified)
        desc = info['description'].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

        placemarks.append(f"""  <Placemark>
    <name>{cat_name}</name>
    <description>{desc}</description>
    <styleUrl>#{style_id}</styleUrl>
    {geometry_kml}
  </Placemark>""")

    kml_content = f"""<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Canada Ecozones</name>
    <description>Canada ecological zones grouped into 6 categories. Source: Agriculture and Agri-Food Canada, National Ecological Framework v2.2.</description>
{chr(10).join(styles)}
{chr(10).join(placemarks)}
  </Document>
</kml>"""

    out_path = OUTPUT_DIR / 'canada_ecozones.kml'
    out_path.write_text(kml_content, encoding='utf-8')
    print(f"Written: {out_path} ({out_path.stat().st_size:,} bytes)")

if __name__ == '__main__':
    main()
