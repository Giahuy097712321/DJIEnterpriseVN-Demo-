import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './industries.css'; // Import file CSS
import { useLanguage } from "../../context/LanguageContext";
import { industriesText } from "../../locales/industries";

const Industries = () => {
  const { lang } = useLanguage();
  const t = industriesText[lang];

  // Sử dụng useState để quản lý dữ liệu, dễ dàng mở rộng hoặc fetch API sau này
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/industries')
      .then(res => res.json())
      .then(data => {
        setIndustries(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching industries:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{textAlign: 'center', padding: '50px'}}>Loading...</div>;

  return (
    <section className="industries-section">
      <div className="industries-container">
        <h2 className="industries-title">{t.title}</h2>

        <div className="industries-grid">
          {industries.map((item) => (
            <Link to={item.path} key={item.id || item._id} className="industry-card group">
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