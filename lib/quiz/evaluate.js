import * as turf from '@turf/turf';

/**
 * Evaluate a click against a quiz item.
 * Returns { correct: boolean, distanceKm?: number }
 */
export function evaluateClick(item, latlng, geodata) {
  const clickedPoint = turf.point([latlng.lng, latlng.lat]);

  if (item.type === 'province' || item.type === 'water') {
    const feature = findGeoJsonFeature(geodata, item.geojsonKey);
    if (!feature) return { correct: false };
    const correct = turf.booleanPointInPolygon(clickedPoint, feature);
    return { correct };
  }

  if (item.type === 'river') {
    const feature = findGeoJsonFeature(geodata, item.geojsonKey);
    if (!feature) return { correct: false };
    const line = feature.geometry.type === 'MultiLineString'
      ? turf.multiLineString(feature.geometry.coordinates)
      : turf.lineString(feature.geometry.coordinates);
    const nearest = turf.nearestPointOnLine(line, clickedPoint);
    const distanceKm = nearest.properties.dist;
    return { correct: distanceKm <= item.toleranceKm, distanceKm };
  }

  if (item.type === 'point') {
    const target = turf.point([item.coordinates[1], item.coordinates[0]]);
    const distanceKm = turf.distance(clickedPoint, target);
    return { correct: distanceKm <= item.toleranceKm, distanceKm };
  }

  return { correct: false };
}

function findGeoJsonFeature(geodata, name) {
  for (const dataset of Object.values(geodata)) {
    if (!dataset || !dataset.features) continue;
    const feat = dataset.features.find(
      (f) => f.properties && f.properties.name === name
    );
    if (feat) return feat;
  }
  return null;
}

/**
 * Find which named region was clicked (for incorrect feedback).
 */
export function findClickedRegion(latlng, geodata) {
  const clickedPoint = turf.point([latlng.lng, latlng.lat]);
  for (const dataset of Object.values(geodata)) {
    if (!dataset || !dataset.features) continue;
    for (const feat of dataset.features) {
      if (!feat.properties?.name) continue;
      try {
        if (
          (feat.geometry.type === 'Polygon' || feat.geometry.type === 'MultiPolygon') &&
          turf.booleanPointInPolygon(clickedPoint, feat)
        ) {
          return feat.properties.name;
        }
      } catch {
        // skip invalid geometries
      }
    }
  }
  return null;
}
