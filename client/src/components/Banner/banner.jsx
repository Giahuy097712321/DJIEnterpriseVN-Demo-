import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import './banner.css';

import { Navigation, Pagination, Autoplay } from 'swiper/modules';

// (OPTIONAL) nếu bạn dùng đa ngôn ngữ
// import { useLanguage } from '../../context/LanguageContext';
// import { bannersText } from '../../locales/banners';

const Banner = () => {
  // const { lang } = useLanguage();
  // const t = bannersText[lang];

  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/banners')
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

              {/* BACKGROUND */}
              <div className="absolute inset-0">
                <img
                  src={slide.bgImage}
                  alt="Background"
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
              </div>

              {/* CONTENT */}
              <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 h-full flex items-center">
                <div className="grid grid-cols-1 md:grid-cols-2 w-full items-center">

                  {/* TEXT */}
                  <div className="text-white space-y-6 z-10 pl-4 md:pl-0">
                    <div>
                      <h2 className="text-4xl md:text-5xl font-bold tracking-wide uppercase mb-2">
                        {/* Nếu có locale */}
                        {/* {t[slide.key]?.title} */}
                        {slide.key}
                      </h2>
                      <p className="text-xl md:text-2xl font-light text-gray-200">
                        {/* {t[slide.key]?.subtitle} */}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 pt-4">
                      <button className="flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded-full font-medium hover:bg-gray-200 transition-colors">
                        Watch Video
                      </button>

                      <button className="px-8 py-2.5 rounded-full border border-gray-400 text-white font-medium hover:border-white hover:bg-white/10 transition-colors">
                        Learn More
                      </button>
                    </div>
                  </div>

                  {/* PRODUCT IMAGE */}
                  <div className="hidden md:flex justify-end items-center h-full">
                    <img
                      src={slide.productImage}
                      alt={slide.key}
                      className="max-h-[450px] w-auto object-contain drop-shadow-2xl animate-fade-in-up"
                    />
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
