import React, { useState, useEffect } from 'react';

function Trips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8000/api/trips/')
      .then(res => res.json())
      .then(data => {
        setTrips(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error:', err);
        setLoading(false);
      });
  }, []);

  // Safely extract location - handles both string and object {lat, lng, address}
  const getLocation = (loc) => {
    if (!loc) return 'Unknown';
    if (typeof loc === 'string') return loc;
    if (typeof loc === 'object') {
      if (loc.address) return loc.address;
      if (loc.lat && loc.lng) return `${parseFloat(loc.lat).toFixed(4)}, ${parseFloat(loc.lng).toFixed(4)}`;
    }
    return 'Unknown';
  };

  const safeNum = (val, decimals = 1) => {
    const n = parseFloat(val);
    return isNaN(n) ? '0.0' : n.toFixed(decimals);
  };

  const safeMileage = (dist, fuel) => {
    const d = parseFloat(dist);
    const f = parseFloat(fuel);
    if (isNaN(d) || isNaN(f) || f === 0) return '0.00';
    return (d / f).toFixed(2);
  };

  const safeDate = (d) => {
    if (!d) return 'N/A';
    try { return new Date(d).toLocaleString(); } catch { return 'N/A'; }
  };

  return (
    <div style={{ padding: '2rem', color: 'white', minHeight: '100vh' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Trip History</h1>
          <p style={{ color: '#94a3b8' }}>
            {loading ? 'Loading...' : `${trips.length} trips found`}
          </p>
        </div>
        <button
          onClick={() => window.location.reload()}
          style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer', fontSize: '1rem' }}
        >
          🔄 Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: '#1e293b', borderRadius: '1rem', border: '1px solid #334155' }}>
          <div style={{ width: '48px', height: '48px', border: '4px solid #334155', borderTopColor: '#3b82f6', borderRadius: '50%', margin: '0 auto 1rem', animation: 'spin 1s linear infinite' }}></div>
          <p style={{ color: '#94a3b8' }}>Loading trips...</p>
        </div>
      ) : trips.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: '#1e293b', borderRadius: '1rem', border: '1px solid #334155' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚛</div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No Trips Found</h3>
          <p style={{ color: '#94a3b8' }}>No trip data available</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.5rem' }}>
          {trips.map((trip, index) => {
            const id = trip.id ?? index;
            const status = typeof trip.status === 'string' ? trip.status : 'Unknown';
            const startLoc = getLocation(trip.start_location);
            const endLoc = getLocation(trip.end_location);
            const distance = parseFloat(trip.distance) || 0;
            const fuel = parseFloat(trip.fuel_consumed) || 0;
            const idle = trip.idle_time ?? 0;
            const driver = typeof trip.driver_name === 'string' ? trip.driver_name : 'N/A';
            const vehicle = typeof trip.vehicle_number === 'string' ? trip.vehicle_number : 'N/A';

            return (
              <div key={id} style={{ background: '#1e293b', border: '1px solid #334155', borderLeft: `4px solid ${status === 'Completed' ? '#3b82f6' : '#10b981'}`, borderRadius: '1rem', padding: '1.5rem' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <span style={{ padding: '0.3rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700', background: status === 'Completed' ? 'rgba(59,130,246,0.15)' : 'rgba(16,185,129,0.15)', color: status === 'Completed' ? '#3b82f6' : '#10b981' }}>
                    {status}
                  </span>
                  <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Trip #{id}</span>
                </div>

                <div style={{ background: '#0f172a', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>🟢</span>
                    <div>
                      <div style={{ fontWeight: '600', marginBottom: '0.2rem', color: '#f1f5f9' }}>{startLoc}</div>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{safeDate(trip.start_time)}</div>
                    </div>
                  </div>
                  <div style={{ paddingLeft: '2rem', color: '#475569', marginBottom: '0.75rem', fontSize: '1.2rem' }}>↓</div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>🔴</span>
                    <div>
                      <div style={{ fontWeight: '600', marginBottom: '0.2rem', color: '#f1f5f9' }}>{endLoc}</div>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        {trip.end_time ? safeDate(trip.end_time) : '🔄 In Progress'}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  {[
                    { label: 'Distance', value: `${safeNum(distance)} km` },
                    { label: 'Fuel', value: `${safeNum(fuel)} L` },
                    { label: 'Mileage', value: `${safeMileage(distance, fuel)} km/L` },
                    { label: 'Idle', value: `${idle} min` }
                  ].map(stat => (
                    <div key={stat.label} style={{ background: '#0f172a', borderRadius: '0.5rem', padding: '0.75rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '0.25rem' }}>{stat.label}</div>
                      <div style={{ fontSize: '0.875rem', fontWeight: '700', color: '#3b82f6' }}>{stat.value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ background: '#0f172a', borderRadius: '0.5rem', padding: '0.875rem', marginBottom: (trip.harsh_braking > 0 || trip.harsh_acceleration > 0 || trip.overspeed_events > 0) ? '1rem' : '0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    <span style={{ color: '#94a3b8' }}>👤 Driver</span>
                    <strong>{driver}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                    <span style={{ color: '#94a3b8' }}>🚛 Vehicle</span>
                    <strong>{vehicle}</strong>
                  </div>
                </div>

                {(trip.harsh_braking > 0 || trip.harsh_acceleration > 0 || trip.overspeed_events > 0) && (
                  <div style={{ padding: '0.875rem', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '0.5rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#f59e0b', marginBottom: '0.5rem' }}>⚠️ Driving Events</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {trip.harsh_braking > 0 && (
                        <span style={{ padding: '0.2rem 0.5rem', background: 'rgba(239,68,68,0.15)', color: '#fca5a5', borderRadius: '0.3rem', fontSize: '0.75rem' }}>
                          🔴 {trip.harsh_braking} Harsh Braking
                        </span>
                      )}
                      {trip.harsh_acceleration > 0 && (
                        <span style={{ padding: '0.2rem 0.5rem', background: 'rgba(245,158,11,0.15)', color: '#fcd34d', borderRadius: '0.3rem', fontSize: '0.75rem' }}>
                          🟡 {trip.harsh_acceleration} Harsh Accel
                        </span>
                      )}
                      {trip.overspeed_events > 0 && (
                        <span style={{ padding: '0.2rem 0.5rem', background: 'rgba(249,115,22,0.15)', color: '#fdba74', borderRadius: '0.3rem', fontSize: '0.75rem' }}>
                          🟠 {trip.overspeed_events} Overspeed
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Trips;