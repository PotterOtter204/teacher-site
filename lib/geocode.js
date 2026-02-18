export async function geocodeQuery(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
  const res = await fetch(url, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'GeoMapApp/1.0' },
  });
  const data = await res.json();
  if (!data.length) return null;
  const first = data[0];
  return {
    lat: parseFloat(first.lat),
    lng: parseFloat(first.lon),
    name: first.display_name,
    shortName: first.name || first.display_name.split(',')[0].trim(),
  };
}
