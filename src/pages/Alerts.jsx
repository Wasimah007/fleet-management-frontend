import React, { useState, useEffect } from 'react';
import './Alerts.css';

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all'); // all, high, medium, low
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, 15000); // Refresh every 15 seconds
    return () => clearInterval(interval);
  }, [filter]);

  const loadAlerts = async () => {
    try {
      let url = 'http://localhost:8000/api/alerts/';
      if (filter === 'high' || filter === 'medium' || filter === 'low') {
        url = `http://localhost:8000/api/alerts/severity/${filter}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const getAlertIcon = (type) => {
    const icons = {
      'Overspeed': '🚨',
      'Excessive Idle': '⏸️',
      'Geofence Violation': '📍',
      'Maintenance Due': '🔧',
      'Harsh Braking': '🛑',
      'Harsh Acceleration': '⚡'
    };
    return icons[type] || '⚠️';
  };

  const activeAlerts = alerts.filter(a => a.status === 'Active');
  const resolvedAlerts = alerts.filter(a => a.status === 'Resolved');

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading alerts...</p>
      </div>
    );
  }

  return (
    <div className="alerts-page">
      <div className="page-header">
        <div>
          <h1>Alerts & Notifications</h1>
          <p className="subtitle">
            {activeAlerts.length} active alerts · {resolvedAlerts.length} resolved
          </p>
        </div>
        <button className="refresh-btn" onClick={loadAlerts}>
          🔄 Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="alert-stats">
        <div className="stat-card">
          <div className="stat-icon high">🔴</div>
          <div className="stat-content">
            <div className="stat-value">
              {alerts.filter(a => a.severity === 'High' && a.status === 'Active').length}
            </div>
            <div className="stat-label">High Priority</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon medium">🟡</div>
          <div className="stat-content">
            <div className="stat-value">
              {alerts.filter(a => a.severity === 'Medium' && a.status === 'Active').length}
            </div>
            <div className="stat-label">Medium Priority</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon low">🔵</div>
          <div className="stat-content">
            <div className="stat-value">
              {alerts.filter(a => a.severity === 'Low' && a.status === 'Active').length}
            </div>
            <div className="stat-label">Low Priority</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-value">{resolvedAlerts.length}</div>
            <div className="stat-label">Resolved</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button 
          className={`tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Alerts
        </button>
        <button 
          className={`tab high ${filter === 'high' ? 'active' : ''}`}
          onClick={() => setFilter('high')}
        >
          High
        </button>
        <button 
          className={`tab medium ${filter === 'medium' ? 'active' : ''}`}
          onClick={() => setFilter('medium')}
        >
          Medium
        </button>
        <button 
          className={`tab low ${filter === 'low' ? 'active' : ''}`}
          onClick={() => setFilter('low')}
        >
          Low
        </button>
      </div>

      {/* Alerts List */}
      <div className="alerts-container">
        {/* Active Alerts */}
        {activeAlerts.length > 0 && (
          <div className="alerts-section">
            <h3 className="section-title">🔔 Active Alerts ({activeAlerts.length})</h3>
            <div className="alerts-list">
              {activeAlerts.map((alert) => (
                <div key={alert.id} className={`alert-card ${alert.severity.toLowerCase()}`}>
                  <div className="alert-header">
                    <div className="alert-icon">
                      {getAlertIcon(alert.type)}
                    </div>
                    <div className="alert-main">
                      <div className="alert-type-row">
                        <span className="alert-type">{alert.type}</span>
                        <span className={`severity-badge ${alert.severity.toLowerCase()}`}>
                          {alert.severity}
                        </span>
                      </div>
                      <div className="alert-message">{alert.message}</div>
                    </div>
                  </div>

                  <div className="alert-details">
                    <div className="detail-item">
                      <span className="detail-icon">🚛</span>
                      <span className="detail-text">{alert.vehicle_number}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">👤</span>
                      <span className="detail-text">{alert.driver_name}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">📍</span>
                      <span className="detail-text">
                        {alert.location ? `${alert.location.lat.toFixed(4)}, ${alert.location.lng.toFixed(4)}` : 'N/A'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">🕐</span>
                      <span className="detail-text">{formatDate(alert.timestamp)}</span>
                    </div>
                  </div>

                  <button className="resolve-btn">Mark as Resolved</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resolved Alerts */}
        {resolvedAlerts.length > 0 && (
          <div className="alerts-section">
            <h3 className="section-title">✅ Resolved Alerts ({resolvedAlerts.length})</h3>
            <div className="alerts-list">
              {resolvedAlerts.map((alert) => (
                <div key={alert.id} className="alert-card resolved">
                  <div className="alert-header">
                    <div className="alert-icon">{getAlertIcon(alert.type)}</div>
                    <div className="alert-main">
                      <div className="alert-type-row">
                        <span className="alert-type">{alert.type}</span>
                        <span className="severity-badge resolved">Resolved</span>
                      </div>
                      <div className="alert-message">{alert.message}</div>
                    </div>
                  </div>

                  <div className="alert-details">
                    <div className="detail-item">
                      <span className="detail-icon">🚛</span>
                      <span className="detail-text">{alert.vehicle_number}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">🕐</span>
                      <span className="detail-text">{formatDate(alert.timestamp)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {alerts.length === 0 && (
          <div className="no-alerts">
            <div className="no-alerts-icon">✅</div>
            <h3>No Alerts</h3>
            <p>All clear! No alerts at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Alerts;