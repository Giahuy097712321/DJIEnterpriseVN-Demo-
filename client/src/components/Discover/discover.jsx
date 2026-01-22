import React from 'react';
import './discover.css';

const Discover = () => {
  const items = [
    {
      id: 1,
      title: "UTC Training",
      desc: "Get the training you need in the field and online to start your drone program.",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop", // Ảnh người điều khiển drone
      isExternal: true // Icon ô vuông mũi tên
    },
    {
      id: 2,
      title: "Fly Safe",
      desc: "Fly safely and responsibly with the latest tips, regulatory links, and instructional videos.",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop", // Ảnh tay cầm điều khiển/màn hình
      isExternal: true
    },
    {
      id: 3,
      title: "DJI Care Enterprise",
      desc: "An accident protection solution that provides peace of mind for you and your business.",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop", // Ảnh dịch vụ khách hàng/sửa chữa
      isExternal: false // Icon mũi tên thường
    },
    {
      id: 4,
      title: "Learning Center",
      desc: "Webinars, whitepapers, eBooks, and technical documentation to help you get started.",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop", // Ảnh học tập/máy tính bảng
      isExternal: false
    }
  ];

  return (
    <section className="discover-section">
      <div className="discover-container">
        
        <h2 className="discover-title">Discover</h2>

        <div className="discover-grid">
          {items.map((item) => (
            <div key={item.id} className="discover-card group">
              
              {/* Ảnh bên trái */}
              <div className="discover-img-wrapper">
                <img src={item.image} alt={item.title} className="discover-img" />
              </div>

              {/* Nội dung bên phải */}
              <div className="discover-content">
                <h3 className="discover-card-title">{item.title}</h3>
                <p className="discover-desc">{item.desc}</p>
                
                <a href="#" className="discover-link">
                  Learn More
                  {/* Điều kiện hiển thị icon: External (ô vuông) hoặc Arrow (mũi tên) */}
                  {item.isExternal ? (
                    <svg className="discover-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  ) : (
                    <svg className="discover-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </a>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Discover;