import React from 'react';
import './industries.css'; // Import file CSS

const Industries = () => {
  const items = [
    {
      id: 1,
      title: "Public Safety",
      description: "Better serve your communities with accurate and timely aerial intel.",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=2070&auto=format&fit=crop"
    },
    {
      id: 2,
      title: "Geospatial",
      description: "Digitize your assets and manage with drone solutions.",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=2070&auto=format&fit=crop"
    },
    {
      id: 3,
      title: "Inspection",
      description: "Safely inspect and manage assets, equipment, and infrastructure.",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=2070&auto=format&fit=crop"
    }
  ];

  return (
    <section className="industries-section">
      <div className="industries-container">
        <h2 className="industries-title">Industries</h2>

        <div className="industries-grid">
          {items.map((item) => (
            <div key={item.id} className="industry-card group">
              <img src={item.image} alt={item.title} className="industry-img" />
              <div className="industry-overlay"></div>
              
              <div className="industry-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="industry-link">
                  <span>Learn More</span>
                  <svg className="arrow-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Industries;