import React, { useState } from 'react';

const DUMMY_VEHICLES = [
  { id: 1, number: 'JK01-AB-1234', type: 'Truck', driver: 'Ahmed Khan' },
  { id: 2, number: 'JK01-CD-5678', type: 'Van', driver: 'Ravi Kumar' },
  { id: 3, number: 'JK03-GH-3456', type: 'Car', driver: 'Priya Singh' },
  { id: 4, number: 'JK04-IJ-7890', type: 'Truck', driver: 'Bilal Ahmed' },
  { id: 5, number: 'JK05-KL-2345', type: 'Bus', driver: 'Suresh Nair' },
];

const DUMMY_ZONES = [
  { id: 1, name: 'City Center', type: 'urban', day: 40, night: 30, excessive: 60, color: '#3b82f6' },
  { id: 2, name: 'Highway NH-44', type: 'highway', day: 100, night: 80, excessive: 130, color: '#10b981' },
  { id: 3, name: 'School Zone', type: 'school', day: 25, night: 25, excessive: 35, color: '#f59e0b' },
  { id: 4, name: 'Restricted Border Area', type: 'restricted', day: 20, night: 20, excessive: 30, color: '#ef4444' },
  { id: 5, name: 'Industrial Zone', type: 'industrial', day: 50, night: 40, excessive: 70, color: '#8b5cf6' },
];

const DUMMY_VIOLATIONS = [
  { id: 1, vehicle: 'JK01-AB-1234', driver: 'Ahmed Khan', zone: 'City Center', speed: 68, limit: 40, type: 'excessive', time: '2025-02-17 09:23:00', severity: 'critical' },
  { id: 2, vehicle: 'JK01-CD-5678', driver: 'Ravi Kumar', zone: 'School Zone', speed: 42, limit: 25, type: 'overspeed', time: '2025-02-17 08:45:00', severity: 'high' },
  { id: 3, vehicle: 'JK03-GH-3456', driver: 'Priya Singh', zone: 'Highway NH-44', speed: 138, limit: 100, type: 'excessive', time: '2025-02-17 07:10:00', severity: 'critical' },
  { id: 4, vehicle: 'JK04-IJ-7890', driver: 'Bilal Ahmed', zone: 'Industrial Zone', speed: 72, limit: 50, type: 'overspeed', time: '2025-02-16 22:30:00', severity: 'high' },
  { id: 5, vehicle: 'JK05-KL-2345', driver: 'Suresh Nair', zone: 'City Center', speed: 55, limit: 30, type: 'excessive', time: '2025-02-16 23:15:00', severity: 'critical' },
  { id: 6, vehicle: 'JK01-AB-1234', driver: 'Ahmed Khan', zone: 'Highway NH-44', speed: 112, limit: 100, type: 'overspeed', time: '2025-02-16 14:20:00', severity: 'medium' },
];

const ZONE_TYPE_ICONS = { urban: '🏙️', highway: '🛣️', school: '🏫', restricted: '⛔', industrial: '🏭' };

export default function SpeedLimits() {
  const [activeTab, setActiveTab] = useState('zones');
  const [zones, setZones] = useState(DUMMY_ZONES);
  const [vehicleLimits, setVehicleLimits] = useState(
    DUMMY_VEHICLES.map(v => ({ ...v, dayLimit: 80, nightLimit: 60, excessiveLimit: 110, enabled: true }))
  );
  const [editingZone, setEditingZone] = useState(null);
  const [showZoneModal, setShowZoneModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [nightMode, setNightMode] = useState(false);

  const currentHour = new Date().getHours();
  const isNight = currentHour >= 20 || currentHour < 6;

  const openEditZone = (zone) => {
    setEditingZone(zone);
    setEditForm({ ...zone });
    setShowZoneModal(true);
  };

  const openAddZone = () => {
    setEditingZone(null);
    setEditForm({ name: '', type: 'urban', day: 40, night: 30, excessive: 60, color: '#3b82f6' });
    setShowZoneModal(true);
  };

  const saveZone = () => {
    if (!editForm.name?.trim()) return;
    if (editingZone) {
      setZones(prev => prev.map(z => z.id === editingZone.id ? { ...z, ...editForm } : z));
    } else {
      setZones(prev => [...prev, { ...editForm, id: Date.now() }]);
    }
    setShowZoneModal(false);
  };

  const deleteZone = (id) => setZones(prev => prev.filter(z => z.id !== id));

  const updateVehicleLimit = (id, field, value) => {
    setVehicleLimits(prev => prev.map(v => v.id === id ? { ...v, [field]: value } : v));
  };

  const activeLimit = nightMode || isNight ? 'night' : 'day';

  const tabs = [
    { key: 'zones', label: 'Zone Limits', icon: '🗺️' },
    { key: 'vehicles', label: 'Vehicle Limits', icon: '🚛' },
    { key: 'violations', label: 'Violations', icon: '⚠️' },
    { key: 'summary', label: 'Summary', icon: '📊' },
  ];

  const severityColor = { critical: '#ef4444', high: '#f59e0b', medium: '#3b82f6' };
  const severityBg = { critical: 'rgba(239,68,68,0.12)', high: 'rgba(245,158,11,0.12)', medium: 'rgba(59,130,246,0.12)' };

  return (
    <div style={{ padding: '2rem', color: 'white', minHeight: '100vh', boxSizing: 'border-box' }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .sl-tab:hover { background: #0f172a !important; color: #f1f5f9 !important; }
        .zone-card:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,0.3); }
        .zone-card { transition: all 0.2s; }
        input[type=range] { accent-color: #3b82f6; }
        .vrow:hover { background: #0f172a !important; }
        .vrow { transition: background 0.15s; }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.4rem' }}>Speed Limit Management</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            Configure day/night limits, excessive thresholds, and view violations
          </p>
        </div>

        {/* Day/Night Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '0.75rem', padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: '#94a3b8' }}>
            <span>☀️ Day</span>
            <div
              onClick={() => setNightMode(!nightMode)}
              style={{ width: '44px', height: '24px', background: nightMode ? '#6366f1' : '#334155', borderRadius: '9999px', position: 'relative', cursor: 'pointer', transition: 'background 0.2s' }}
            >
              <div style={{ position: 'absolute', top: '3px', left: nightMode ? '22px' : '3px', width: '18px', height: '18px', background: 'white', borderRadius: '50%', transition: 'left 0.2s' }}></div>
            </div>
            <span>🌙 Night</span>
          </div>
          <div style={{ background: nightMode ? 'rgba(99,102,241,0.15)' : 'rgba(251,191,36,0.15)', border: `1px solid ${nightMode ? '#6366f1' : '#fbbf24'}`, borderRadius: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.875rem', fontWeight: '700', color: nightMode ? '#a5b4fc' : '#fbbf24' }}>
            {nightMode ? '🌙 Night Mode' : '☀️ Day Mode'}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Speed Zones', value: zones.length, icon: '🗺️', color: '#3b82f6' },
          { label: 'Total Violations', value: DUMMY_VIOLATIONS.length, icon: '⚠️', color: '#f59e0b' },
          { label: 'Critical Overspeed', value: DUMMY_VIOLATIONS.filter(v => v.type === 'excessive').length, icon: '🚨', color: '#ef4444' },
          { label: 'Vehicles Monitored', value: vehicleLimits.filter(v => v.enabled).length, icon: '🚛', color: '#10b981' },
        ].map(s => (
          <div key={s.label} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '0.75rem', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: '1.75rem', fontWeight: '700', color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.2rem' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', background: '#1e293b', padding: '0.5rem', borderRadius: '0.75rem', border: '1px solid #334155', marginBottom: '1.5rem' }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            className="sl-tab"
            onClick={() => setActiveTab(tab.key)}
            style={{ flex: 1, padding: '0.625rem 1rem', background: activeTab === tab.key ? '#3b82f6' : 'transparent', color: activeTab === tab.key ? 'white' : '#94a3b8', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer', fontSize: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', transition: 'all 0.2s' }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── TAB: ZONE LIMITS ── */}
      {activeTab === 'zones' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Speed Zones ({zones.length})</h2>
            <button
              onClick={openAddZone}
              style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '0.5rem', fontWeight: '700', cursor: 'pointer', fontSize: '0.9375rem' }}
            >
              + Add Zone
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.25rem' }}>
            {zones.map(zone => {
              const activeSpeed = activeLimit === 'night' ? zone.night : zone.day;
              return (
                <div key={zone.id} className="zone-card" style={{ background: '#1e293b', border: '1px solid #334155', borderLeft: `4px solid ${zone.color}`, borderRadius: '1rem', padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>{ZONE_TYPE_ICONS[zone.type]}</span>
                        <span style={{ fontSize: '1.125rem', fontWeight: '700', color: '#f1f5f9' }}>{zone.name}</span>
                      </div>
                      <span style={{ padding: '0.2rem 0.6rem', background: `${zone.color}22`, color: zone.color, borderRadius: '0.375rem', fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase' }}>
                        {zone.type}
                      </span>
                    </div>
                    <div style={{ textAlign: 'center', background: activeLimit === 'night' ? 'rgba(99,102,241,0.15)' : 'rgba(251,191,36,0.15)', border: `1px solid ${activeLimit === 'night' ? '#6366f1' : '#fbbf24'}`, borderRadius: '0.75rem', padding: '0.5rem 1rem' }}>
                      <div style={{ fontSize: '1.75rem', fontWeight: '900', color: zone.color, lineHeight: 1 }}>{activeSpeed}</div>
                      <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '600' }}>km/h {activeLimit === 'night' ? '🌙' : '☀️'}</div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    {[
                      { label: '☀️ Day Limit', value: zone.day, key: 'day', color: '#fbbf24' },
                      { label: '🌙 Night Limit', value: zone.night, key: 'night', color: '#6366f1' },
                      { label: '🚨 Excessive', value: zone.excessive, key: 'excessive', color: '#ef4444' },
                    ].map(item => (
                      <div key={item.key} style={{ background: '#0f172a', borderRadius: '0.5rem', padding: '0.75rem', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '0.3rem' }}>{item.label}</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: '800', color: item.color }}>{item.value}</div>
                        <div style={{ fontSize: '0.65rem', color: '#64748b' }}>km/h</div>
                      </div>
                    ))}
                  </div>

                  {/* Speed bar visual */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b', marginBottom: '0.3rem' }}>
                      <span>0</span><span>{zone.excessive} km/h max</span>
                    </div>
                    <div style={{ position: 'relative', height: '8px', background: '#0f172a', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', left: 0, height: '100%', width: `${(zone.night / zone.excessive) * 100}%`, background: '#6366f1', borderRadius: '9999px' }}></div>
                      <div style={{ position: 'absolute', left: 0, height: '100%', width: `${(zone.day / zone.excessive) * 100}%`, background: '#fbbf24', borderRadius: '9999px', opacity: 0.7 }}></div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.4rem', fontSize: '0.7rem' }}>
                      <span style={{ color: '#fbbf24' }}>━ Day {zone.day}</span>
                      <span style={{ color: '#6366f1' }}>━ Night {zone.night}</span>
                      <span style={{ color: '#ef4444' }}>━ Excessive {zone.excessive}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => openEditZone(zone)} style={{ flex: 1, padding: '0.5rem', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.8rem' }}>
                      ✏️ Edit
                    </button>
                    <button onClick={() => deleteZone(zone.id)} style={{ padding: '0.5rem 0.75rem', background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.8rem' }}>
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB: VEHICLE LIMITS ── */}
      {activeTab === 'vehicles' && (
        <div>
          <div style={{ marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.4rem' }}>Vehicle-Specific Speed Limits</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Configure individual speed limits per vehicle. These override zone limits when stricter.</p>
          </div>

          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '1rem', overflow: 'hidden' }}>
            {/* Table header */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr 80px', gap: '1rem', padding: '1rem 1.5rem', background: '#0f172a', borderBottom: '1px solid #334155', fontSize: '0.78rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <div>Vehicle</div>
              <div>☀️ Day Limit</div>
              <div>🌙 Night Limit</div>
              <div>🚨 Excessive</div>
              <div>Active Limit</div>
              <div>Monitor</div>
            </div>

            {vehicleLimits.map((v, i) => (
              <div key={v.id} className="vrow" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr 80px', gap: '1rem', padding: '1.25rem 1.5rem', borderBottom: i < vehicleLimits.length - 1 ? '1px solid #334155' : 'none', alignItems: 'center', background: '#1e293b' }}>
                <div>
                  <div style={{ fontWeight: '700', color: '#f1f5f9', marginBottom: '0.2rem' }}>{v.number}</div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{v.type} · {v.driver}</div>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#fbbf24', minWidth: '40px' }}>{v.dayLimit}</span>
                    <span style={{ fontSize: '0.72rem', color: '#64748b' }}>km/h</span>
                  </div>
                  <input type="range" min="20" max="130" value={v.dayLimit} onChange={e => updateVehicleLimit(v.id, 'dayLimit', parseInt(e.target.value))} style={{ width: '100%' }} />
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#6366f1', minWidth: '40px' }}>{v.nightLimit}</span>
                    <span style={{ fontSize: '0.72rem', color: '#64748b' }}>km/h</span>
                  </div>
                  <input type="range" min="20" max="130" value={v.nightLimit} onChange={e => updateVehicleLimit(v.id, 'nightLimit', parseInt(e.target.value))} style={{ width: '100%' }} />
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#ef4444', minWidth: '40px' }}>{v.excessiveLimit}</span>
                    <span style={{ fontSize: '0.72rem', color: '#64748b' }}>km/h</span>
                  </div>
                  <input type="range" min="30" max="180" value={v.excessiveLimit} onChange={e => updateVehicleLimit(v.id, 'excessiveLimit', parseInt(e.target.value))} style={{ width: '100%' }} />
                </div>

                <div>
                  <div style={{ padding: '0.4rem 0.75rem', borderRadius: '0.375rem', textAlign: 'center', background: nightMode ? 'rgba(99,102,241,0.15)' : 'rgba(251,191,36,0.15)', color: nightMode ? '#a5b4fc' : '#fbbf24', fontWeight: '700', fontSize: '0.875rem' }}>
                    {nightMode ? v.nightLimit : v.dayLimit} km/h
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <div onClick={() => updateVehicleLimit(v.id, 'enabled', !v.enabled)} style={{ width: '40px', height: '22px', background: v.enabled ? '#10b981' : '#334155', borderRadius: '9999px', position: 'relative', cursor: 'pointer', transition: 'background 0.2s' }}>
                    <div style={{ position: 'absolute', top: '3px', left: v.enabled ? '20px' : '3px', width: '16px', height: '16px', background: 'white', borderRadius: '50%', transition: 'left 0.2s' }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB: VIOLATIONS ── */}
      {activeTab === 'violations' && (
        <div>
          <div style={{ marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.4rem' }}>Speed Violations</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Recent speed limit violations across all vehicles and zones</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {DUMMY_VIOLATIONS.map(v => {
              const overBy = v.speed - v.limit;
              const pct = Math.min((v.speed / (v.limit * 1.8)) * 100, 100);
              return (
                <div key={v.id} style={{ background: '#1e293b', border: '1px solid #334155', borderLeft: `4px solid ${severityColor[v.severity]}`, borderRadius: '0.75rem', padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                      <div style={{ fontSize: '2rem', lineHeight: 1 }}>{v.type === 'excessive' ? '🚨' : '⚠️'}</div>
                      <div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: '700', fontSize: '1rem', color: '#f1f5f9' }}>{v.vehicle}</span>
                          <span style={{ padding: '0.15rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700', background: severityBg[v.severity], color: severityColor[v.severity] }}>
                            {v.severity.toUpperCase()}
                          </span>
                          <span style={{ padding: '0.15rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700', background: v.type === 'excessive' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)', color: v.type === 'excessive' ? '#ef4444' : '#f59e0b' }}>
                            {v.type === 'excessive' ? 'EXCESSIVE SPEED' : 'OVERSPEED'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.4rem' }}>
                          👤 {v.driver}  ·  📍 {v.zone}  ·  🕐 {v.time}
                        </div>
                        <div style={{ fontSize: '0.8rem' }}>
                          <span style={{ color: '#ef4444', fontWeight: '700' }}>{v.speed} km/h</span>
                          <span style={{ color: '#64748b' }}> vs limit </span>
                          <span style={{ color: '#10b981', fontWeight: '700' }}>{v.limit} km/h</span>
                          <span style={{ color: '#f59e0b', fontWeight: '700' }}> (+{overBy} km/h over)</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'center', minWidth: '80px' }}>
                      <div style={{ fontSize: '2rem', fontWeight: '900', color: severityColor[v.severity], lineHeight: 1 }}>{v.speed}</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>km/h</div>
                    </div>
                  </div>

                  {/* Speed bar */}
                  <div style={{ marginTop: '1rem' }}>
                    <div style={{ background: '#0f172a', borderRadius: '9999px', height: '8px', overflow: 'hidden', position: 'relative' }}>
                      <div style={{ position: 'absolute', left: 0, height: '100%', width: `${(v.limit / (v.limit * 1.8)) * 100}%`, background: '#10b981', borderRadius: '9999px' }}></div>
                      <div style={{ position: 'absolute', left: 0, height: '100%', width: `${pct}%`, background: severityColor[v.severity], borderRadius: '9999px', opacity: 0.7 }}></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#64748b', marginTop: '0.3rem' }}>
                      <span style={{ color: '#10b981' }}>Limit: {v.limit} km/h</span>
                      <span style={{ color: severityColor[v.severity] }}>Recorded: {v.speed} km/h</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB: SUMMARY ── */}
      {activeTab === 'summary' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '-0.75rem' }}>Speed Limit Summary</h2>

          {/* Zone limits table */}
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '1rem', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #334155' }}>
              <h3 style={{ fontWeight: '700', fontSize: '1rem' }}>🗺️ All Zone Limits</h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#0f172a' }}>
                    {['Zone', 'Type', '☀️ Day', '🌙 Night', '🚨 Excessive', 'Status'].map(h => (
                      <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid #334155' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {zones.map((z, i) => (
                    <tr key={z.id} className="vrow" style={{ borderBottom: i < zones.length - 1 ? '1px solid #334155' : 'none', background: '#1e293b' }}>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: z.color, flexShrink: 0 }}></div>
                          <span style={{ fontWeight: '600', color: '#f1f5f9' }}>{z.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span style={{ padding: '0.2rem 0.5rem', background: `${z.color}22`, color: z.color, borderRadius: '0.25rem', fontSize: '0.72rem', fontWeight: '700' }}>
                          {ZONE_TYPE_ICONS[z.type]} {z.type}
                        </span>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: '700', color: '#fbbf24' }}>{z.day} km/h</td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: '700', color: '#6366f1' }}>{z.night} km/h</td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: '700', color: '#ef4444' }}>{z.excessive} km/h</td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span style={{ padding: '0.2rem 0.5rem', background: 'rgba(16,185,129,0.1)', color: '#10b981', borderRadius: '0.25rem', fontSize: '0.72rem', fontWeight: '700' }}>
                          ✅ Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Violations by vehicle */}
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '1rem', padding: '1.5rem' }}>
            <h3 style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '1.25rem' }}>🚛 Violations by Vehicle</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {DUMMY_VEHICLES.map(v => {
                const count = DUMMY_VIOLATIONS.filter(vio => vio.vehicle === v.number).length;
                const critical = DUMMY_VIOLATIONS.filter(vio => vio.vehicle === v.number && vio.type === 'excessive').length;
                const pct = Math.min((count / 4) * 100, 100);
                return (
                  <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: '#0f172a', borderRadius: '0.5rem' }}>
                    <div style={{ minWidth: '150px', fontSize: '0.875rem', fontWeight: '600' }}>{v.number}</div>
                    <div style={{ flex: 1, background: '#1e293b', borderRadius: '9999px', height: '10px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: count > 2 ? '#ef4444' : count > 0 ? '#f59e0b' : '#10b981', borderRadius: '9999px', transition: 'width 0.5s' }}></div>
                    </div>
                    <div style={{ minWidth: '100px', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <span style={{ padding: '0.2rem 0.5rem', background: 'rgba(245,158,11,0.15)', color: '#f59e0b', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '700' }}>{count} total</span>
                      {critical > 0 && <span style={{ padding: '0.2rem 0.5rem', background: 'rgba(239,68,68,0.15)', color: '#ef4444', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '700' }}>{critical} critical</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Zone Edit/Add Modal */}
      {showZoneModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: '1rem' }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '1rem', padding: '2rem', width: '500px', maxWidth: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.6)', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ color: '#f1f5f9', marginBottom: '1.5rem', fontSize: '1.375rem' }}>
              {editingZone ? '✏️ Edit Zone' : '➕ Add Speed Zone'}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem', fontWeight: '600', textTransform: 'uppercase' }}>Zone Name *</label>
                <input type="text" value={editForm.name || ''} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. City Center, Highway NH-1..." style={{ width: '100%', padding: '0.75rem', background: '#0f172a', border: '1px solid #334155', borderRadius: '0.5rem', color: '#f1f5f9', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem', fontWeight: '600', textTransform: 'uppercase' }}>Zone Type</label>
                <select value={editForm.type || 'urban'} onChange={e => setEditForm(f => ({ ...f, type: e.target.value }))} style={{ width: '100%', padding: '0.75rem', background: '#0f172a', border: '1px solid #334155', borderRadius: '0.5rem', color: '#f1f5f9', fontSize: '1rem', outline: 'none' }}>
                  {Object.entries(ZONE_TYPE_ICONS).map(([k, icon]) => (
                    <option key={k} value={k}>{icon} {k.charAt(0).toUpperCase() + k.slice(1)}</option>
                  ))}
                </select>
              </div>

              {[
                { label: '☀️ Day Speed Limit (km/h)', key: 'day', min: 10, max: 140, color: '#fbbf24' },
                { label: '🌙 Night Speed Limit (km/h)', key: 'night', min: 10, max: 140, color: '#6366f1' },
                { label: '🚨 Excessive Overspeed Threshold (km/h)', key: 'excessive', min: 20, max: 200, color: '#ef4444' },
              ].map(field => (
                <div key={field.key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <label style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase' }}>{field.label}</label>
                    <span style={{ fontSize: '1.25rem', fontWeight: '800', color: field.color }}>{editForm[field.key] || 0} km/h</span>
                  </div>
                  <input type="range" min={field.min} max={field.max} value={editForm[field.key] || field.min} onChange={e => setEditForm(f => ({ ...f, [field.key]: parseInt(e.target.value) }))} style={{ width: '100%', accentColor: field.color }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#475569' }}>
                    <span>{field.min}</span><span>{field.max}</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button onClick={() => setShowZoneModal(false)} style={{ flex: 1, padding: '0.75rem', background: 'transparent', border: '1px solid #334155', borderRadius: '0.5rem', color: '#94a3b8', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
              <button onClick={saveZone} disabled={!editForm.name?.trim()} style={{ flex: 2, padding: '0.75rem', background: editForm.name?.trim() ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : '#1e3a5f', border: 'none', borderRadius: '0.5rem', color: editForm.name?.trim() ? 'white' : '#64748b', fontWeight: '700', cursor: editForm.name?.trim() ? 'pointer' : 'not-allowed' }}>
                {editingZone ? '✅ Save Changes' : '✅ Create Zone'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
