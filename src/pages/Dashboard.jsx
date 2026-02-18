import React, { useState, useEffect } from 'react';
import './Dashboard.css';

function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
    // Refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/dashboard/kpis');
      if (!response.ok) throw new Error('Failed to fetch data');
      const data = await response.json();
      setKpis(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>⚠️ Cannot Connect to Backend</h2>
        <p>Error: {error}</p>
        <p>Make sure the backend is running at http://localhost:8000</p>
        <button onClick={loadData}>Retry</button>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="subtitle">Real-time fleet management overview</p>
        </div>
        <button className="refresh-btn" onClick={loadData}>
          🔄 Refresh
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-grid">
        <div className="kpi-card blue">
          <div className="kpi-icon">🚛</div>
          <div className="kpi-content">
            <div className="kpi-label">Total Vehicles</div>
            <div className="kpi-value">{kpis.total_vehicles}</div>
            <div className="kpi-change positive">In fleet</div>
          </div>
        </div>

        <div className="kpi-card green">
          <div className="kpi-icon">✅</div>
          <div className="kpi-content">
            <div className="kpi-label">Active Vehicles</div>
            <div className="kpi-value">{kpis.active_vehicles}</div>
            <div className="kpi-change positive">Currently running</div>
          </div>
        </div>

        <div className="kpi-card orange">
          <div className="kpi-icon">⏸️</div>
          <div className="kpi-content">
            <div className="kpi-label">Idle Vehicles</div>
            <div className="kpi-value">{kpis.idle_vehicles}</div>
            <div className="kpi-change warning">Engine on, not moving</div>
          </div>
        </div>

        <div className="kpi-card purple">
          <div className="kpi-icon">📏</div>
          <div className="kpi-content">
            <div className="kpi-label">Distance Today</div>
            <div className="kpi-value">{kpis.total_distance_today?.toFixed(1)}</div>
            <div className="kpi-unit">kilometers</div>
          </div>
        </div>

        <div className="kpi-card cyan">
          <div className="kpi-icon">⛽</div>
          <div className="kpi-content">
            <div className="kpi-label">Fuel Consumed</div>
            <div className="kpi-value">{kpis.total_fuel_today?.toFixed(1)}</div>
            <div className="kpi-unit">liters today</div>
          </div>
        </div>

        <div className="kpi-card teal">
          <div className="kpi-icon">⭐</div>
          <div className="kpi-content">
            <div className="kpi-label">Avg Driver Score</div>
            <div className="kpi-value">{kpis.avg_driver_score}</div>
            <div className="kpi-unit">out of 100</div>
          </div>
        </div>

        <div className="kpi-card yellow">
          <div className="kpi-icon">⚠️</div>
          <div className="kpi-content">
            <div className="kpi-label">Harsh Events</div>
            <div className="kpi-value">{kpis.harsh_events_today}</div>
            <div className="kpi-change warning">Today</div>
          </div>
        </div>

        <div className="kpi-card red">
          <div className="kpi-icon">🔔</div>
          <div className="kpi-content">
            <div className="kpi-label">Active Alerts</div>
            <div className="kpi-value">{kpis.active_alerts}</div>
            <div className="kpi-change negative">Require attention</div>
          </div>
        </div>
      </div>

      {/* Fleet Summary */}
      <div className="summary-cards">
        <div className="summary-card">
          <h3>🔧 Maintenance</h3>
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-value">{kpis.maintenance_due}</span>
              <span className="stat-label">Due Soon</span>
            </div>
            <div className="stat">
              <span className="stat-value">{kpis.vehicles_in_maintenance}</span>
              <span className="stat-label">In Service</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <h3>📍 Geofencing</h3>
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-value">{kpis.vehicles_in_geofence}</span>
              <span className="stat-label">Inside Zones</span>
            </div>
            <div className="stat">
              <span className="stat-value">{kpis.total_vehicles - kpis.vehicles_in_geofence}</span>
              <span className="stat-label">Outside Zones</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <h3>📊 Performance</h3>
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-value">{((kpis.total_distance_today / kpis.total_fuel_today) || 0).toFixed(1)}</span>
              <span className="stat-label">Avg Mileage (km/L)</span>
            </div>
            <div className="stat">
              <span className="stat-value">{((kpis.active_vehicles / kpis.total_vehicles) * 100).toFixed(0)}%</span>
              <span className="stat-label">Fleet Utilization</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="quick-links">
        <h3>Quick Access</h3>
        <div className="link-grid">
          <a href="/live-tracking" className="quick-link">
            <span className="link-icon">📍</span>
            <span>Live Tracking</span>
          </a>
          <a href="/vehicles" className="quick-link">
            <span className="link-icon">🚛</span>
            <span>Vehicles</span>
          </a>
          <a href="/drivers" className="quick-link">
            <span className="link-icon">👥</span>
            <span>Drivers</span>
          </a>
          <a href="/alerts" className="quick-link">
            <span className="link-icon">🔔</span>
            <span>Alerts</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
