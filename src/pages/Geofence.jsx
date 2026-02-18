import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Circle, Polygon, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import 'leaflet-draw';
import './Geofence.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const createVehicleIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="background:${color};width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

function DrawControls({ onShapeDrawn }) {
  const map = useMap();
  useEffect(() => {
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
    const drawControl = new L.Control.Draw({
      position: 'topleft',
      draw: {
        circle: { shapeOptions: { color: '#3b82f6', fillOpacity: 0.2, weight: 2 }, showRadius: true, metric: true },
        rectangle: { shapeOptions: { color: '#10b981', fillOpacity: 0.2, weight: 2 } },
        polygon: { shapeOptions: { color: '#8b5cf6', fillOpacity: 0.2, weight: 2 }, allowIntersection: false },
        polyline: false,
        marker: false,
        circlemarker: false,
      },
      edit: { featureGroup: drawnItems, edit: false, remove: true },
    });
    map.addControl(drawControl);
    map.on(L.Draw.Event.CREATED, (e) => {
      const layer = e.layer;
      const type = e.layerType;
      drawnItems.addLayer(layer);
      let shapeData = { type };
      if (type === 'circle') {
        const center = layer.getLatLng();
        shapeData.center = { lat: center.lat, lng: center.lng };
        shapeData.radius = Math.round(layer.getRadius());
      } else {
        const latlngs = layer.getLatLngs()[0];
        shapeData.type = 'polygon';
        shapeData.originalType = type;
        shapeData.coordinates = latlngs.map(p => [p.lat, p.lng]);
      }
      onShapeDrawn(shapeData, layer, drawnItems);
    });
    return () => {
      map.removeControl(drawControl);
      map.removeLayer(drawnItems);
      map.off(L.Draw.Event.CREATED);
    };
  }, [map, onShapeDrawn]);
  return null;
}

function MapFitBounds({ geofences }) {
  const map = useMap();
  useEffect(() => {
    if (geofences.length === 0) return;
    const points = [];
    geofences.forEach(gf => {
      if (gf.type === 'circle' && gf.center) points.push([gf.center.lat, gf.center.lng]);
      else if (gf.coordinates) gf.coordinates.forEach(c => points.push(c));
    });
    if (points.length > 0) map.fitBounds(points, { padding: [60, 60] });
  }, [geofences, map]);
  return null;
}

export default function Geofence() {
  const [geofences, setGeofences] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [userZones, setUserZones] = useState([]);
  const [selectedGf, setSelectedGf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [pendingShape, setPendingShape] = useState(null);
  const [pendingLayer, setPendingLayer] = useState(null);
  const [pendingGroup, setPendingGroup] = useState(null);
  const [zoneName, setZoneName] = useState('');
  const [zoneAlerts, setZoneAlerts] = useState(true);
  const onShapeDrawnRef = useRef(null);

  useEffect(() => {
    loadData();
    const iv = setInterval(loadData, 30000);
    return () => clearInterval(iv);
  }, []);

  const loadData = async () => {
    try {
      const [gfRes, vRes] = await Promise.all([
        fetch('http://localhost:8000/api/geofences/'),
        fetch('http://localhost:8000/api/telemetry/live-map')
      ]);
      const gfData = await gfRes.json();
      const vData = await vRes.json();
      setGeofences(Array.isArray(gfData) ? gfData : []);
      setVehicles(Array.isArray(vData) ? vData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  onShapeDrawnRef.current = (shapeData, layer, group) => {
    setPendingShape(shapeData);
    setPendingLayer(layer);
    setPendingGroup(group);
    setZoneName('');
    setZoneAlerts(true);
    setShowModal(true);
  };

  const stableOnShapeDrawn = useRef((...args) => onShapeDrawnRef.current(...args)).current;

  const handleSave = () => {
    if (!zoneName.trim() || !pendingShape) return;
    const zone = { id: Date.now(), name: zoneName.trim(), alerts_enabled: zoneAlerts, isUserCreated: true, ...pendingShape };
    setUserZones(prev => [...prev, zone]);
    setShowModal(false);
    setPendingShape(null); setPendingLayer(null); setPendingGroup(null); setZoneName('');
  };

  const handleCancel = () => {
    if (pendingLayer && pendingGroup) pendingGroup.removeLayer(pendingLayer);
    setShowModal(false);
    setPendingShape(null); setPendingLayer(null); setPendingGroup(null); setZoneName('');
  };

  const handleDelete = (id) => {
    setUserZones(prev => prev.filter(z => z.id !== id));
    if (selectedGf?.id === id) setSelectedGf(null);
  };

  const calcDist = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const isInGf = (v, gf) => {
    if (!v.location || gf.type !== 'circle' || !gf.center) return false;
    return calcDist(v.location.lat, v.location.lng, gf.center.lat, gf.center.lng) <= gf.radius;
  };

  const allZones = [
    ...geofences.map((gf, i) => ({ ...gf, color: COLORS[i % COLORS.length], isUserCreated: false })),
    ...userZones.map((z, i) => ({ ...z, color: COLORS[(geofences.length + i) % COLORS.length] })),
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', color: '#f1f5f9' }}>
        <div style={{ width: '48px', height: '48px', border: '4px solid #334155', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '1rem' }}></div>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p>Loading geofences...</p>
      </div>
    );
  }

  return (
    <div className="geofence-page">
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .leaflet-draw-toolbar a { background-color: #1e293b !important; border-color: #334155 !important; }
        .leaflet-draw-toolbar a:hover { background-color: #3b82f6 !important; }
        .leaflet-draw-actions a { background-color: #1e293b; color: #f1f5f9; }
        .leaflet-draw-actions a:hover { background-color: #3b82f6; }
        .leaflet-bar a { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #334155 !important; }
        .leaflet-bar a:hover { background-color: #334155 !important; }
      `}</style>

      <div className="page-header">
        <div>
          <h1>Geofence Management</h1>
          <p className="subtitle">{allZones.length} active geofences</p>
        </div>
        <button className="refresh-btn" onClick={loadData}>🔄 Refresh</button>
      </div>

      <div className="geofence-layout">

        {/* SIDEBAR */}
        <div className="geofence-sidebar">
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ color: '#f1f5f9', fontSize: '1rem', fontWeight: '700' }}>Geofence Zones</h3>
          </div>

          <div className="geofence-list">
            {allZones.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📍</div>
                <p>No zones yet</p>
                <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>Use draw tools on the map</p>
              </div>
            ) : allZones.map((gf) => {
              const inside = gf.type === 'circle' ? vehicles.filter(v => isInGf(v, gf)) : [];
              const isSelected = selectedGf?.id === gf.id;
              return (
                <div key={gf.id} className={`geofence-card ${isSelected ? 'active' : ''}`} style={{ borderLeftColor: gf.color }} onClick={() => setSelectedGf(isSelected ? null : gf)}>
                  <div className="geofence-header">
                    <div className="geofence-name">
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: `${gf.color}22`, border: `2px solid ${gf.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                        {gf.type === 'circle' ? '⭕' : '▢'}
                      </div>
                      <span style={{ fontSize: '0.9375rem', fontWeight: '600', color: '#f1f5f9' }}>{gf.name}</span>
                      {gf.isUserCreated && (
                        <span style={{ background: 'rgba(139,92,246,0.2)', color: '#a78bfa', borderRadius: '0.25rem', padding: '0.1rem 0.35rem', fontSize: '0.62rem', fontWeight: '700', flexShrink: 0 }}>NEW</span>
                      )}
                    </div>
                    <span className={`alerts-badge ${gf.alerts_enabled ? 'enabled' : 'disabled'}`}>
                      {gf.alerts_enabled ? '🔔 ON' : '🔕 OFF'}
                    </span>
                  </div>

                  <div className="geofence-info">
                    <div className="info-item">
                      <span className="label">Type:</span>
                      <span className="value">{(gf.originalType || gf.type)?.toUpperCase()}</span>
                    </div>
                    {gf.type === 'circle' && gf.radius && (
                      <div className="info-item">
                        <span className="label">Radius:</span>
                        <span className="value">{gf.radius >= 1000 ? `${(gf.radius / 1000).toFixed(1)}km` : `${gf.radius}m`}</span>
                      </div>
                    )}
                    {gf.type === 'circle' && (
                      <div className="info-item">
                        <span className="label">Vehicles Inside:</span>
                        <span className="value vehicles-count">{inside.length} / {vehicles.length}</span>
                      </div>
                    )}
                  </div>

                  {inside.length > 0 && (
                    <div className="vehicles-in-zone">
                      {inside.map(v => <span key={v.vehicle_id} className="vehicle-tag">{v.vehicle_number}</span>)}
                    </div>
                  )}

                  {gf.isUserCreated && (
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(gf.id); }} style={{ marginTop: '0.75rem', width: '100%', padding: '0.4rem', background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600' }}>
                      🗑️ Remove Zone
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="map-legend">
            <h4 style={{ color: '#f1f5f9', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.75rem' }}>Legend</h4>
            <div className="legend-item">
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#3b82f6', border: '2px solid white', flexShrink: 0 }}></div>
              <span>Vehicles Inside</span>
            </div>
            <div className="legend-item" style={{ marginTop: '0.5rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444', border: '2px solid white', flexShrink: 0 }}></div>
              <span>Vehicles Outside</span>
            </div>
          </div>
        </div>

        {/* MAP - NO OVERLAY */}
        <div className="map-container">
          <MapContainer center={[34.0837, 74.7973]} zoom={9} style={{ height: '100%', width: '100%' }}>
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapFitBounds geofences={geofences} />
            <DrawControls onShapeDrawn={stableOnShapeDrawn} />

            {allZones.map((gf) => {
              const isSelected = selectedGf?.id === gf.id;
              const opts = { color: gf.color, fillColor: gf.color, fillOpacity: isSelected ? 0.35 : 0.15, weight: isSelected ? 3 : 2 };
              return (
                <React.Fragment key={gf.id}>
                  {gf.type === 'circle' && gf.center ? (
                    <Circle center={[gf.center.lat, gf.center.lng]} radius={gf.radius || 500} pathOptions={opts} eventHandlers={{ click: () => setSelectedGf(gf) }}>
                      <Popup><div style={{ minWidth: '150px' }}><strong style={{ color: gf.color }}>{gf.name}</strong><br />Type: Circle<br />Radius: {gf.radius}m<br />Alerts: {gf.alerts_enabled ? '✅ On' : '❌ Off'}</div></Popup>
                    </Circle>
                  ) : gf.type === 'polygon' && gf.coordinates ? (
                    <Polygon positions={gf.coordinates} pathOptions={opts} eventHandlers={{ click: () => setSelectedGf(gf) }}>
                      <Popup><div style={{ minWidth: '150px' }}><strong style={{ color: gf.color }}>{gf.name}</strong><br />Type: {(gf.originalType || 'Polygon').toUpperCase()}<br />Alerts: {gf.alerts_enabled ? '✅ On' : '❌ Off'}</div></Popup>
                    </Polygon>
                  ) : null}
                </React.Fragment>
              );
            })}

            {vehicles.map((v) => {
              if (!v.location) return null;
              const inside = allZones.some(gf => isInGf(v, gf));
              return (
                <Marker key={v.vehicle_id} position={[v.location.lat, v.location.lng]} icon={createVehicleIcon(inside ? '#3b82f6' : '#ef4444')}>
                  <Popup><div style={{ minWidth: '150px' }}><strong style={{ color: '#3b82f6' }}>{v.vehicle_number}</strong><br />Type: {v.vehicle_type}<br />Speed: {v.speed} km/h<br />Fuel: {v.fuel_level}%<br /><span style={{ color: inside ? '#10b981' : '#ef4444', fontWeight: '700' }}>{inside ? '✅ Inside Zone' : '❌ Outside Zone'}</span></div></Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999 }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '1rem', padding: '2rem', width: '420px', maxWidth: '90vw', boxShadow: '0 25px 50px rgba(0,0,0,0.6)' }}>
            <h2 style={{ color: '#f1f5f9', marginBottom: '0.5rem', fontSize: '1.375rem' }}>🗺️ Name Your Zone</h2>
            <p style={{ color: '#94a3b8', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
              {pendingShape?.type === 'circle' ? `⭕ Circle  •  Radius: ${pendingShape.radius}m` : `${pendingShape?.originalType === 'rectangle' ? '▭ Rectangle' : '⬡ Polygon'}  •  ${pendingShape?.coordinates?.length ?? 0} points`}
            </p>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.5rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Zone Name *</label>
              <input type="text" value={zoneName} onChange={e => setZoneName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSave()} placeholder="e.g. Srinagar Depot..." autoFocus style={{ width: '100%', padding: '0.75rem 1rem', background: '#0f172a', border: '1px solid #3b82f6', borderRadius: '0.5rem', color: '#f1f5f9', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => setZoneAlerts(!zoneAlerts)}>
              <div style={{ width: '44px', height: '24px', background: zoneAlerts ? '#3b82f6' : '#334155', borderRadius: '9999px', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
                <div style={{ position: 'absolute', top: '3px', left: zoneAlerts ? '22px' : '3px', width: '18px', height: '18px', background: 'white', borderRadius: '50%', transition: 'left 0.2s' }}></div>
              </div>
              <span style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>Enable entry/exit alerts {zoneAlerts ? '🔔' : '🔕'}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={handleCancel} style={{ flex: 1, padding: '0.75rem', background: 'transparent', border: '1px solid #334155', borderRadius: '0.5rem', color: '#94a3b8', fontWeight: '600', cursor: 'pointer', fontSize: '0.9375rem' }}>Cancel</button>
              <button onClick={handleSave} disabled={!zoneName.trim()} style={{ flex: 2, padding: '0.75rem', background: zoneName.trim() ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : '#1e3a5f', border: 'none', borderRadius: '0.5rem', color: zoneName.trim() ? 'white' : '#64748b', fontWeight: '700', cursor: zoneName.trim() ? 'pointer' : 'not-allowed', fontSize: '0.9375rem' }}>✅ Create Zone</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
