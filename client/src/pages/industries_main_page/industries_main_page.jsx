import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
// Bạn có thể đổi tên file CSS cũ (PublicSafety.css) thành industries_main_page.css cho đồng bộ
// hoặc giữ nguyên tên cũ và import vào đây.
import './industries_main_page.css'; 

// Định nghĩa API URL (Lấy từ biến môi trường hoặc mặc định localhost)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const IndustryMainPage = () => {
  // 1. Lấy slug từ URL (ví dụ: /industries/public-safety -> slug = "public-safety")
  const { slug } = useParams();
  
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Scroll lên đầu trang khi chuyển trang
    window.scrollTo(0, 0);
    setLoading(true);
    setError(false);

    // 2. Gọi API lấy chi tiết Lĩnh Vực dựa trên slug
    fetch(`${API_URL}/api/industries/details/${slug}`)
      .then((res) => {
        if (!res.ok) {
           throw new Error('Kết nối thất bại');
        }
        return res.json();
      })
      .then((response) => {
        if (response.success && response.data) {
          setPageData(response.data);
        } else {
          // Trường hợp API trả về success: false (không tìm thấy ngành trong DB)
          setPageData(null);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi khi tải dữ liệu Lĩnh Vực:", err);
        setError(true);
        setLoading(false);
      });
  }, [slug]); // Chạy lại Effect mỗi khi slug thay đổi

  // --- Render trạng thái Loading ---
  if (loading) {
    return (
      <div className="ps-container-fluid" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="ps-loading">Đang tải dữ liệu...</div>
      </div>
    );
  }

  // --- Render trạng thái Lỗi hoặc Không tìm thấy ---
  if (error || !pageData) {
    return (
      <div className="ps-container-fluid" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h2>Không tìm thấy nội dung</h2>
        <p>Dữ liệu cho mục "<strong>{slug}</strong>" chưa được cập nhật hoặc không tồn tại.</p>
        <Link to="/" style={{ marginTop: '20px', color: '#0070d5', textDecoration: 'none' }}>Quay về trang chủ</Link>
      </div>
    );
  }

  // Destructure dữ liệu để code gọn hơn
  const { hero, sections } = pageData;

  return (
    <div className="ps-container-fluid">
      
      {/* --- HERO SECTION (PHẦN ĐẦU TRANG) --- */}
      <div className="ps-hero">
        <div className="ps-hero-bg">
          <img
            src={hero.bgImage}
            alt={hero.title}
            className="ps-hero-img"
            // Xử lý khi ảnh bị lỗi (404) -> Hiện ảnh mặc định
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1558253193-4a154c1e7a4b?q=80&w=2070';
            }}
          />
          <div className="ps-hero-overlay"></div>
        </div>

        <div className="ps-hero-content">
          <h1 className="ps-hero-title">{hero.title}</h1>
          <p className="ps-hero-subtitle">
            {hero.subtitle}
          </p>
        </div>
      </div>

      {/* --- CONTENT SECTIONS (CÁC MỤC CON) --- */}
      <div className="ps-content-bg">
        <div className="ps-main-container">

          {/* Lặp qua danh sách các nhóm (Ví dụ: Thực thi pháp luật, PCCC...) */}
          {sections.map((section) => (
            <div key={section.id} id={`section-${section.id}`} className="ps-section">

              {/* Tiêu đề nhóm */}
              <div className="ps-section-header">
                <h2 className="ps-section-title">
                  {section.title}
                </h2>
                <p className="ps-section-desc">
                  {section.description}
                </p>
              </div>

              <div className="ps-section-body">
                <h3 className="ps-app-heading">Ứng dụng cho</h3>

                {/* Grid Layout: Tự động chia 3 cột nếu có > 2 item, ngược lại chia 2 cột */}
                <div className={`ps-grid ${section.items && section.items.length > 2 ? 'ps-grid-3' : 'ps-grid-2'}`}>

                  {/* Lặp qua các ứng dụng con (Ví dụ: Nhận thức tình huống...) */}
                  {section.items && section.items.length > 0 ? (
                    section.items.map((item, idx) => {
                      // Xử lý link: Nếu path là # hoặc rỗng thì giữ nguyên #, ngược lại tạo link chi tiết
                      const itemLink = item.path && item.path !== '#' ? `/industries/${slug}/${item.path.split('/').pop()}` : "#";
                      return (
                      <Link
                        // Link tới trang chi tiết con (nếu có slug), hoặc link tĩnh #
                        to={itemLink} 
                        key={idx}
                        className="ps-card group"
                      >
                        {/* Ảnh Card */}
                        <div className="ps-card-img-wrapper">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="ps-card-img"
                            onError={(e) => {
                               e.target.src = 'https://via.placeholder.com/400x300?text=No+Image';
                            }}
                          />
                        </div>

                        {/* Nội dung Card */}
                        <div className="ps-card-body">
                          <h4 className="ps-card-title">
                            {item.title}
                          </h4>
                          <p className="ps-card-desc">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                      );
                    })
                  ) : (
                    <p style={{ color: '#666', fontStyle: 'italic' }}>Đang cập nhật danh sách ứng dụng...</p>
                  )}

                </div>
              </div>
            </div>
          ))}
          
          {/* Trường hợp không có section nào */}
          {sections.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center' }}>
                <p>Nội dung chi tiết đang được cập nhật.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default IndustryMainPage;