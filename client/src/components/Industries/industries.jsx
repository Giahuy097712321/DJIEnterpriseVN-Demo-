import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './industries.css'; // Import file CSS
import { useLanguage } from "../../context/LanguageContext";
import { industriesText } from "../../locales/industries";

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';


const Industries = () => {
  const { lang } = useLanguage();
  const t = industriesText[lang];

  // Sử dụng useState để quản lý dữ liệu, dễ dàng mở rộng hoặc fetch API sau này
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  fetch('http://localhost:5000/api/industries')
    .then(res => res.json())
    .then(res => {
      setIndustries(res.data); 
      setLoading(false);
    })
    .catch(err => {
      console.error("Error fetching industries:", err);
      setLoading(false);
    });
}, []);


  if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Đang tải...</div>;

  return (
    <section className="industries-section">
      <div className="industries-container">
        <h2 className="industries-title">{t.title}</h2>

        <Swiper
          modules={[Navigation, Pagination]}
          spaceBetween={24}
          slidesPerView={3}
          navigation
          pagination={{ clickable: true }}
          breakpoints={{
            320: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
        >
          {industries.map((item) => (
            <SwiperSlide key={item.id || item._id}>
              <Link to={item.path} className="industry-card group">
                <img
                  src={item.image}
                  alt={t.items[item.key]?.title}
                  className="industry-img"
                />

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
            </SwiperSlide>
          ))}
        </Swiper>

      </div>
    </section>
  );
};

export default Industries;