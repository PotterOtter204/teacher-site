# -*- coding: utf-8 -*-
"""Inspect Natural Earth geography regions polygons."""
import requests, zipfile, io, shapefile, sys

session = requests.Session()
session.headers['User-Agent'] = 'GeoMapApp-teacher-site/1.0 (educational research)'

r = session.get('https://naciscdn.org/naturalearth/10m/physical/ne_10m_geography_regions_polys.zip', timeout=60)
with zipfile.ZipFile(io.BytesIO(r.content)) as z:
    with z.open('ne_10m_geography_regions_polys.shp') as shp, \
         z.open('ne_10m_geography_regions_polys.dbf') as dbf, \
         z.open('ne_10m_geography_regions_polys.shx') as shx:
        sf = shapefile.Reader(shp=shp, dbf=dbf, shx=shx, encoding='utf-8')
        fields = [f[0] for f in sf.fields[1:]]
        feature_classes = {}
        regions = set()
        all_records = []
        for sr in sf.shapeRecords():
            rec = dict(zip(fields, sr.record))
            fc = rec.get('FEATURECLA', '')
            name = rec.get('NAME', '')
            region = rec.get('REGION', '')
            feature_classes.setdefault(fc, []).append(name)
            regions.add(region)
            all_records.append(rec)

        print('FEATURECLA values and counts:')
        for fc, names in sorted(feature_classes.items()):
            print(f'  {fc}: {len(names)} features')

        print()
        print('REGION values:')
        for reg in sorted(regions):
            print(f'  {repr(reg)}')

        print()
        print('Features mentioning Shield/Basin/Craton/Lowland:')
        for rec in all_records:
            name = rec.get('NAME', '')
            fc = rec.get('FEATURECLA', '')
            if any(kw.lower() in name.lower() for kw in ['shield', 'basin', 'craton', 'lowland', 'plateau', 'plain', 'range', 'cordillera']):
                print(f'  FC={fc!r:30s} NAME={name!r}')
