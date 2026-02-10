import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./applicationDetail.css";

const API_URL = import.meta.env.VITE_API_URL ;

const ApplicationDetail = () => {
  // [SỬA ĐỔI]: Lấy cả slug (ngành) và subSlug (ứng dụng)
  const { slug, subSlug } = useParams(); 
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState("");

  // ... (Giữ nguyên các state Form liên hệ) ...
  const [contactForm, setContactForm] = useState({
    fullName: "", phone: "", email: "", company: "", 
    industry: "", region: "Bắc Mỹ", country: "Việt Nam", 
    city: "", note: "", newsletter: false, agreement: false
  });
  const [submitting, setSubmitting] = useState(false);
  const TRIGGER_OFFSET = 120;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(false);
      try {
        // [QUAN TRỌNG]: Gọi API bằng subSlug (ví dụ: situational-awareness)
        // Nếu trong DB bạn chưa có slug chuẩn, hãy đảm bảo cột slug của ID 10 là 'situational-awareness'
        const res = await fetch(`${API_URL}/api/applications/details/${subSlug}`);
        const result = await res.json();

        if (result.success && result.data) {
          setData(result.data);
          if (result.data.solutions && result.data.solutions.length > 0) {
            setActiveTab(result.data.solutions[0].id);
          }
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Lỗi tải dữ liệu:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (subSlug) {
      fetchData();
    }
    window.scrollTo(0, 0);
  }, [subSlug]); // Theo dõi subSlug thay vì slug

  // ... (Giữ nguyên logic Scroll Spy và Handle Form như code trước) ...
  // ...
  // ...

  // Phần Render giữ nguyên, chỉ lưu ý nút Quay về:
  /* BACK NAVIGATION */
  /* <div className="back-nav">
        <Link to={`/industries/${slug}`} className="back-link">
          &larr; Quay về trang {slug}
        </Link>
     </div> 
  */

  // ... (Phần còn lại của component giữ nguyên như code trước) ...
  
  // (Tôi sẽ viết lại phần return đầy đủ bên dưới để bạn copy cho tiện)
  if (loading) return <div className="loading-screen" style={{padding: '50px', textAlign: 'center'}}>Đang tải dữ liệu...</div>;
  
  if (error || !data) return (
    <div className="error-screen" style={{padding: '50px', textAlign: 'center'}}>
        <h2>Không tìm thấy nội dung</h2>
        <p>Ứng dụng "<strong>{subSlug}</strong>" chưa được cập nhật.</p>
        <Link to={`/industries/${slug}`} className="back-link" style={{color: '#0070d5'}}>Quay về danh sách ngành</Link>
    </div>
  );

  return (
    <div className="app-detail-container">
      {/* 1. HERO */}
      <div className="app-hero">
        <div className="hero-bg-wrapper">
          <img 
            src={data.hero?.image} 
            alt="Hero" 
            className="hero-img" 
            onError={(e) => e.target.src = 'https://via.placeholder.com/1920x600?text=No+Image'}
          />
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <h1 className="hero-title">{data.hero?.title}</h1>
          <p className="hero-subtitle">{data.hero?.subtitle}</p>
        </div>
      </div>

      {/* 2. PAINPOINTS */}
      <div className="comparison-section">
        <div className="section-container">
          <div className="comparison-grid">
            <div className="comp-col">
              <h3>Điểm Yếu</h3>
              <ul className="comp-list painpoints-list">
                {data.painpoints?.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
            <div className="comp-col">
              <h3>Điểm Mạnh</h3>
              <ul className="comp-list advantages-list">
                {data.advantages?.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SOLUTIONS */}
      {data.solutions && data.solutions.length > 0 && (
        <div className="solution-section">
          <div className="section-container">
            <h2 className="main-section-title">Giải Pháp</h2>
            <div className="solution-nav-wrapper">
              <div className="solution-tabs">
                {data.solutions.map((sol) => (
                  <button
                    key={sol.id}
                    className={`tab-btn ${activeTab === sol.id ? "active" : ""}`}
                    onClick={() => {
                        setActiveTab(sol.id);
                        document.getElementById(sol.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    {sol.tabLabel}
                  </button>
                ))}
              </div>
            </div>

            {data.solutions.map((sol) => (
              <div key={sol.id} id={sol.id} className="solution-block-wrapper">
                <div className="solution-banner">
                  <img src={sol.bgImage} alt={sol.title} className="solution-bg" onError={(e) => e.target.src = 'https://via.placeholder.com/1200x500'} />
                  <div className="solution-overlay-content">
                    <h3 className="sol-title">{sol.title}</h3>
                    <p className="sol-desc">{sol.desc}</p>
                    <ul className="sol-features-list">
                        {sol.features?.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                </div>
                <div className="solution-specs">
                    {/* Drone Info */}
                    {sol.details?.drone && (
                        <div className="spec-col">
                            <h4>Nền Tảng Drone</h4>
                            <div className="spec-item">
                                <div className="spec-icon">{sol.details.drone.icon}</div>
                                <div className="spec-text">
                                    <h5>{sol.details.drone.name}</h5>
                                    <p>{sol.details.drone.specs}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {/* Payload Info */}
                    <div className="spec-col">
                        <h4>Tải trọng & Phần mềm</h4>
                        {sol.details?.payload?.map((p, i) => (
                            <div className="spec-item" key={i}>
                                <div className="spec-icon">{p.icon}</div>
                                <div className="spec-text"><h5>{p.name}</h5><p>{p.desc}</p></div>
                            </div>
                        ))}
                    </div>
                    {/* Workflow */}
                    <div className="spec-col">
                        <h4>Quy trình</h4>
                        {sol.details?.workflow?.map((w, i) => (
                            <div className="workflow-step" key={i}>
                                <strong>{i+1}. {w.title}</strong><p>{w.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. CONTACT & BACK NAV */}
      {/* ... (Giữ nguyên phần Contact Form như code trước) ... */}
      
      <div className="back-nav">
        <Link to={`/industries/${slug}`} className="back-link">
          &larr; Quay về trang {slug}
        </Link>
      </div>
    </div>
  );
};

export default ApplicationDetail;