import React, { useState, useEffect } from 'react';
// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import './banner.css'; // Import file CSS tùy chỉnh vừa tạo

// Import các modules cần thiết
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

const Banner = () => {
  // Sử dụng useState để quản lý dữ liệu, dễ dàng setSlides từ API sau này
  const [slides, setSlides] = useState([
    {
      id: 1,
      title: "DJI FLIGHTHUB 2",
      subtitle: "Fly With Cloud Intelligence",
      bgImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
      productImage: "https://dji-official-apsoutheast-1.oss-ap-southeast-1.aliyuncs.com/cms/uploads/0ec134304892284988775f0a3596541f.png"
    },
    {
      id: 2,
      title: "MATRICE 350 RTK",
      subtitle: "Power in Portability",
      bgImage: "https://images.unsplash.com/photo-1517976487492-5750f3195933?q=80&w=2070&auto=format&fit=crop",
      productImage: "https://dji-official-apsoutheast-1.oss-ap-southeast-1.aliyuncs.com/cms/uploads/861f4961524f2452243d45636307379b.png"
    },
    {
      id: 3,
      title: "MAVIC 3 ENTERPRISE",
      subtitle: "Your Everyday Commercial Drone",
      bgImage: "https://images.unsplash.com/photo-1506947411487-a56738267384?q=80&w=2070&auto=format&fit=crop",
      productImage: "https://dji-official-apsoutheast-1.oss-ap-southeast-1.aliyuncs.com/cms/uploads/9d77292268758c5f5904945199616035.png"
    }
  ]);

  // Ví dụ: useEffect để gọi API (bạn có thể bỏ comment khi có API thực tế)
  /*
  useEffect(() => {
    // fetch('api/banners').then(res => res.json()).then(data => setSlides(data));
  }, []);
  */

  return (
    // Container chính: Width 100%, Height 600px
    <div className="w-full h-[600px] bg-black relative group">
      
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        navigation={true} // Bật mũi tên trái phải
        pagination={{ clickable: true }} // Bật chấm trang
        autoplay={{ delay: 6000, disableOnInteraction: false }}
        loop={true}
        className="w-full h-full"
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="relative w-full h-full overflow-hidden">
              
              {/* --- 1. HÌNH NỀN (BACKGROUND) --- */}
              <div className="absolute inset-0">
                <img 
                  src={slide.bgImage} 
                  alt="Background" 
                  className="w-full h-full object-cover opacity-60" // Giảm opacity để làm nổi chữ
                />
                {/* Lớp gradient đen mờ để text dễ đọc hơn */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
              </div>

              {/* --- 2. NỘI DUNG (TEXT & PRODUCT) --- */}
              <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 h-full flex items-center">
                <div className="grid grid-cols-1 md:grid-cols-2 w-full items-center">
                  
                  {/* Cột trái: Text & Buttons */}
                  <div className="text-white space-y-6 z-10 pl-4 md:pl-0">
                    <div>
                      <h2 className="text-4xl md:text-5xl font-bold tracking-wide uppercase mb-2">
                        {slide.title}
                      </h2>
                      <p className="text-xl md:text-2xl font-light text-gray-200">
                        {slide.subtitle}
                      </p>
                    </div>

                    {/* Button Group */}
                    <div className="flex items-center gap-4 pt-4">
                      {/* Nút Watch Video (Trắng) */}
                      <button className="flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded-full font-medium hover:bg-gray-200 transition-colors">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                        </svg>
                        <span>Watch Video</span>
                      </button>

                      {/* Nút Learn More (Trong suốt, viền trắng) */}
                      <button className="px-8 py-2.5 rounded-full border border-gray-400 text-white font-medium hover:border-white hover:bg-white/10 transition-colors">
                        Learn More
                      </button>
                    </div>
                  </div>

                  {/* Cột phải: Hình sản phẩm nổi (Monitor/Drone) */}
                  <div className="hidden md:flex justify-end items-center h-full">
                     {/* Hình ảnh sản phẩm được đặt nổi lên trên nền */}
                     <img 
                        src={slide.productImage} 
                        alt={slide.title}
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