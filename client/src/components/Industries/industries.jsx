import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './industries.css'; // Import file CSS
import { useLanguage } from "../../context/LanguageContext";
import { industriesText } from "../../locales/industries";

const Industries = () => {
  const { lang } = useLanguage();
  const t = industriesText[lang];

  // Sử dụng useState để quản lý dữ liệu, dễ dàng mở rộng hoặc fetch API sau này
  const [industries, setIndustries] = useState([
    {
      id: 1,
      key: "publicSafety",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=2070&auto=format&fit=crop",
      path: "/industries/public-safety"
    },
    {
      id: 2,
      key: "geospatial",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=2070&auto=format&fit=crop",
      path: "#" // Cập nhật link thực tế sau
    },
    {
      id: 3,
      key: "inspection",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=2070&auto=format&fit=crop",
      path: "#" // Cập nhật link thực tế sau
    },
  ]);

  return (
    <section className="industries-section">
      <div className="industries-container">
        <h2 className="industries-title">{t.title}</h2>

        <div className="industries-grid">
          {industries.map((item) => (
            <Link to={item.path} key={item.id} className="industry-card group">
              <img src={item.image} alt={t.items[item.key]?.title} className="industry-img" />
              <div className="industry-overlay"></div>

              <div className="industry-content">
                <h3>{t.items[item.key]?.title}</h3>
                <p>{t.items[item.key]?.description}</p>

                <div className="industry-link">
                  <span>{t.learnMore}</span>
                  <svg className="arrow-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Industries;