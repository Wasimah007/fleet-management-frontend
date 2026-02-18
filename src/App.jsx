import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './layout/Sidebar';
import Header from './layout/Header';
import Dashboard from './pages/Dashboard';
import LiveTracking from './pages/LiveTracking';
import Vehicles from './pages/Vehicles';
import Drivers from './pages/Drivers';
import Trips from './pages/Trips';
import Geofence from './pages/Geofence';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import './App.css';
import SpeedLimits from './pages/SpeedLimits';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Router>
      <div className="app">
        <Sidebar isOpen={sidebarOpen} />
        <div className={`main-container ${!sidebarOpen ? 'sidebar-closed' : ''}`}>
          <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
          <main className="content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/live-tracking" element={<LiveTracking />} />
              <Route path="/vehicles" element={<Vehicles />} />
              <Route path="/drivers" element={<Drivers />} />
              <Route path="/trips" element={<Trips />} />
              <Route path="/geofence" element={<Geofence />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/reports" element={<Reports />} />
              
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
