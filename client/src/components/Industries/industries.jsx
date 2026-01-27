import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './industries.css'; 
import { useLanguage } from "../../context/LanguageContext";
import { industriesText } from "../../locales/industries";

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

// Sử dụng biến môi trường hoặc fallback về localhost
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Industries = () => {
  const { lang } = useLanguage();
  // Fallback an toàn nếu industriesText chưa load kịp
  const t = industriesText[lang] || { title: "Industries", items: {}, learnMore: "Learn More" };

  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/api/industries`, { signal: controller.signal })
      .then(res => {
        if (!res.ok) {
            throw new Error('Network response was not ok');
        }
        return res.json();
      })
      .then(data => {
        // --- SỬA LỖI QUAN TRỌNG TẠI ĐÂY ---
        // Backend trả về mảng trực tiếp, nên dùng 'data' chứ không phải 'data.data'
        // Thêm kiểm tra Array.isArray để chắc chắn nó là mảng
        if (Array.isArray(data)) {
            setIndustries(data);
        } else {
            console.warn("API không trả về mảng:", data);
            setIndustries([]);
        }
        setLoading(false);
      })
      .catch(err => {
        if (err.name === 'AbortError') return; // Bỏ qua lỗi do hủy request
        console.error("Error fetching industries:", err);
        setIndustries([]); // Set mảng rỗng nếu lỗi để không crash map
        setLoading(false);
      });

    return () => controller.abort(); // Cleanup khi component unmount
  }, []);

  // Hàm helper để lấy ảnh (Vì database hiện tại chưa có cột image)
  // Bạn có thể mapping thủ công dựa trên tên hoặc id
  const getImageUrl = (itemName) => {
    // Logic tạm thời: Trả về ảnh mặc định hoặc map theo tên
    // Sau này bạn nên thêm cột 'image' vào database
    return "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png"; 
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Đang tải dữ liệu...</div>;

  return (
    <section className="industries-section">
      <div className="industries-container">
        <h2 className="industries-title">{t.title}</h2>

        {/* Kiểm tra mảng rỗng trước khi render Swiper để tránh lỗi Swiper */}
        {industries.length > 0 ? (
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
            {industries.map((item, index) => {
                // Lấy thông tin từ file ngôn ngữ, nếu không có thì fallback về dữ liệu gốc từ DB
                // item.name từ DB là "An ninh công cộng"
                // Logic này giả định key trong file ngôn ngữ khớp với name trong DB
                const localizedItem = t.items && t.items[item.name] 
                    ? t.items[item.name] 
                    : { title: item.name, description: "Mô tả đang cập nhật..." };

                // Lấy đường dẫn từ DB (cấu trúc backend trả về là footerLink.path)
                const linkPath = item.footerLink?.path || item.slug || "#";

                return (
                    <SwiperSlide key={item.id || index}>
                    <Link to={linkPath} className="industry-card group">
                        <img
                        src={item.image || getImageUrl(item.name)} 
                        alt={localizedItem.title}
                        className="industry-img"
                        onError={(e) => {e.target.src = 'https://via.placeholder.com/400x300'}} // Fallback nếu ảnh lỗi
                        />

                        <div className="industry-overlay"></div>

                        <div className="industry-content">
                        <h3>{localizedItem.title}</h3>
                        <p>{localizedItem.description}</p>

                        <div className="industry-link">
                            <span>{t.learnMore}</span>
                            <svg className="arrow-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                        </div>
                    </Link>
                    </SwiperSlide>
                );
            })}
            </Swiper>
        ) : (
            <div style={{textAlign: 'center'}}>Không có dữ liệu hiển thị</div>
        )}

      </div>
    </section>
  );
};

export default Industries;