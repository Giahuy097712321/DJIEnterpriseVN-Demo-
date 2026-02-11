import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './navigation.css';

const API_URL = import.meta.env.VITE_API_URL;

// --- DỮ LIỆU TĨNH BAN ĐẦU (TIẾNG VIỆT) ---
const INITIAL_MENU_DATA = {
  // 1. LĨNH VỰC (Sẽ được API ghi đè dữ liệu thật vào đây)
  "Lĩnh vực": {
    type: 'sidebar',
    tabs: [] // Chờ dữ liệu từ API
  },

  // 2. SẢN PHẨM (Giữ nguyên cấu trúc Product Complex đẹp mắt)
  "Sản phẩm": {
    type: 'product-complex', 
    topRow: [
      {
        category: 'Máy bay không người lái (Drones)',
        desc: 'Công cụ bay cho công việc hàng ngày',
        image: 'https://dji-official-aps.djicdn.com/dps/4f96602e31670977227d6c6501d5c806.png',
        items: ['DJI Matrice 350 RTK', 'DJI Matrice 30 Series', 'DJI Mavic 3 Enterprise', 'DJI FlyCart 30', 'DJI Agras T50']
      },
      {
        category: 'Tải trọng (Payloads)',
        desc: 'Thu thập dữ liệu từ nhiều góc độ',
        image: 'https://dji-official-aps.djicdn.com/dps/09966779350438521503756853609353.png',
        items: ['Zenmuse L2', 'Zenmuse H30 Series', 'Zenmuse H20N', 'Zenmuse P1', 'Zenmuse H20 Series']
      },
      {
        category: 'Vận hành từ xa',
        desc: 'Dành cho những lộ trình ít người qua lại',
        image: 'https://dji-official-aps.djicdn.com/dps/50630573678363785633f8154695029c.png',
        items: ['DJI Dock 2', 'DJI Dock', 'DJI FlightHub 2']
      }
    ],
    bottomRow: [
      {
        category: 'Phần mềm',
        desc: 'Kiến tạo chuyển đổi số',
        image: 'https://dji-official-aps.djicdn.com/dps/55513812239327821633f8154695029c.svg',
        items: ['DJI Terra', 'DJI Modify', 'DJI DeliveryHub']
      },
      {
        category: 'Công nghệ cho Lập trình viên',
        desc: 'Khai phá tiềm năng doanh nghiệp',
        image: 'https://dji-official-aps.djicdn.com/dps/22213812239327821633f8154695029c.svg',
        items: ['Cloud API', 'Mobile SDK', 'Payload SDK']
      },
      {
        category: 'Phụ kiện',
        desc: 'Mở rộng khả năng của bạn',
        image: 'https://dji-official-aps.djicdn.com/dps/15513812239327821633f8154695029c.svg',
        items: ['DJI FlightHub 2 AIO', 'Manifold 3', 'Trạm di động D-RTK 3']
      }
    ]
  },

  // 3. HỆ SINH THÁI
  "Hệ sinh thái": {
    type: 'ecosystem-compact',
    columns: [
      { title: 'Danh mục giải pháp hệ sinh thái', desc: 'Tìm hiểu giải pháp DJI Ecosystem để mở rộng ứng dụng Drone' },
      { title: 'DJI Developer', desc: 'Tự động hóa Drone DJI với các công cụ tùy chỉnh mạnh mẽ' }
    ]
  },

  // 4. HỖ TRỢ
  "Hỗ trợ": {
    type: 'simple',
    columns: [
      { title: 'Bảo mật dữ liệu', desc: 'Đặt dữ liệu của bạn lên hàng đầu', link: '/data-security' },
      { title: 'Yêu cầu dịch vụ', desc: 'Bắt đầu hành trình dịch vụ', link: '/service-request' },
      { title: 'DJI Care Enterprise', desc: 'Bảo vệ đội bay toàn diện', link: '/care' },
      { title: 'Đào tạo UTC', desc: 'Trung tâm đào tạo UAS' },
      { title: 'An toàn bay', desc: 'Mẹo, Quy định và Mở khóa vùng bay' },
      { title: 'Chương trình bảo trì', desc: 'Giữ cho đội bay luôn hoạt động' }
    ]
  },

  // 5. TIN TỨC / GÓC NHÌN
  "Tin tức": {
    type: 'simple',
    columns: [
      { title: 'Blog', desc: 'Thông tin mới nhất về drone doanh nghiệp' },
      { title: 'Câu chuyện người dùng', desc: 'Các nhà lãnh đạo ngành ứng dụng drone như thế nào' },
      { title: 'Tin tức', desc: 'Cập nhật xu hướng drone mới nhất' },
      { title: 'Bản đồ cứu hộ', desc: 'Drone đã giúp cứu người trên khắp thế giới' }
    ]
  }
};

// Hàm helper tạo slug an toàn
const ensureSlug = (name) => {
  if (!name) return "";
  return name.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/([^0-9a-z-\s])/g, "")
    .replace(/(\s+)/g, "-")
    .replace(/^-+/g, "")
    .replace(/-+$/g, "");
};

const Navigation = () => {
  const [menuData, setMenuData] = useState(INITIAL_MENU_DATA);
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState(0);

  // --- GỌI API ĐỂ LẤY DỮ LIỆU ĐỘNG CHO "LĨNH VỰC" ---
  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await fetch(`${API_URL}/api/navigation`);
        const result = await response.json();
        
        // API trả về key là "Industries", ta map nó vào key "Lĩnh vực" của state
        if (result.success && result.data && result.data.Industries) {
          setMenuData(prevData => ({
            ...prevData,
            "Lĩnh vực": result.data.Industries // Ghi đè dữ liệu thật vào đây
          }));
        }
      } catch (error) {
        console.error("Lỗi tải menu Industries:", error);
      }
    };
    fetchIndustries();
  }, []);

  useEffect(() => {
    setActiveSubTab(0);
  }, [hoveredMenu]);

  const handleLinkClick = () => {
    setHoveredMenu(null);
    setIsOpenMobile(false);
  };

  return (
    <nav className="navbar" onMouseLeave={() => setHoveredMenu(null)}>
      <div className="nav-container">
        <div className="nav-wrapper">
           
          {/* LOGO */}
          <Link to="/" className="nav-logo" onClick={handleLinkClick}>
            <span className="logo-text">DJI</span>
            <span className="logo-sub">Enterprise</span>
          </Link>

          {/* DESKTOP MENU (HIỂN THỊ TIẾNG VIỆT) */}
          <div className="nav-menu-desktop">
            {/* List các mục menu: Lĩnh vực, Sản phẩm, ..., + Trung tâm đào tạo, Sự kiện */}
            {Object.keys(menuData).concat(['Trung tâm đào tạo', 'Sự kiện']).map((item) => (
              <div 
                key={item}
                className="nav-item"
                onMouseEnter={() => menuData[item] ? setHoveredMenu(item) : setHoveredMenu(null)}
              >
                {/* Xử lý link ngoài cho Trung tâm đào tạo */}
                {item === 'Trung tâm đào tạo' ? (
                   <a href="https://uavtrainningcenter.vn/" target="_blank" rel="noreferrer" className="nav-link">
                     {item}
                   </a>
                ) : item === 'Sự kiện' ? (
                   <Link to="/events" className="nav-link">{item}</Link>
                ) : (
                   // Các mục có trong menuData (Lĩnh vực, Sản phẩm...)
                   <Link 
                      to={menuData[item]?.type === 'sidebar' ? '/industries' : '#'} 
                      className={`nav-link ${hoveredMenu === item ? 'active' : ''}`}
                      onClick={(e) => {
                         // Nếu không phải là link trang chủ industries thì chặn click để hiện mega menu
                         if(menuData[item]?.type !== 'sidebar') e.preventDefault();
                         else handleLinkClick();
                      }}
                   >
                     {item}
                   </Link>
                )}
              </div>
            ))}
          </div>

          {/* NÚT BÊN PHẢI */}
          <div className="nav-buttons">
            <Link to="/contact" className="btn-contact">Liên hệ</Link>
            <a href="#" className="btn-store">Cửa hàng</a>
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

      {/* --- MEGA MENU DROPDOWN AREA --- */}
      {hoveredMenu && menuData[hoveredMenu] && (
        <div 
            className="mega-menu-overlay"
            onMouseEnter={() => setHoveredMenu(hoveredMenu)}
            onMouseLeave={() => setHoveredMenu(null)}
        >
          <div className="mega-menu-content">
            
            {/* 1. LAYOUT: SIDEBAR (Dùng cho "Lĩnh vực" - Dữ liệu động từ API) */}
            {menuData[hoveredMenu].type === 'sidebar' && (
              <div className="mm-sidebar-layout">
                <div className="mm-sidebar">
                  {menuData[hoveredMenu].tabs?.map((tab, idx) => (
                    <div 
                      key={tab.id || idx} 
                      onMouseEnter={() => setActiveSubTab(idx)}
                      className={`mm-tab-item ${activeSubTab === idx ? 'active' : ''}`}
                    >
                      {tab.name}
                    </div>
                  ))}
                </div>
                
                <div className="mm-content-area">
                  {menuData[hoveredMenu].tabs[activeSubTab] && (
                    <>
                      <div className="mm-grid-5">
                        {menuData[hoveredMenu].tabs[activeSubTab].content?.map((col, idx) => (
                          <div key={idx}>
                            <h4 className="mm-column-title">{col.title}</h4>
                            <ul className="mm-list">
                              {col.items?.map((subItem, sIdx) => {
                                // Xử lý Link động
                                const subSlug = subItem.slug || ensureSlug(subItem.label || subItem.name || subItem);
                                const subPath = subItem.path || `/industries/${subSlug}`;
                                const label = typeof subItem === 'object' ? (subItem.label || subItem.name) : subItem;

                                return (
                                  <li key={sIdx}>
                                     <Link to={subPath} className="mm-list-link" onClick={handleLinkClick}>
                                        {label}
                                     </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {/* Footer Link */}
                      <div className="mm-footer-link-wrapper">
                         {(() => {
                            const tab = menuData[hoveredMenu].tabs[activeSubTab];
                            let footerPath = "#";
                            let footerLabel = `Tìm hiểu thêm về giải pháp ${tab.name} >`;

                            if (tab.footerLink) {
                               if (typeof tab.footerLink === 'string') footerPath = tab.footerLink;
                               else {
                                  footerPath = tab.footerLink.path || footerPath;
                                  footerLabel = tab.footerLink.label || footerLabel;
                               }
                            } else {
                               const tabSlug = tab.slug || ensureSlug(tab.name);
                               footerPath = `/industries/${tabSlug}`;
                            }

                            return (
                               <Link to={footerPath} className="mm-footer-link" onClick={handleLinkClick}>
                                  {footerLabel}
                               </Link>
                            );
                         })()}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* 2. LAYOUT: PRODUCT COMPLEX (Dùng cho "Sản phẩm") */}
            {menuData[hoveredMenu].type === 'product-complex' && (
              <div className="mm-product-layout">
                <div className="mm-prod-row">
                  {menuData[hoveredMenu].topRow.map((col, idx) => (
                    <div key={idx} className="mm-prod-card">
                      <div className="mm-prod-img-wrapper"><img src={col.image} alt={col.category} className="mm-prod-img" /></div>
                      <div className="mm-prod-content">
                        <h4 className="mm-prod-category">{col.category}</h4>
                        <p className="mm-prod-desc">{col.desc}</p>
                        <ul className="mm-prod-list">
                          {col.items.map((item, iIdx) => (<li key={iIdx} className="mm-prod-item"><a href="#" className="mm-prod-link">{item}</a></li>))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mm-prod-divider"></div>
                <div className="mm-prod-row">
                  {menuData[hoveredMenu].bottomRow.map((col, idx) => (
                    <div key={idx} className="mm-prod-card">
                      <div className="mm-prod-img-wrapper"><img src={col.image} alt={col.category} className="mm-prod-icon" /></div>
                      <div className="mm-prod-content">
                        <h4 className="mm-prod-category">{col.category}</h4>
                        <p className="mm-prod-desc">{col.desc}</p>
                        <ul className="mm-prod-list">
                          {col.items.map((item, iIdx) => (<li key={iIdx} className="mm-prod-item"><a href="#" className="mm-prod-link">{item}</a></li>))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. LAYOUT: ECOSYSTEM COMPACT (Dùng cho "Hệ sinh thái") */}
            {menuData[hoveredMenu].type === 'ecosystem-compact' && (
              <div className="mm-ecosystem-layout">
                 {menuData[hoveredMenu].columns.map((col, idx) => (
                   <div key={idx} className="mm-ecosystem-col">
                      <h4 className="mm-eco-title">{col.title}</h4>
                      <p className="mm-eco-desc">{col.desc}</p>
                   </div>
                 ))}
              </div>
            )}

             {/* 4. LAYOUT: SIMPLE (Dùng cho "Hỗ trợ" & "Tin tức") */}
             {menuData[hoveredMenu].type === 'simple' && (
              <div className="mm-simple-container">
                 <div className="mm-grid-4">
                    {menuData[hoveredMenu].columns.map((col, idx) => (
                      <div key={idx} className="mm-simple-col">
                          {col.link ? (
                            <Link to={col.link} className="mm-simple-desc" onClick={handleLinkClick}>
                               <h4 className="mm-column-title" style={{marginBottom: '4px'}}>{col.title}</h4>
                               <span>{col.desc}</span>
                            </Link>
                          ) : (
                            <div className="mm-simple-desc">
                               <h4 className="mm-column-title" style={{marginBottom: '4px'}}>{col.title}</h4>
                               <span>{col.desc}</span>
                            </div>
                          )}
                      </div>
                    ))}
                 </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* MOBILE MENU */}
      {isOpenMobile && (
        <div className="mobile-menu-drawer">
           <div className="mobile-menu-placeholder">
              <p style={{padding: 20, textAlign: 'center', color: '#666'}}>
                Menu Mobile đang được cập nhật...
              </p>
           </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;