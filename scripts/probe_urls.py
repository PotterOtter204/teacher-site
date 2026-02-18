"""
Probe all data source URLs to confirm what's downloadable and in what format.
"""
import requests
import json

session = requests.Session()
session.headers['User-Agent'] = 'Mozilla/5.0 (research; teacher-site geodata)'

def probe(label, url, method='HEAD'):
    try:
        r = session.request(method, url, timeout=20, allow_redirects=True)
        ct = r.headers.get('Content-Type', '')
        cl = r.headers.get('Content-Length', '?')
        print(f"[{r.status_code}] {label}")
        print(f"       URL: {r.url}")
        print(f"       Content-Type: {ct}  Size: {cl}")
    except Exception as e:
        print(f"[ERR] {label}: {e}")
    print()

# 1. AAFC ecozones GeoJSON (direct)
probe("AAFC Ecozones GeoJSON",
      "https://agriculture.canada.ca/atlas/data_donnees/nationalEcologicalFramework/data_donnees/geoJSON/ez/nef_ca_ter_ecozone_v2_2.geojson")

# 2. NRCan 900A Shapefile directory
probe("NRCan 900A SHP directory",
      "https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/900A_and_top_100/SHP/")

# 3. NRCan 900A GDB zip
probe("NRCan 900A GDB zip",
      "https://ftp.maps.canada.ca/pub/nrcan_rncan/Mining-industry_Industrie-miniere/900A_and_top_100/900A.gdb.zip")

# 4. NACEI power plants XLS
probe("NACEI Power Plants XLS",
      "https://ftp.maps.canada.ca/pub/nacei_cnaie/energy_infrastructure/PowerPlantsAllGE100MW_NorthAmerica_201708.xlsx")

# 5. NACEI power plants SHP zip
probe("NACEI Power Plants SHP zip",
      "https://ftp.maps.canada.ca/pub/nacei_cnaie/energy_infrastructure/PowerPlantsAllGE100MW_NorthAmerica_201708_SHP.zip")

# 6. USGS DOI redirect target
probe("USGS DDS-60 DOI",
      "https://doi.org/10.5066/P9RMSU2R")

# 7. USGS MRDS CSV download (all records)
probe("USGS MRDS CSV (world)",
      "https://mrdata.usgs.gov/mrds/mrds-csv.php?recno=")

# 8. USGS MRDS REST API - try a sample query
probe("USGS MRDS REST sample",
      "https://mrdata.usgs.gov/services/wfs/mrds?service=WFS&version=1.0.0&request=GetCapabilities")

# 9. DFO open data - search for commercial fisheries landings
probe("DFO CKAN search - fisheries",
      "https://open.canada.ca/data/api/action/package_search?q=commercial+fisheries+landings&fq=organization:dfo-mpo&rows=5",
      method='GET')
