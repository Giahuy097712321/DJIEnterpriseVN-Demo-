import React, { useState } from 'react';
import './navigation.css';

// --- DỮ LIỆU MENU (MÔ PHỎNG THEO HÌNH ẢNH) ---
const menuData = {
  Industries: {
    type: 'sidebar', // Loại menu có sidebar bên trái (giống hình 1)
    sidebar: ['Public Safety', 'Geospatial', 'Inspection'],
    content: [
      {
        title: 'Law Enforcement',
        items: ['Situational Awareness', 'First Response', 'Collision Reconstruction']
      },
      {
        title: 'Firefighting',
        items: ['Urban Fires', 'Wildfires', 'Additional Response']
      },
      {
        title: 'Emergency Response',
        items: ['Disaster Response']
      },
      {
        title: 'Search and Rescue',
        items: ['Search and Rescue']
      },
      {
        title: 'Private Security',
        items: ['Private Security']
      }
    ]
  },
  Products: {
    type: 'grid', // Loại menu lưới icon + text (giống hình 2)
    columns: [
      {
        category: 'Drones',
        desc: 'Aerial tools for your daily tasks',
        items: ['DJI Matrice 400', 'Matrice 350 RTK', 'DJI Matrice 4 Series', 'DJI Mavic 3 Enterprise Series', 'Matrice 30 Series', 'DJI FlyCart 30']
      },
      {
        category: 'Payloads',
        desc: 'Gather data from multiple angles',
        items: ['Zenmuse L2', 'Zenmuse H30 Series', 'Zenmuse H20N', 'Zenmuse P1', 'Zenmuse H20 Series']
      },
      {
        category: 'Remote Drone Operation',
        desc: 'For Roads Less Traveled',
        items: ['DJI Dock 3', 'DJI Dock 2', 'DJI Dock']
      },
      {
        category: 'Software',
        desc: 'Create digital transformation',
        items: ['DJI FlightHub 2', 'DJI Terra', 'DJI Modify']
      }
    ]
  },
  Ecosystem: {
    type: 'simple', // Loại đơn giản (giống hình 3)
    columns: [
      {
        title: 'Ecosystem Solution Catalogue',
        desc: 'Learn DJI Ecosystem Solution to Expand Drone Application'
      },
      {
        title: 'DJI Developer',
        desc: 'Automate DJI Drones with Powerful Customization Tools'
      }
    ]
  },
  Insights: {
    type: 'simple', // Giống hình 4
    columns: [
      { title: 'Blogs', desc: 'The latest on enterprise drones' },
      { title: 'Users Stories', desc: 'How industry leaders are putting drones to work' },
      { title: 'News', desc: 'Stay informed with the latest Enterprise drone trends' },
      { title: 'Rescue Map', desc: 'Drone have helped rescue people around the world' }
    ]
  },
  Support: {
    type: 'simple', // Giống hình 5
    columns: [
      { title: 'Data Security', desc: 'Put Your Data First' },
      { title: 'Service Request and Inquiry', desc: 'Start your service journey' },
      { title: 'DJI Care Enterprise', desc: 'Comprehensive Fleet Protection' },
      { title: 'UTC Training', desc: 'UAS Training Center' },
      { title: 'Fly Safe', desc: 'Tips, Regulations, and Geo Unlocking' },
      { title: 'DJI Maintenance Program', desc: 'Keep Your Fleet Online' }
    ]
  }
};

const Navigation = () => {
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);

  // Xử lý khi chuột vào vùng Navbar
  const handleMouseEnter = (menuName) => {
    if (menuData[menuName]) {
      setHoveredMenu(menuName);
    } else {
      setHoveredMenu(null);
    }
  };

  // Xử lý khi chuột rời khỏi vùng Navbar
  const handleMouseLeave = () => {
    setHoveredMenu(null);
  };

  return (
    <nav 
      className="w-full bg-white border-b border-gray-200 sticky top-0 z-50 font-sans"
      onMouseLeave={handleMouseLeave} // Rời khỏi toàn bộ Nav thì đóng menu
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 relative bg-white z-20">
        <div className="flex justify-between items-center h-[64px]">
          
          {/* --- LEFT: LOGO --- */}
          <div className="flex items-center gap-3 cursor-pointer">
            <span className="dji-logo-font text-3xl text-black">DJI</span>
            <span className="text-sm font-bold text-gray-800 tracking-wide uppercase mt-1">
              Enterprise
            </span>
          </div>

          {/* --- CENTER: MENU (Desktop) --- */}
          <div className="hidden xl:flex h-full items-center space-x-8">
            {['Industries', 'Products', 'Ecosystem', 'Learning Center', 'Insights', 'Events', 'Support'].map((item) => (
              <div 
                key={item}
                className="h-full flex items-center"
                onMouseEnter={() => handleMouseEnter(item)}
              >
                <a
                  href="#"
                  className={`text-[15px] font-medium transition-colors h-full flex items-center border-b-2 
                    ${hoveredMenu === item ? 'text-[#0070D5] border-[#0070D5]' : 'text-gray-700 border-transparent hover:text-[#0070D5]'}`}
                >
                  {item}
                </a>
              </div>
            ))}
          </div>

          {/* --- RIGHT: BUTTONS --- */}
          <div className="hidden md:flex items-center gap-3">
            <a href="#" className="bg-[#F5F5F5] hover:bg-gray-200 text-black text-[12px] font-bold px-4 py-2 rounded transition-colors">
              Contact Us
            </a>
            <a href="#" className="bg-[#0070D5] hover:bg-blue-600 text-white text-[12px] font-bold px-4 py-2 rounded transition-colors">
              Store
            </a>
          </div>

          {/* --- MOBILE TOGGLE --- */}
          <div className="xl:hidden flex items-center">
             <button onClick={() => setIsOpenMobile(!isOpenMobile)}>
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
             </button>
          </div>
        </div>
      </div>

      {/* --- MEGA MENU DROPDOWN AREA --- */}
      {/* Chỉ hiện khi có hoveredMenu và menu đó có dữ liệu */}
      {hoveredMenu && menuData[hoveredMenu] && (
        <div 
            className="absolute left-0 w-full bg-white border-b border-gray-200 shadow-xl z-10 transition-all duration-200 ease-in-out"
            style={{ top: '64px' }}
            onMouseEnter={() => setHoveredMenu(hoveredMenu)} // Giữ menu mở khi chuột ở trong dropdown
        >
          <div className="max-w-[1600px] mx-auto px-6 py-8">
            
            {/* 1. LAYOUT CHO INDUSTRIES (Sidebar trái + Content phải) */}
            {menuData[hoveredMenu].type === 'sidebar' && (
              <div className="flex">
                {/* Sidebar xám bên trái */}
                <div className="w-1/5 bg-gray-50 py-4 pr-4">
                  {menuData[hoveredMenu].sidebar.map((tab, idx) => (
                    <div key={idx} className={`px-4 py-3 cursor-pointer text-sm font-medium ${idx === 0 ? 'bg-white border-l-4 border-[#0070D5] text-[#0070D5] shadow-sm' : 'text-gray-600 hover:text-black'}`}>
                      {tab}
                    </div>
                  ))}
                </div>
                {/* Nội dung bên phải */}
                <div className="w-4/5 pl-8 grid grid-cols-5 gap-8">
                  {menuData[hoveredMenu].content.map((col, idx) => (
                    <div key={idx}>
                      <h4 className="font-bold text-gray-900 mb-3 text-[14px]">{col.title}</h4>
                      <ul className="space-y-2">
                        {col.items.map((subItem, sIdx) => (
                          <li key={sIdx}><a href="#" className="text-[13px] text-gray-500 hover:text-[#0070D5]">{subItem}</a></li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <div className="col-span-5 mt-6 pt-4 border-t border-gray-100">
                    <a href="#" className="text-[#0070D5] text-sm font-medium hover:underline flex items-center gap-1">
                      Learn more about Public Safety solutions &gt;
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* 2. LAYOUT CHO PRODUCTS (Grid cột) */}
            {menuData[hoveredMenu].type === 'grid' && (
              <div className="grid grid-cols-4 gap-8">
                {menuData[hoveredMenu].columns.map((col, idx) => (
                  <div key={idx}>
                    <div className="flex items-start gap-3 mb-4">
                        {/* Placeholder cho hình ảnh sản phẩm */}
                        <div className="w-12 h-12 bg-gray-100 rounded-md flex-shrink-0"></div>
                        <div>
                            <h4 className="font-bold text-gray-900 text-[15px]">{col.category}</h4>
                            <p className="text-xs text-gray-500 mt-1">{col.desc}</p>
                        </div>
                    </div>
                    <ul className="space-y-2 pl-15"> {/* pl-15 để thụt đầu dòng thẳng hàng với text trên */}
                      {col.items.map((item, iIdx) => (
                        <li key={iIdx}><a href="#" className="text-[13px] text-gray-600 hover:text-[#0070D5] block py-0.5">{item}</a></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

             {/* 3. LAYOUT ĐƠN GIẢN (Insights, Ecosystem, Support...) */}
             {menuData[hoveredMenu].type === 'simple' && (
              <div className="grid grid-cols-4 gap-x-12 gap-y-8">
                 {menuData[hoveredMenu].columns.map((col, idx) => (
                   <div key={idx} className="border-l border-gray-100 pl-4 first:border-0 first:pl-0">
                      <h4 className="font-bold text-gray-900 text-[15px] mb-2">{col.title}</h4>
                      <p className="text-[13px] text-gray-500 hover:text-[#0070D5] cursor-pointer">
                        {col.desc}
                      </p>
                   </div>
                 ))}
              </div>
            )}

          </div>
        </div>
      )}

      {/* MOBILE MENU (Giữ nguyên code cũ) */}
      {isOpenMobile && (
        <div className="xl:hidden bg-white border-t border-gray-100 p-4">
           {/* Code mobile menu... */}
           <div className="text-center text-gray-500">Mobile Menu Content Here</div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;