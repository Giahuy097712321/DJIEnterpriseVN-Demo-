import React from 'react';
import './updates.css';

const Updates = () => {
  const updatesData = [
    {
      id: 1,
      category: "Industry",
      title: "Zenmuse L3 Launches as DJI's First Long-Range, High-Accuracy Aerial LiDAR System",
      image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop", // Ảnh núi non
    },
    {
      id: 2,
      category: "Industry",
      title: "DJI Matrice 400 Sets New Standard for Intelligent and Efficient Long-Endurance Aerial Missions",
      image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1980&auto=format&fit=crop", // Ảnh sa mạc/đất trống
    },
    {
      id: 3,
      category: "Public Safety",
      title: "10 Features All Public Safety Drone Users Should Know, and How to Use Them",
      image: "https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?q=80&w=2069&auto=format&fit=crop", // Ảnh hiện trường tai nạn (mô phỏng)
    },
    {
      id: 4,
      category: "AEC & Surveying",
      title: "Stockpile Measurements with DJI Enterprise Drones and DJI Terra",
      image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=2070&auto=format&fit=crop", // Ảnh công trường xây dựng
    }
  ];

  return (
    <section className="updates-section">
      <div className="updates-container">
        
        <h2 className="updates-title">Latest Updates</h2>

        <div className="updates-grid">
          {updatesData.map((item) => (
            <div key={item.id} className="update-card group">
              
              {/* Phần Ảnh */}
              <div className="update-img-wrapper">
                <img src={item.image} alt={item.title} className="update-img" />
              </div>

              {/* Phần Nội Dung */}
              <div className="update-content">
                <span className="update-category">{item.category}</span>
                <h3 className="update-card-title">{item.title}</h3>
                
                <a href="#" className="update-link">
                  Learn More
                  <svg className="update-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Updates;