
/**
 * App Constants
 */
export const LoadStatus = {
  PENDING: 'PENDING',
  EN_ROUTE: 'EN_ROUTE',
  ARRIVED: 'ARRIVED',
  CHECKED_IN: 'CHECKED_IN',
  UNLOADED: 'UNLOADED'
};

export const WAREHOUSE_LOCATION = {
  lat: 39.8283,
  lng: -98.5795
};

/**
 * Calculates the distance between two points using the Haversine formula.
 * Returns distance in miles.
 */
export const calculateDistance = (loc1, loc2) => {
  if (!loc1 || !loc2) return null;
  
  const R = 3958.8; // Radius of the Earth in miles
  const rlat1 = loc1.lat * (Math.PI / 180);
  const rlat2 = loc2.lat * (Math.PI / 180);
  const difflat = rlat2 - rlat1;
  const difflon = (loc2.lng - loc1.lng) * (Math.PI / 180);

  const d =
    2 *
    R *
    Math.asin(
      Math.sqrt(
        Math.sin(difflat / 2) * Math.sin(difflat / 2) +
          Math.cos(rlat1) *
            Math.cos(rlat2) *
            Math.sin(difflon / 2) *
            Math.sin(difflon / 2)
      )
    );
  return Math.round(d * 10) / 10;
};

/**
 * Formats a timestamp into a readable time string.
 */
export const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};
