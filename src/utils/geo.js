/**
 * Utilidades geográficas para búsquedas por radio
 * Sin necesidad de PostGIS
 */

/**
 * Calcular distancia entre dos coordenadas usando la fórmula Haversine
 * @param {number} lat1 - Latitud punto 1
 * @param {number} lon1 - Longitud punto 1
 * @param {number} lat2 - Latitud punto 2
 * @param {number} lon2 - Longitud punto 2
 * @returns {number} Distancia en metros
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Radio de la Tierra en metros

  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distancia en metros

  return distance;
};

/**
 * Validar que las coordenadas estén en rangos válidos
 * @param {number} lat - Latitud
 * @param {number} lng - Longitud
 * @returns {boolean} True si son válidas
 */
const isValidCoordinates = (lat, lng) => {
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);

  if (isNaN(latitude) || isNaN(longitude)) {
    return false;
  }

  return latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
};

/**
 * Obtener bounding box para un radio (aproximado)
 * Útil para pre-filtrar antes de calcular distancia exacta
 * @param {number} lat - Latitud centro
 * @param {number} lng - Longitud centro
 * @param {number} radiusMeters - Radio en metros
 * @returns {object} {minLat, maxLat, minLng, maxLng}
 */
const getBoundingBox = (lat, lng, radiusMeters) => {
  // 1 grado ≈ 111 km
  const latDelta = (radiusMeters / 111000) * 1.2; // 20% buffer
  const lngDelta = ((radiusMeters / 111000) * 1.2) / Math.cos(lat * (Math.PI / 180));

  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLng: lng - lngDelta,
    maxLng: lng + lngDelta,
  };
};

module.exports = {
  calculateDistance,
  isValidCoordinates,
  getBoundingBox,
};
