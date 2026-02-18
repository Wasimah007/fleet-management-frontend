import React, { useState, useEffect } from 'react';
import './Drivers.css';

function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDrivers();
  }, []);

  const loadDrivers = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/drivers/');
      const data = await response.json();
      setDrivers(data);
    } catch (error) {
      console.error('Error loading drivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'excellent';
    if (score >= 70) return 'good';
    if (score >= 50) return 'average';
    return 'risky';
  };

  const getScoreLabel = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Average';
    return 'Risky';
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  return (
    <div className="drivers-page">
      <div className="page-header">
        <h1>Drivers</h1>
        <p className="subtitle">{drivers.length} drivers in your fleet</p>
      </div>

      <div className="drivers-grid">
        {drivers.map((driver) => (
          <div key={driver.id} className="driver-card">
            <div className="driver-header">
              <div className="driver-avatar">
                {driver.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="driver-info">
                <h3 className="driver-name">{driver.name}</h3>
                <p className="driver-vehicle">{driver.vehicle_number || 'No vehicle assigned'}</p>
              </div>
            </div>

            <div className={`score-circle ${getScoreColor(driver.driver_rating)}`}>
              <div className="score-value">{driver.driver_rating}</div>
              <div className="score-label">{getScoreLabel(driver.driver_rating)}</div>
            </div>

            <div className="driver-details">
              <div className="detail-row">
                <span className="detail-label">License:</span>
                <span className="detail-value">{driver.license_number}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Expires:</span>
                <span className="detail-value">{driver.license_expiry}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Phone:</span>
                <span className="detail-value">{driver.phone}</span>
              </div>
            </div>

            <div className="driver-stats">
              <div className="stat-item">
                <div className="stat-value">{driver.total_trips}</div>
                <div className="stat-label">Total Trips</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{driver.harsh_braking_count}</div>
                <div className="stat-label">Harsh Braking</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{driver.overspeed_count}</div>
                <div className="stat-label">Overspeed</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{driver.total_idle_hours.toFixed(1)}h</div>
                <div className="stat-label">Idle Time</div>
              </div>
            </div>

            <button className="view-details-btn">View Full Report →</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Drivers;
