import React, { useState, useEffect } from 'react';
import './Vehicles.css';

function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/vehicles/');
      const data = await response.json();
      setVehicles(data);
    } catch (error) {
      console.error('Error loading vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  return (
    <div className="vehicles-page">
      <div className="page-header">
        <h1>Vehicles</h1>
        <p className="subtitle">{vehicles.length} vehicles in your fleet</p>
      </div>

      <div className="vehicles-grid">
        {vehicles.map((vehicle) => (
          <div key={vehicle.id} className={`vehicle-card ${vehicle.status.toLowerCase().replace(' ', '-')}`}>
            <div className="vehicle-header">
              <div className="vehicle-number">{vehicle.vehicle_number}</div>
              <span className={`status-badge ${vehicle.status.toLowerCase().replace(' ', '-')}`}>
                {vehicle.status}
              </span>
            </div>

            <div className="vehicle-info">
              <div className="info-row">
                <span className="label">Type:</span>
                <span className="value">{vehicle.vehicle_type}</span>
              </div>
              <div className="info-row">
                <span className="label">Driver:</span>
                <span className="value">{vehicle.driver_name}</span>
              </div>
              <div className="info-row">
                <span className="label">Engine:</span>
                <span className="value">{vehicle.engine_number}</span>
              </div>
            </div>

            <div className="vehicle-stats">
              <div className="stat">
                <div className="stat-icon">🚗</div>
                <div className="stat-info">
                  <div className="stat-value">{vehicle.speed} km/h</div>
                  <div className="stat-label">Speed</div>
                </div>
              </div>
              <div className="stat">
                <div className="stat-icon">{vehicle.ignition ? '🟢' : '🔴'}</div>
                <div className="stat-info">
                  <div className="stat-value">{vehicle.ignition ? 'ON' : 'OFF'}</div>
                  <div className="stat-label">Engine</div>
                </div>
              </div>
              <div className="stat">
                <div className="stat-icon">📏</div>
                <div className="stat-info">
                  <div className="stat-value">{(vehicle.odometer / 1000).toFixed(0)}k</div>
                  <div className="stat-label">Odometer</div>
                </div>
              </div>
            </div>

            <div className="vehicle-expiry">
              <div className="expiry-item">
                <span className="expiry-label">Insurance:</span>
                <span className="expiry-date">{vehicle.insurance_expiry}</span>
              </div>
              <div className="expiry-item">
                <span className="expiry-label">PUC:</span>
                <span className="expiry-date">{vehicle.puc_expiry}</span>
              </div>
            </div>

            <button className="view-details-btn">View Details →</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Vehicles;
