const supabase = require('./supabase');

const getProfile = async (userId) => {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id, email, full_name, avatar_url, location')
    .eq('id', userId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null; // No profile found
  }

  // Parse the location string into latitude and longitude
  if (data.location) {
    // For PostGIS GEOGRAPHY(POINT, 4326) type, the data object might directly contain coordinates
    // or require a specific PostGIS function to extract them.
    // Assuming Supabase's client returns a GeoJSON-like object or similar for GEOGRAPHY types.
    // If it's a GeoJSON Point, it would look like { type: 'Point', coordinates: [longitude, latitude] }
    if (data.location.coordinates && data.location.coordinates.length === 2) {
      data.location = {
        longitude: data.location.coordinates[0],
        latitude: data.location.coordinates[1],
      };
    } else {
      // Fallback if the format is not as expected, or if it's a WKT string that Supabase
      // didn't automatically parse (less likely with modern clients).
      // This part might need adjustment based on how Supabase actually returns GEOGRAPHY points.
      const point = data.location.match(/POINT\(([^ ]+) ([^ ]+)\)/);
      if (point && point.length === 3) {
        data.location = {
          longitude: parseFloat(point[1]),
          latitude: parseFloat(point[2]),
        };
      } else {
        data.location = null; // Invalid point format
      }
    }
  }

  return data;
};

const updateProfile = async (userId, updates) => {
  // Handle location data if present
  if (updates.location && typeof updates.location === 'object') {
    const { latitude, longitude } = updates.location;
    // Convert to PostGIS geography point format: ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
    // Supabase will automatically handle the conversion from GeoJSON to PostGIS GEOGRAPHY type
    updates.location = {
      type: 'Point',
      coordinates: [longitude, latitude],
    };
  }

  const { data, error } = await supabase
    .from('user_profiles')
    .update(updates)
    .eq('id', userId);

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

module.exports = {
  getProfile,
  updateProfile,
};