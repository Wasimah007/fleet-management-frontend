import React, { useState, useEffect } from 'react';

function Reports() {
  const [reportType, setReportType] = useState('fuel');
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadReport();
  }, [reportType]);

  const loadReport = async () => {
    setLoading(true);
    setError(null);
    setReportData([]);

    const urls = {
      fuel: 'http://localhost:8000/api/fuel/efficiency',
      drivers: 'http://localhost:8000/api/drivers/leaderboard/top',
      maintenance: 'http://localhost:8000/api/maintenance/',
      trips: 'http://localhost:8000/api/trips/'
    };

    try {
      const response = await fetch(urls[reportType]);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      console.log(`${reportType} data:`, data);
      setReportData(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Report error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const safeStr = (val) => {
    if (val === null || val === undefined) return 'N/A';
    if (typeof val === 'object') {
      if (val.address) return val.address;
      if (val.lat && val.lng) return `${parseFloat(val.lat).toFixed(4)}, ${parseFloat(val.lng).toFixed(4)}`;
      return JSON.stringify(val);
    }
    return String(val);
  };

  const safeNum = (val, decimals = 2) => {
    const n = parseFloat(val);
    return isNaN(n) ? '0.00' : n.toFixed(decimals);
  };

  const reportTypes = [
    { key: 'fuel', icon: '⛽', label: 'Fuel Efficiency' },
    { key: 'drivers', icon: '👥', label: 'Driver Performance' },
    { key: 'maintenance', icon: '🔧', label: 'Maintenance Cost' },
    { key: 'trips', icon: '🚛', label: 'Trip Summary' }
  ];

  const renderTable = () => {
    if (loading) {
      return (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div style={{ width: '48px', height: '48px', border: '4px solid #334155', borderTopColor: '#3b82f6', borderRadius: '50%', margin: '0 auto 1rem', animation: 'spin 1s linear infinite' }}></div>
          <p style={{ color: '#94a3b8' }}>Loading report...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h3 style={{ color: '#ef4444', marginBottom: '0.5rem' }}>Failed to Load</h3>
          <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>Error: {error}</p>
          <button onClick={loadReport} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600' }}>
            Retry
          </button>
        </div>
      );
    }

    if (reportData.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
          <h3 style={{ marginBottom: '0.5rem' }}>No Data Available</h3>
          <p style={{ color: '#94a3b8' }}>No records found for this report</p>
        </div>
      );
    }

    if (reportType === 'fuel') {
      return (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#0f172a' }}>
                {['Vehicle', 'Total Fuel (L)', 'Total Distance (km)', 'Avg Mileage (km/L)', 'Performance'].map(h => (
                  <th key={h} style={{ padding: '1rem', textAlign: 'left', color: '#f1f5f9', fontWeight: '600', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid #334155' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reportData.map((item, i) => {
                const mileage = parseFloat(item.average_mileage) || 0;
                const pct = Math.min((mileage / 15) * 100, 100);
                return (
                  <tr key={i} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ color: '#3b82f6', fontWeight: '600' }}>{safeStr(item.vehicle_number)}</span>
                    </td>
                    <td style={{ padding: '1rem', color: '#cbd5e1' }}>{safeNum(item.total_fuel_consumed)}</td>
                    <td style={{ padding: '1rem', color: '#cbd5e1' }}>{safeNum(item.total_distance)}</td>
                    <td style={{ padding: '1rem', color: '#10b981', fontWeight: '700' }}>{safeNum(item.average_mileage)}</td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ background: '#334155', borderRadius: '9999px', height: '8px', width: '100%' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(to right, #ef4444, #f59e0b, #10b981)', borderRadius: '9999px' }}></div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
    }

    if (reportType === 'drivers') {
      return (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#0f172a' }}>
                {['Rank', 'Driver', 'Score', 'Total Trips', 'Harsh Events', 'Rating'].map(h => (
                  <th key={h} style={{ padding: '1rem', textAlign: 'left', color: '#f1f5f9', fontWeight: '600', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid #334155' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reportData.map((driver, i) => {
                const score = parseFloat(driver.driver_rating) || parseFloat(driver.overall_score) || 0;
                const rating = score >= 90 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Average' : 'Risky';
                const ratingColor = score >= 90 ? '#10b981' : score >= 70 ? '#3b82f6' : score >= 50 ? '#f59e0b' : '#ef4444';
                const harshTotal = (parseInt(driver.harsh_braking_count) || 0) + (parseInt(driver.harsh_acceleration_count) || 0) + (parseInt(driver.overspeed_count) || 0);
                return (
                  <tr key={driver.id ?? i} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', borderRadius: '50%', fontWeight: '700', fontSize: '0.875rem' }}>
                        {i + 1}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: '#f1f5f9', fontWeight: '600' }}>{safeStr(driver.name)}</td>
                    <td style={{ padding: '1rem', color: '#10b981', fontWeight: '700', fontSize: '1.125rem' }}>{safeNum(score, 0)}</td>
                    <td style={{ padding: '1rem', color: '#cbd5e1' }}>{driver.total_trips ?? 'N/A'}</td>
                    <td style={{ padding: '1rem', color: '#cbd5e1' }}>{harshTotal}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ padding: '0.3rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700', background: `${ratingColor}22`, color: ratingColor }}>
                        {rating}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
    }

    if (reportType === 'maintenance') {
      const total = reportData.reduce((sum, item) => sum + (parseFloat(item.cost) || 0), 0);
      return (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {[
              { label: 'Total Records', value: reportData.length },
              { label: 'Total Cost', value: `₹${total.toLocaleString()}` },
              { label: 'Avg Cost', value: `₹${reportData.length > 0 ? (total / reportData.length).toFixed(0) : 0}` }
            ].map(card => (
              <div key={card.label} style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '0.75rem', padding: '1.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.5rem' }}>{card.label}</div>
                <div style={{ fontSize: '1.75rem', fontWeight: '700', color: '#3b82f6' }}>{card.value}</div>
              </div>
            ))}
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#0f172a' }}>
                  {['Vehicle', 'Service Type', 'Cost (₹)', 'Date', 'Description', 'Status'].map(h => (
                    <th key={h} style={{ padding: '1rem', textAlign: 'left', color: '#f1f5f9', fontWeight: '600', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid #334155' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reportData.map((item, i) => {
                  const cost = parseFloat(item.cost) || 0;
                  return (
                    <tr key={item.id ?? i} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ color: '#3b82f6', fontWeight: '600' }}>{safeStr(item.vehicle_number ?? item.vehicle_id)}</span>
                      </td>
                      <td style={{ padding: '1rem', color: '#cbd5e1' }}>{safeStr(item.service_type)}</td>
                      <td style={{ padding: '1rem', color: '#10b981', fontWeight: '700' }}>₹{cost.toLocaleString()}</td>
                      <td style={{ padding: '1rem', color: '#cbd5e1' }}>
                        {item.service_date ? new Date(item.service_date).toLocaleDateString() : 'N/A'}
                      </td>
                      <td style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.875rem' }}>
                        {safeStr(item.description)}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          borderRadius: '0.375rem',
                          fontSize: '0.75rem',
                          fontWeight: '600',
                          background: cost > 10000 ? 'rgba(239,68,68,0.15)' : cost > 5000 ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)',
                          color: cost > 10000 ? '#ef4444' : cost > 5000 ? '#f59e0b' : '#10b981'
                        }}>
                          {cost > 10000 ? '🔴 High' : cost > 5000 ? '🟡 Medium' : '🟢 Low'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      );
    }

    if (reportType === 'trips') {
      const totalDist = reportData.reduce((s, t) => s + (parseFloat(t.distance) || 0), 0);
      const totalFuel = reportData.reduce((s, t) => s + (parseFloat(t.fuel_consumed) || 0), 0);
      const totalIdle = reportData.reduce((s, t) => s + (parseInt(t.idle_time) || 0), 0);

      const getLocation = (loc) => {
        if (!loc) return 'N/A';
        if (typeof loc === 'string') return loc;
        if (typeof loc === 'object') return loc.address || `${parseFloat(loc.lat || 0).toFixed(3)},${parseFloat(loc.lng || 0).toFixed(3)}`;
        return 'N/A';
      };

      return (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {[
              { label: 'Total Trips', value: reportData.length },
              { label: 'Total Distance', value: `${totalDist.toFixed(1)} km` },
              { label: 'Total Fuel', value: `${totalFuel.toFixed(1)} L` },
              { label: 'Avg Mileage', value: `${totalFuel > 0 ? (totalDist / totalFuel).toFixed(2) : '0.00'} km/L` },
              { label: 'Total Idle', value: `${totalIdle} min` }
            ].map(card => (
              <div key={card.label} style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '0.75rem', padding: '1.25rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.5rem' }}>{card.label}</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#3b82f6' }}>{card.value}</div>
              </div>
            ))}
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#0f172a' }}>
                  {['Trip ID', 'From', 'To', 'Driver', 'Distance', 'Fuel', 'Mileage', 'Status'].map(h => (
                    <th key={h} style={{ padding: '1rem', textAlign: 'left', color: '#f1f5f9', fontWeight: '600', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid #334155' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reportData.map((trip, i) => {
                  const dist = parseFloat(trip.distance) || 0;
                  const fuel = parseFloat(trip.fuel_consumed) || 0;
                  const status = typeof trip.status === 'string' ? trip.status : 'Unknown';
                  return (
                    <tr key={trip.id ?? i} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: '1rem', color: '#64748b', fontWeight: '600' }}>#{trip.id ?? i + 1}</td>
                      <td style={{ padding: '1rem', color: '#cbd5e1', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {getLocation(trip.start_location)}
                      </td>
                      <td style={{ padding: '1rem', color: '#cbd5e1', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {getLocation(trip.end_location)}
                      </td>
                      <td style={{ padding: '1rem', color: '#cbd5e1' }}>{safeStr(trip.driver_name)}</td>
                      <td style={{ padding: '1rem', color: '#cbd5e1' }}>{dist.toFixed(1)} km</td>
                      <td style={{ padding: '1rem', color: '#cbd5e1' }}>{fuel.toFixed(1)} L</td>
                      <td style={{ padding: '1rem', color: '#10b981', fontWeight: '700' }}>
                        {fuel > 0 ? (dist / fuel).toFixed(2) : '0.00'} km/L
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ padding: '0.25rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600', background: status === 'Completed' ? 'rgba(59,130,246,0.15)' : 'rgba(16,185,129,0.15)', color: status === 'Completed' ? '#3b82f6' : '#10b981' }}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      );
    }
  };

  return (
    <div style={{ padding: '2rem', color: 'white', minHeight: '100vh' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } tbody tr:hover { background: #0f172a; }`}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Reports & Analytics</h1>
          <p style={{ color: '#94a3b8' }}>Fleet performance insights</p>
        </div>
        <button
          onClick={loadReport}
          style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer', fontSize: '1rem' }}
        >
          🔄 Refresh
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {reportTypes.map(type => (
          <button
            key={type.key}
            onClick={() => setReportType(type.key)}
            style={{
              background: reportType === type.key ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : '#1e293b',
              border: `2px solid ${reportType === type.key ? 'transparent' : '#334155'}`,
              borderRadius: '0.75rem',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.75rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
              color: 'white'
            }}
          >
            <span style={{ fontSize: '2.5rem' }}>{type.icon}</span>
            <span style={{ fontSize: '1rem', fontWeight: '600' }}>{type.label}</span>
          </button>
        ))}
      </div>

      <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '1rem', padding: '2rem', minHeight: '300px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>
            {reportTypes.find(t => t.key === reportType)?.icon}{' '}
            {reportTypes.find(t => t.key === reportType)?.label}
          </h2>
          {!loading && !error && reportData.length > 0 && (
            <span style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
              {reportData.length} records
            </span>
          )}
        </div>
        {renderTable()}
      </div>
    </div>
  );
}

export default Reports;