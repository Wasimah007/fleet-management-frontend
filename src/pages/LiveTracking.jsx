import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const createIcon = (color, speed) => L.divIcon({
  className: '',
  html: `<div style="position:relative;"><div style="background:${color};width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.5);"></div>${speed > 0 ? `<div style="position:absolute;top:-18px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.75);color:white;padding:1px 5px;border-radius:4px;font-size:10px;font-weight:700;white-space:nowrap;">${speed} km/h</div>` : ''}</div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

function FitBounds({ vehicles }) {
  const map = useMap();
  useEffect(() => {
    if (vehicles.length === 0) return;
    const points = vehicles.filter(v => v.location).map(v => [v.location.lat, v.location.lng]);
    if (points.length > 0) map.fitBounds(points, { padding: [60, 60] });
  }, [vehicles, map]);
  return null;
}

export default function LiveTracking() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  useEffect(() => {
    loadVehicles();
    const iv = setInterval(loadVehicles, 15000);
    return () => clearInterval(iv);
  }, []);

  const loadVehicles = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/telemetry/live-map');
      const data = await res.json();
      setVehicles(Array.isArray(data) ? data : []);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('LiveTracking error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (v) => {
    if (!v.ignition) return '#ef4444';
    if ((v.speed || 0) === 0) return '#f59e0b';
    return '#10b981';
  };

  const getStatusLabel = (v) => {
    if (!v.ignition) return 'Engine Off';
    if ((v.speed || 0) === 0) return 'Idle';
    return 'Moving';
  };

  const moving = vehicles.filter(v => v.ignition && v.speed > 0).length;
  const idle = vehicles.filter(v => v.ignition && v.speed === 0).length;
  const off = vehicles.filter(v => !v.ignition).length;

  return (
    <div style={{ padding: '2rem', color: 'white', minHeight: '100vh', boxSizing: 'border-box' }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}} .vcard:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(0,0,0,0.3)} .vcard{transition:all 0.2s}`}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.4rem' }}>Live Tracking</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            {vehicles.length} vehicles tracked
            {lastUpdated && <span style={{ marginLeft: '1rem', color: '#10b981' }}>● Updated {lastUpdated}</span>}
          </p>
        </div>
        <button onClick={loadVehicles} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer', fontSize: '1rem' }}>
          🔄 Refresh
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Vehicles', value: vehicles.length, color: '#3b82f6', icon: '🚛' },
          { label: 'Moving', value: moving, color: '#10b981', icon: '🟢' },
          { label: 'Idle', value: idle, color: '#f59e0b', icon: '🟡' },
          { label: 'Engine Off', value: off, color: '#ef4444', icon: '🔴' },
        ].map(s => (
          <div key={s.label} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '0.75rem', padding: '1.25rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{s.icon}</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.3rem' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', height: '520px', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1, borderRadius: '1rem', overflow: 'hidden', border: '1px solid #334155', position: 'relative' }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: '#1e293b' }}>
              <div>
                <div style={{ width: '48px', height: '48px', border: '4px solid #334155', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
                <p style={{ color: '#94a3b8', textAlign: 'center' }}>Loading map...</p>
              </div>
            </div>
          ) : (
            <MapContainer center={[34.0837, 74.7973]} zoom={10} style={{ height: '100%', width: '100%' }}>
              <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <FitBounds vehicles={vehicles} />
              {vehicles.map(v => {
                if (!v.location) return null;
                const color = getStatusColor(v);
                return (
                  <Marker key={v.vehicle_id} position={[v.location.lat, v.location.lng]} icon={createIcon(color, v.speed || 0)} eventHandlers={{ click: () => setSelectedVehicle(v) }}>
                    <Popup>
                      <div style={{ minWidth: '160px', padding: '0.25rem' }}>
                        <div style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '0.5rem', color: '#1e293b' }}>{v.vehicle_number}</div>
                        <div style={{ fontSize: '0.85rem', lineHeight: '1.8', color: '#374151' }}>
                          <div>🚛 Type: {v.vehicle_type}</div>
                          <div>⚡ Speed: {v.speed || 0} km/h</div>
                          <div>⛽ Fuel: {v.fuel_level || 0}%</div>
                          <div>🔑 Engine: {v.ignition ? 'ON' : 'OFF'}</div>
                          <div style={{ color, fontWeight: '700' }}>● {getStatusLabel(v)}</div>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          )}
        </div>

        <div style={{ width: '280px', background: '#1e293b', border: '1px solid #334155', borderRadius: '1rem', padding: '1rem', overflowY: 'auto', flexShrink: 0 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem', color: '#f1f5f9' }}>Vehicles ({vehicles.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {vehicles.map(v => {
              const color = getStatusColor(v);
              const label = getStatusLabel(v);
              const isSelected = selectedVehicle?.vehicle_id === v.vehicle_id;
              return (
                <div key={v.vehicle_id} className="vcard" onClick={() => setSelectedVehicle(isSelected ? null : v)}
                  style={{ background: isSelected ? 'rgba(59,130,246,0.1)' : '#0f172a', border: `1px solid ${isSelected ? '#3b82f6' : '#334155'}`, borderLeft: `4px solid ${color}`, borderRadius: '0.75rem', padding: '0.875rem', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#f1f5f9' }}>{v.vehicle_number}</span>
                    <span style={{ fontSize: '0.75rem', color, fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: color, display: 'inline-block', animation: label === 'Moving' ? 'pulse 1.5s infinite' : 'none' }}></span>
                      {label}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', fontSize: '0.78rem' }}>
                    <div style={{ color: '#94a3b8' }}>Speed: <strong style={{ color: '#f1f5f9' }}>{v.speed || 0} km/h</strong></div>
                    <div style={{ color: '#94a3b8' }}>Fuel: <strong style={{ color: '#f1f5f9' }}>{v.fuel_level || 0}%</strong></div>
                    <div style={{ color: '#94a3b8' }}>Type: <strong style={{ color: '#f1f5f9' }}>{v.vehicle_type}</strong></div>
                    <div style={{ color: '#94a3b8' }}>Engine: <strong style={{ color: v.ignition ? '#10b981' : '#ef4444' }}>{v.ignition ? 'ON' : 'OFF'}</strong></div>
                  </div>
                  {v.location && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: '#475569' }}>
                      📍 {parseFloat(v.location.lat).toFixed(4)}, {parseFloat(v.location.lng).toFixed(4)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '1rem', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '1.25rem' }}>📊 Speed Overview</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {vehicles.map(v => {
            const speed = parseFloat(v.speed) || 0;
            const pct = Math.min((speed / 120) * 100, 100);
            const barColor = speed > 80 ? '#ef4444' : speed > 50 ? '#f59e0b' : '#10b981';
            return (
              <div key={v.vehicle_id} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ minWidth: '130px', fontSize: '0.875rem', fontWeight: '600' }}>{v.vehicle_number}</div>
                <div style={{ flex: 1, background: '#0f172a', borderRadius: '9999px', height: '10px', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: barColor, borderRadius: '9999px', transition: 'width 0.5s ease' }}></div>
                </div>
                <div style={{ minWidth: '80px', textAlign: 'right', fontSize: '0.875rem', fontWeight: '700', color: barColor }}>{speed} km/h</div>
                <div style={{ minWidth: '70px', fontSize: '0.8rem', color: '#94a3b8' }}>⛽ {v.fuel_level || 0}%</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
