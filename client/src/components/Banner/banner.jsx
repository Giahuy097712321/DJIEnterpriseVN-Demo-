import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { FaPlay } from 'react-icons/fa';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import './banner.css';

import { Navigation, Pagination, Autoplay } from 'swiper/modules';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Banner = () => {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/banners`)
      .then(res => res.json())
      .then(res => {
        setSlides(res.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Fetch banner error:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="banner-loading">
        Loading banner...
      </div>
    );
  }

  if (!slides.length) return null;

  return (
    <div className="banner-wrapper">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 3000, disableOnInteraction: false }}
        loop
        className="w-full h-full"
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="banner-slide">

              {/* BACKGROUND */}
              <div className="banner-bg">
                <img src={slide.bgImage} alt={slide.key} />
                <div className="banner-overlay"></div>
              </div>

              {/* CLICK FULL */}
              {slide.bannerLink && (
                <a
                  href={slide.bannerLink}
                  target="_blank"
                  className="banner-click"
                  aria-label="Banner link"
                />
              )}

              {/* CONTENT */}
              <div className="banner-content">
                <div className="banner-text">
                  <h2>{slide.key}</h2>

                  <div className="banner-actions">
                    {slide.primaryButtonLink && (
                      <a
                        href={slide.primaryButtonLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary-video"
                      >
                        <FaPlay className="icon" />
                        {slide.primaryButtonText || 'Watch Video'}
                      </a>
                    )}

                    {slide.secondaryButtonLink && (
                      <a
                        href={slide.secondaryButtonLink}
                        className="btn-secondary"
                      >
                        {slide.secondaryButtonText || 'Learn More'}
                      </a>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default Banner;
