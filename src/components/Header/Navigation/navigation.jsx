import React, { useState } from 'react';
import './navigation.css'; // Import file CSS vừa tạo

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: 'Industries', link: '#' },
    { name: 'Products', link: '#' },
    { name: 'Ecosystem', link: '#' },
    { name: 'Learning Center', link: '#' },
    { name: 'Insights', link: '#' },
    { name: 'Events', link: '#' },
    { name: 'Support', link: '#' },
  ];

  return (
    <nav className="w-full bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6">
        <div className="flex justify-between items-center h-[64px]">
          
          {/* --- LEFT: LOGO --- */}
          <div className="flex items-center gap-3 cursor-pointer">
            {/* Logo DJI giả lập bằng text */}
            <span className="dji-logo-font text-3xl text-black">DJI</span>
            <span className="text-sm font-semibold text-gray-800 tracking-wide uppercase mt-1">
              Enterprise
            </span>
          </div>

          {/* --- CENTER: MENU (Desktop) --- */}
          <div className="hidden xl:flex space-x-6">
            {menuItems.map((item) => (
              <a
                key={item.name}
                href={item.link}
                className="text-[14px] text-gray-700 hover:text-[#0070D5] font-medium transition-colors nav-link-hover"
              >
                {item.name}
              </a>
            ))}
          </div>

          {/* --- RIGHT: BUTTONS --- */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="#"
              className="bg-[#F5F5F5] hover:bg-gray-200 text-black text-[12px] font-bold px-4 py-2 rounded transition-colors"
            >
              Contact Us
            </a>
            <a
              href="#"
              className="bg-[#0070D5] hover:bg-blue-600 text-white text-[12px] font-bold px-4 py-2 rounded transition-colors"
            >
              Store
            </a>
          </div>

          {/* --- MOBILE MENU BUTTON --- */}
          <div className="xl:hidden flex items-center">
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 hover:text-black focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

        </div>
      </div>

      {/* --- MOBILE MENU DROPDOWN --- */}
      {isOpen && (
        <div className="xl:hidden bg-white border-t border-gray-100 absolute w-full shadow-lg">
          <div className="px-4 pt-2 pb-4 space-y-1">
            {menuItems.map((item) => (
              <a
                key={item.name}
                href={item.link}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-[#0070D5] hover:bg-gray-50"
              >
                {item.name}
              </a>
            ))}
             <div className="mt-4 flex flex-col gap-2">
                <a href="#" className="text-center w-full bg-[#F5F5F5] text-black py-2 rounded font-bold">Contact Us</a>
                <a href="#" className="text-center w-full bg-[#0070D5] text-white py-2 rounded font-bold">Store</a>
             </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;