import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './navigation.css';



// --- DỮ LIỆU MENU (GIỮ NGUYÊN) ---
const menuData = {
  Industries: {
    type: 'sidebar',
    tabs: [
      {
        name: 'Public Safety',
        content: [
          { title: 'Law Enforcement', items: ['Situational Awareness', 'First Response', 'Collision Reconstruction'] },
          { title: 'Firefighting', items: ['Urban Fires', 'Wildfires', 'Additional Response'] },
          { title: 'Emergency Response', items: ['Disaster Response'] },
          { title: 'Search and Rescue', items: ['Search and Rescue'] },
          { title: 'Private Security', items: ['Private Security'] }
        ],
        footerLink: 'Learn more about Public Safety solutions >'
      },
      {
        name: 'Geospatial',
        content: [
          { title: 'Surveying & Mapping', items: ['Land Surveying', 'Urban Planning', 'Cadastral Surveying'] },
          { title: 'AEC', items: ['Construction Monitoring', 'Site Progression', '3D Modeling'] },
          { title: 'Natural Resources', items: ['Forestry Management', 'Environmental Monitoring'] }
        ],
        footerLink: 'Learn more about Geospatial solutions >'
      },
      {
        name: 'Inspection',
        content: [
          { title: 'Energy', items: ['Powerline Inspection', 'Solar Farm Inspection', 'Wind Turbine Inspection'] },
          { title: 'Oil & Gas', items: ['Pipeline Inspection', 'Refinery Inspection'] },
          { title: 'Infrastructure', items: ['Bridge Inspection', 'Road Inspection', 'Building Façade'] }
        ],
        footerLink: 'Learn more about Inspection solutions >'
      }
    ]
  },
  Products: {
    type: 'grid',
    columns: [
      { category: 'Drones', desc: 'Aerial tools for your daily tasks', items: ['DJI Matrice 400', 'Matrice 350 RTK', 'DJI Matrice 4 Series', 'DJI Mavic 3 Enterprise Series', 'Matrice 30 Series', 'DJI FlyCart 30'] },
      { category: 'Payloads', desc: 'Gather data from multiple angles', items: ['Zenmuse L2', 'Zenmuse H30 Series', 'Zenmuse H20N', 'Zenmuse P1', 'Zenmuse H20 Series'] },
      { category: 'Remote Drone Operation', desc: 'For Roads Less Traveled', items: ['DJI Dock 3', 'DJI Dock 2', 'DJI Dock'] },
      { category: 'Software', desc: 'Create digital transformation', items: ['DJI FlightHub 2', 'DJI Terra', 'DJI Modify'] }
    ]
  },
  Ecosystem: {
    type: 'simple',
    columns: [
      { title: 'Ecosystem Solution Catalogue', desc: 'Learn DJI Ecosystem Solution to Expand Drone Application' },
      { title: 'DJI Developer', desc: 'Automate DJI Drones with Powerful Customization Tools' }
    ]
  },
  Insights: {
    type: 'simple',
    columns: [
      { title: 'Blogs', desc: 'The latest on enterprise drones' },
      { title: 'Users Stories', desc: 'How industry leaders are putting drones to work' },
      { title: 'News', desc: 'Stay informed with the latest Enterprise drone trends' },
      { title: 'Rescue Map', desc: 'Drone have helped rescue people around the world' }
    ]
  },
  Support: {
    type: 'simple',
    columns: [
      { title: 'Data Security', desc: 'Put Your Data First', link: '/data-security' },
      { title: 'Service Request and Inquiry', desc: 'Start your service journey', link: '/service-request' },
      { title: 'DJI Care Enterprise', desc: 'Comprehensive Fleet Protection', link: '/care' },
      { title: 'UTC Training', desc: 'UAS Training Center' },
      { title: 'Fly Safe', desc: 'Tips, Regulations, and Geo Unlocking' },
      { title: 'DJI Maintenance Program', desc: 'Keep Your Fleet Online' }
    ]
  }
};

const Navigation = () => {
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState(0);

  useEffect(() => {
    setActiveSubTab(0);
  }, [hoveredMenu]);

  const handleMouseEnter = (menuName) => {
    if (menuData[menuName]) {
      setHoveredMenu(menuName);
    } else {
      setHoveredMenu(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredMenu(null);
  };

  return (
    <nav className="navbar" onMouseLeave={handleMouseLeave}>
      <div className="nav-container">
        <div className="nav-wrapper">

          {/* LOGO */}
          <Link to="/" className="nav-logo">
            <span className="logo-text">DJI</span>
            <span className="logo-sub">Enterprise</span>
          </Link>

          {/* DESKTOP MENU */}
          <div className="nav-menu-desktop">
            {['Industries', 'Products', 'Ecosystem', 'Learning Center', 'Insights', 'Events', 'Support'].map((item) => (
              <div
                key={item}
                className="nav-item"
                onMouseEnter={() => handleMouseEnter(item)}
              >
                <a
                  href="#"
                  className={`nav-link ${hoveredMenu === item ? 'active' : ''}`}
                >
                  {item}
                </a>
              </div>
            ))}
          </div>

          {/* RIGHT BUTTONS */}
          <div className="nav-buttons">
            <Link to="/contact" className="btn-contact">
              Contact Us
            </Link>

            <a href="#" className="btn-store">Store</a>
          </div>

          {/* MOBILE TOGGLE */}
          <div className="nav-mobile-toggle">
            <button className="toggle-btn" onClick={() => setIsOpenMobile(!isOpenMobile)}>
              <svg className="icon-menu" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* --- MEGA MENU DROPDOWN --- */}
      {hoveredMenu && menuData[hoveredMenu] && (
        <div
          className="mega-menu-overlay"
          onMouseEnter={() => setHoveredMenu(hoveredMenu)}
        >
          <div className="mega-menu-content">

            {/* 1. LAYOUT: SIDEBAR (Industries) */}
            {menuData[hoveredMenu].type === 'sidebar' && (
              <div className="mm-sidebar-layout">
                {/* CỘT TRÁI */}
                <div className="mm-sidebar">
                  {menuData[hoveredMenu].tabs.map((tab, idx) => (
                    <div
                      key={idx}
                      onMouseEnter={() => setActiveSubTab(idx)}
                      className={`mm-tab-item ${activeSubTab === idx ? 'active' : ''}`}
                    >
                      {tab.name}
                    </div>
                  ))}
                </div>

                {/* CỘT PHẢI */}
                <div className="mm-content-area">
                  <div className="mm-grid-4">
                    {menuData[hoveredMenu].tabs[activeSubTab].content.map((col, idx) => (
                      <div key={idx}>
                        <h4 className="mm-column-title">{col.title}</h4>
                        <ul className="mm-list">
                          {col.items.map((subItem, sIdx) => (
                            <li key={sIdx}>
                              <a href="#" className="mm-list-link">{subItem}</a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Footer Link */}
                  <div className="mm-footer-link-wrapper">
                    {hoveredMenu === 'Industries' && activeSubTab === 0 ? (
                      <Link
                        to="/industries/public-safety"
                        className="mm-footer-link"
                        onClick={() => setHoveredMenu(null)}
                      >
                        {menuData[hoveredMenu].tabs[activeSubTab].footerLink}
                      </Link>
                    ) : (
                      <a href="#" className="mm-footer-link">
                        {menuData[hoveredMenu].tabs[activeSubTab].footerLink}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 2. LAYOUT: GRID (Products) */}
            {menuData[hoveredMenu].type === 'grid' && (
              <div className="mm-grid-4">
                {menuData[hoveredMenu].columns.map((col, idx) => (
                  <div key={idx} className="mm-product-item">
                    <div className="mm-product-header">
                      <div className="mm-product-icon"></div>
                      <div>
                        <h4 className="mm-column-title" style={{ marginBottom: '4px' }}>{col.category}</h4>
                        <p className="mm-product-desc">{col.desc}</p>
                      </div>
                    </div>
                    <ul className="mm-list mm-product-list">
                      {col.items.map((item, iIdx) => (
                        <li key={iIdx}>
                          <a href="#" className="mm-list-link">{item}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {/* 3. LAYOUT: SIMPLE (Support/Insights) */}
            {menuData[hoveredMenu].type === 'simple' && (
              <div className="mm-grid-4">
                {menuData[hoveredMenu].columns.map((col, idx) => (
                  <div key={idx} className="mm-simple-col">
                    {col.link ? (
                      <Link
                        to={col.link}
                        className="mm-simple-desc"
                        onClick={() => setHoveredMenu(null)}
                      >
                        <strong>{col.title}</strong>
                        <div>{col.desc}</div>
                      </Link>
                    ) : (
                      <div className="mm-simple-desc">
                        <strong>{col.title}</strong>
                        <div>{col.desc}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}


          </div>
        </div>
      )}

      {/* MOBILE MENU */}
      {isOpenMobile && (
        <div className="mobile-menu-drawer">
          <div style={{ textAlign: 'center', color: '#6b7280', marginTop: '40px' }}>
            Mobile Navigation Content
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;