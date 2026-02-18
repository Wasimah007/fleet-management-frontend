import React from 'react';
import { Menu, Bell, User, Search } from 'lucide-react';
import './Header.css';

function Header({ toggleSidebar }) {
  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-btn" onClick={toggleSidebar}>
          <Menu />
        </button>
        <div className="search-box">
          <Search className="search-icon" />
          <input 
            type="text" 
            placeholder="Search vehicles, drivers..." 
            className="search-input"
          />
        </div>
      </div>
      
      <div className="header-right">
        <button className="icon-btn">
          <Bell />
          <span className="badge">3</span>
        </button>
        <button className="icon-btn user-btn">
          <User />
        </button>
      </div>
    </header>
  );
}

export default Header;
