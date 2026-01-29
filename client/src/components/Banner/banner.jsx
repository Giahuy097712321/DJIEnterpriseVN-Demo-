import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';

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
      <div className="w-full h-[600px] flex items-center justify-center bg-black text-white">
        Loading banner...
      </div>
    );
  }

  if (!slides.length) return null;

  return (
    <div className="w-full h-[600px] bg-black relative group">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 6000, disableOnInteraction: false }}
        loop
        className="w-full h-full"
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="relative w-full h-full overflow-hidden">

              {/* BACKGROUND (KHÔNG NHẬN CLICK) */}
              <div className="absolute inset-0 pointer-events-none">
                <img
                  src={slide.bgImage}
                  alt={slide.key}
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
              </div>

              {/* CLICK TOÀN BANNER */}
              {slide.bannerLink && (
                <a
                  href={slide.bannerLink}
                  className="absolute inset-0 z-10"
                  aria-label="Banner link"
                />
              )}

              {/* CONTENT */}
              <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 h-full flex items-center z-20 pointer-events-none">
                <div className="grid grid-cols-1 md:grid-cols-2 w-full items-center">

                  {/* TEXT */}
                  <div className="text-white space-y-6 pl-4 md:pl-0">
                    <h2 className="text-4xl md:text-5xl font-bold uppercase">
                      {slide.key}
                    </h2>

                    {/* BUTTONS */}
                    <div className="flex items-center gap-4 pt-4 pointer-events-auto">

                      {slide.primaryButtonLink && (
                        <a
                          href={slide.primaryButtonLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-white text-black px-6 py-2.5 rounded-full font-medium hover:bg-gray-200"
                        >
                          {slide.primaryButtonText || 'Watch Video'}
                        </a>
                      )}

                      {slide.secondaryButtonLink && (
                        <a
                          href={slide.secondaryButtonLink}
                          className="px-8 py-2.5 rounded-full border border-gray-400 text-white hover:border-white hover:bg-white/10"
                        >
                          {slide.secondaryButtonText || 'Learn More'}
                        </a>
                      )}

                    </div>
                  </div>

                  {/* PRODUCT IMAGE */}
                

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
