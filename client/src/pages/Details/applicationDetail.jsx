import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './ApplicationDetail.css'; // Import file CSS vừa tạo

const ApplicationDetail = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // --- DỮ LIỆU TĨNH ---
  const data = {
    title: "Mission Situational Awareness",
    subtitle: "Provide command centers and ground teams with real-time aerial intelligence to make informed decisions in critical situations.",
    heroImage: "https://images.unsplash.com/photo-1596564634358-1f55375778b4?q=80&w=2070&auto=format&fit=crop",
    
    challenges: [
      {
        title: "Limited Visibility",
        desc: "Ground teams often lack a comprehensive view of the incident scene, making it difficult to assess risks and deploy resources effectively."
      },
      {
        title: "Slow Information Flow",
        desc: "Traditional communication methods can delay the relay of critical updates, putting personnel and civilians at risk."
      },
      {
        title: "Safety Risks",
        desc: "Sending personnel into unknown environments without prior reconnaissance increases the danger of injury."
      }
    ],

    solution: {
      title: "The Aerial Advantage",
      desc: "Deploying drones provides an immediate overhead view, streaming live video to command centers. This allows for rapid assessment, tracking of moving targets, and safer coordination of ground units.",
      image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?q=80&w=2070&auto=format&fit=crop"
    },

    products: [
      {
        name: "Matrice 30 Series",
        desc: "Compact, foldable, and ready to deploy in minutes. Features thermal and zoom cameras.",
        image: "https://images.unsplash.com/photo-1579829366248-204fe8413f31?q=80&w=2070&auto=format&fit=crop"
      },
      {
        name: "DJI FlightHub 2",
        desc: "Cloud-based operations management software for live streaming and mapping.",
        image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop"
      },
      {
        name: "Mavic 3 Enterprise",
        desc: "Portable and efficient with a mechanical shutter for high-precision mapping.",
        image: "https://images.unsplash.com/photo-1506947411487-a56738267384?q=80&w=2070&auto=format&fit=crop"
      }
    ]
  };

  return (
    <div className="app-detail-container">
      
      {/* 1. HERO SECTION */}
      <div className="app-hero">
        <div className="hero-bg-wrapper">
          <img src={data.heroImage} alt={data.title} className="hero-img" />
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <h1 className="hero-title">{data.title}</h1>
          <p className="hero-subtitle">{data.subtitle}</p>
        </div>
      </div>

      {/* 2. CHALLENGES SECTION */}
      <div className="challenges-section">
        <div className="section-container">
          <h2 className="section-title">Operational Challenges</h2>
          <div className="challenges-grid">
            {data.challenges.map((item, idx) => (
              <div key={idx} className="challenge-card">
                <div className="challenge-number">
                  {idx + 1}
                </div>
                <h3 className="challenge-title">{item.title}</h3>
                <p className="challenge-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. SOLUTION SECTION */}
      <div className="solution-section">
        <div className="section-container">
          <div className="solution-wrapper">
            <div className="solution-text">
              <h2 className="solution-title">{data.solution.title}</h2>
              <p className="solution-desc">
                {data.solution.desc}
              </p>
              <button className="solution-btn">
                Request a Demo
              </button>
            </div>
            <div className="solution-img-wrapper">
               <img src={data.solution.image} alt="Solution" className="solution-img" />
            </div>
          </div>
        </div>
      </div>

      {/* 4. RECOMMENDED PRODUCTS */}
      <div className="products-section">
        <div className="section-container">
          <h2 className="section-title">Recommended Products</h2>
          <div className="products-grid">
            {data.products.map((product, idx) => (
              <div key={idx} className="product-card group">
                <div className="product-img-box">
                  <img src={product.image} alt={product.name} className="product-img" />
                </div>
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-desc">{product.desc}</p>
                  <span className="product-link">
                    Learn More 
                    <svg className="arrow-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BACK NAVIGATION */}
      <div className="back-nav">
        <Link to="/industries/public-safety" className="back-link">
          &larr; Back to Public Safety
        </Link>
      </div>

    </div>
  );
};

export default ApplicationDetail;