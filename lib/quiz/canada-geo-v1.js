// Quiz definition for Canada Geography v1
// 36 items: provinces, territories, capital cities, bodies of water

export const QUIZ_ID = 'canada-geo-v1';
export const QUIZ_TITLE = 'Canada Geography';

// Item types:
// 'province' - click inside province GeoJSON polygon
// 'water'    - click inside water body GeoJSON polygon
// 'point'    - click within toleranceKm of coordinates

export const quizItems = [
  // Bodies of water
  { id: 'pacific-ocean',   name: 'Pacific Ocean',   type: 'water',    geojsonKey: 'Pacific Ocean',   toleranceKm: 0 },
  { id: 'atlantic-ocean',  name: 'Atlantic Ocean',  type: 'water',    geojsonKey: 'Atlantic Ocean',  toleranceKm: 0 },
  { id: 'arctic-ocean',    name: 'Arctic Ocean',    type: 'water',    geojsonKey: 'Arctic Ocean',    toleranceKm: 0 },
  { id: 'hudson-bay',      name: 'Hudson Bay',      type: 'water',    geojsonKey: 'Hudson Bay',      toleranceKm: 0 },
  { id: 'lake-superior',   name: 'Lake Superior',   type: 'water',    geojsonKey: 'Lake Superior',   toleranceKm: 0 },
  { id: 'lake-michigan',   name: 'Lake Michigan',   type: 'water',    geojsonKey: 'Lake Michigan',   toleranceKm: 0 },
  { id: 'lake-huron',      name: 'Lake Huron',      type: 'water',    geojsonKey: 'Lake Huron',      toleranceKm: 0 },
  { id: 'lake-erie',       name: 'Lake Erie',       type: 'water',    geojsonKey: 'Lake Erie',       toleranceKm: 0 },
  { id: 'lake-ontario',    name: 'Lake Ontario',    type: 'water',    geojsonKey: 'Lake Ontario',    toleranceKm: 0 },

  // Provinces & Territories
  { id: 'bc', name: 'British Columbia', type: 'province', geojsonKey: 'British Columbia', toleranceKm: 0 },
  { id: 'ab', name: 'Alberta',          type: 'province', geojsonKey: 'Alberta',          toleranceKm: 0 },
  { id: 'sk', name: 'Saskatchewan',     type: 'province', geojsonKey: 'Saskatchewan',     toleranceKm: 0 },
  { id: 'mb', name: 'Manitoba',         type: 'province', geojsonKey: 'Manitoba',         toleranceKm: 0 },
  { id: 'on', name: 'Ontario',          type: 'province', geojsonKey: 'Ontario',          toleranceKm: 0 },
  { id: 'qc', name: 'Quebec',           type: 'province', geojsonKey: 'Quebec',           toleranceKm: 0 },
  { id: 'nb', name: 'New Brunswick',    type: 'province', geojsonKey: 'New Brunswick',    toleranceKm: 0 },
  { id: 'ns', name: 'Nova Scotia',      type: 'province', geojsonKey: 'Nova Scotia',      toleranceKm: 0 },
  { id: 'pe', name: 'Prince Edward Island', type: 'province', geojsonKey: 'Prince Edward Island', toleranceKm: 0 },
  { id: 'nl', name: 'Newfoundland and Labrador', type: 'province', geojsonKey: 'Newfoundland and Labrador', toleranceKm: 0 },
  { id: 'yt', name: 'Yukon',            type: 'province', geojsonKey: 'Yukon',            toleranceKm: 0 },
  { id: 'nt', name: 'Northwest Territories', type: 'province', geojsonKey: 'Northwest Territories', toleranceKm: 0 },
  { id: 'nu', name: 'Nunavut',          type: 'province', geojsonKey: 'Nunavut',          toleranceKm: 0 },

  // Capital cities (toleranceKm: 100 — generous for high school students)
  { id: 'victoria',       name: 'Victoria',       type: 'point', coordinates: [48.43, -123.37], toleranceKm: 100 },
  { id: 'edmonton',       name: 'Edmonton',       type: 'point', coordinates: [53.55, -113.47], toleranceKm: 100 },
  { id: 'regina',         name: 'Regina',         type: 'point', coordinates: [50.45, -104.62], toleranceKm: 100 },
  { id: 'winnipeg',       name: 'Winnipeg',       type: 'point', coordinates: [49.90, -97.14],  toleranceKm: 100 },
  { id: 'toronto',        name: 'Toronto',        type: 'point', coordinates: [43.70, -79.42],  toleranceKm: 100 },
  { id: 'ottawa',         name: 'Ottawa',         type: 'point', coordinates: [45.42, -75.70],  toleranceKm: 100 },
  { id: 'quebec-city',    name: 'Quebec City',    type: 'point', coordinates: [46.81, -71.21],  toleranceKm: 100 },
  { id: 'fredericton',    name: 'Fredericton',    type: 'point', coordinates: [45.97, -66.64],  toleranceKm: 100 },
  { id: 'halifax',        name: 'Halifax',        type: 'point', coordinates: [44.65, -63.58],  toleranceKm: 100 },
  { id: 'charlottetown',  name: 'Charlottetown',  type: 'point', coordinates: [46.24, -63.13],  toleranceKm: 100 },
  { id: 'st-johns',       name: "St. John's",     type: 'point', coordinates: [47.56, -52.71],  toleranceKm: 100 },
  { id: 'whitehorse',     name: 'Whitehorse',     type: 'point', coordinates: [60.72, -135.05], toleranceKm: 100 },
  { id: 'yellowknife',    name: 'Yellowknife',    type: 'point', coordinates: [62.45, -114.38], toleranceKm: 100 },
  { id: 'iqaluit',        name: 'Iqaluit',        type: 'point', coordinates: [63.75, -68.52],  toleranceKm: 100 },
];
