import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MapPin, 
  Truck, 
  Users, 
  Route as RouteIcon, 
  MapPinned, 
  Bell, 
  FileText,
  Gauge
} from 'lucide-react';
import './Sidebar.css';

const menuItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/live-tracking', icon: MapPin, label: 'Live Tracking' },
  { path: '/vehicles', icon: Truck, label: 'Vehicles' },
  { path: '/drivers', icon: Users, label: 'Drivers' },
  { path: '/trips', icon: RouteIcon, label: 'Trips' },
  { path: '/geofence', icon: MapPinned, label: 'Geofence' },
  { path: '/alerts', icon: Bell, label: 'Alerts' },
  { path: '/reports', icon: FileText, label: 'Reports' },
  { path: '/speed-limits', icon: Gauge, label: 'Speed Limits' },
];

function Sidebar({ isOpen }) {
  const location = useLocation();

  return (
    <aside className={`sidebar ${!isOpen ? 'closed' : ''}`}>
      <div className="sidebar-header">
        <div className="logo">
          <Truck className="logo-icon" />
          <span className="logo-text">Fleet MS</span>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon className="nav-icon" />
              <span className="nav-label">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;