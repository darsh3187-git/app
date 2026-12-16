function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Capacity-constrained Nearest-Neighbor VRP optimizer.
 * Compares direct solo trips from depot vs batched shared-route delivery.
 */
function optimizeSharedRoute(depot, stops, vehicleCapacityKg = 1000, ratePerKm = 18) {
  if (!Array.isArray(stops) || stops.length === 0) {
    throw new Error("Add at least one delivery stop to optimize.");
  }

  const remaining = stops.map((s, idx) => ({
    id: s.id || idx + 1,
    label: String(s.label || `Stop ${idx + 1}`),
    lat: Number(s.lat),
    lng: Number(s.lng),
    load_kg: Math.max(1, Number(s.load_kg || 50)),
  }));

  for (const s of remaining) {
    if (Number.isNaN(s.lat) || Number.isNaN(s.lng)) {
      throw new Error(`Invalid coordinates for stop: ${s.label}`);
    }
  }

  // Solo unbatched distance (depot -> stop -> depot per order)
  const soloDistanceKm = remaining.reduce(
    (sum, s) => sum + 2 * haversineKm(depot.lat, depot.lng, s.lat, s.lng),
    0
  );

  // Build capacity-constrained trips
  const trips = [];
  const pool = [...remaining];

  while (pool.length > 0) {
    let current = { lat: Number(depot.lat), lng: Number(depot.lng) };
    let usedCapacity = 0;
    let tripDistance = 0;
    const orderedStops = [];

    while (pool.length > 0) {
      let bestIdx = -1;
      let bestDist = Infinity;

      for (let i = 0; i < pool.length; i++) {
        if (usedCapacity + pool[i].load_kg <= vehicleCapacityKg || orderedStops.length === 0) {
          const d = haversineKm(current.lat, current.lng, pool[i].lat, pool[i].lng);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
      }

      if (bestIdx === -1) break;
      const nextStop = pool.splice(bestIdx, 1)[0];
      tripDistance += bestDist;
      usedCapacity += nextStop.load_kg;
      orderedStops.push({
        ...nextStop,
        leg_km: Number(bestDist.toFixed(2)),
      });
      current = { lat: nextStop.lat, lng: nextStop.lng };
    }

    // Return to depot
    const returnKm = haversineKm(current.lat, current.lng, depot.lat, depot.lng);
    tripDistance += returnKm;

    trips.push({
      trip_number: trips.length + 1,
      total_load_kg: Number(usedCapacity.toFixed(1)),
      distance_km: Number(tripDistance.toFixed(2)),
      return_to_depot_km: Number(returnKm.toFixed(2)),
      stops: orderedStops,
    });
  }

  const sharedDistanceKm = trips.reduce((sum, t) => sum + t.distance_km, 0);
  const soloCostInr = soloDistanceKm * ratePerKm;
  const sharedCostInr = sharedDistanceKm * ratePerKm;
  const savedKm = Math.max(0, soloDistanceKm - sharedDistanceKm);
  const savedCostInr = Math.max(0, soloCostInr - sharedCostInr);
  const savingsPct = soloDistanceKm > 0 ? (savedKm / soloDistanceKm) * 100 : 0;

  return {
    depot,
    vehicle_capacity_kg: vehicleCapacityKg,
    rate_per_km_inr: ratePerKm,
    solo_distance_km: Number(soloDistanceKm.toFixed(2)),
    shared_distance_km: Number(sharedDistanceKm.toFixed(2)),
    distance_saved_km: Number(savedKm.toFixed(2)),
    solo_cost_inr: Number(soloCostInr.toFixed(0)),
    shared_cost_inr: Number(sharedCostInr.toFixed(0)),
    cost_saved_inr: Number(savedCostInr.toFixed(0)),
    savings_percent: Number(savingsPct.toFixed(1)),
    trips,
  };
}

module.exports = { haversineKm, optimizeSharedRoute };
