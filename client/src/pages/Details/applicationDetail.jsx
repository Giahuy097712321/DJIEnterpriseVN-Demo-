import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./applicationDetail.css";

const mockData = {
  hero: {
    title: "Nhận thức tình huống nhiệm vụ",
    subtitle:
      "Thu thập thông tin tình báo trên không về các tình huống đang diễn ra với hình ảnh thời gian thực, chất lượng cao, hỗ trợ lực lượng mặt đất và nâng cao khả năng ra quyết định.",
    image:
      "https://images.unsplash.com/photo-1596564634358-1f55375778b4?q=80&w=2070&auto=format&fit=crop",
  },
  painpoints: [
    "Hỗ trợ trên không truyền thống như trực thăng bị hạn chế và chi phí cao.",
    "Thiếu thông tin nhiệm vụ toàn diện khiến lực lượng mặt đất đối mặt với nhiều rủi ro.",
    "Thông tin bị phân tán giữa nhiều đội mặt đất và trung tâm chỉ huy.",
  ],
  advantages: [
    "Triển khai hỗ trợ trên không kịp thời, tiết kiệm chi phí để hỗ trợ tuần tra và các đội tác chiến.",
    "Loại bỏ sự không chắc chắn nhờ dữ liệu hình ảnh và nhiệt từ drone.",
    "Điều phối vị trí các đội và cải thiện triển khai chiến thuật.",
  ],
  solutions: [
    {
      id: "portable",
      tabLabel: "Phản ứng trên không nhanh gọn và linh hoạt",
      title: "Phản ứng trên không nhanh gọn và linh hoạt",
      desc: "Giải pháp Matrice 30T mang lại tính cơ động vượt trội cho các nhiệm vụ trinh sát nhanh.",
      bgImage:
        "https://images.unsplash.com/photo-1473968512647-3e447244af8f?q=80&w=2070&auto=format&fit=crop",
      features: [
        "Cảm biến hình ảnh và nhiệt.",
        "Thiết kế nhỏ gọn, trọng lượng nhẹ.",
        "Triển khai nhanh chóng và dễ dàng.",
      ],
      details: {
        drone: {
          name: "DJI Matrice 30T",
          specs: "Trọng lượng: 3770g | Thời gian bay tối đa: 41 phút",
          icon: "🚁",
        },
        payload: [
          { name: "DJI FlightHub 2", desc: "Quản lý trên nền tảng đám mây", icon: "☁️" },
          { name: "DJI Pilot 2", desc: "Điều khiển mặt đất", icon: "📱" },
        ],
        workflow: [
          {
            title: "Thực hiện:",
            desc: "Sử dụng DJI Pilot 2 để đánh dấu tọa độ GPS mục tiêu.",
          },
          { title: "Triển khai:", desc: "Điều khiển thủ công bay đến khu vực." },
          { title: "Sau nhiệm vụ:", desc: "Tải dữ liệu lên FlightHub 2." },
        ],
      },
    },
    {
      id: "weather",
      tabLabel: "Chịu thời tiết khắc nghiệt, triển khai nhanh",
      title: "Chịu thời tiết khắc nghiệt, triển khai nhanh",
      desc: "Matrice 300 RTK thiết lập tiêu chuẩn mới về độ tin cậy của drone trong điều kiện khắc nghiệt.",
      bgImage:
        "https://images.unsplash.com/photo-1579829366248-204fe8413f31?q=80&w=2070&auto=format&fit=crop",
      features: [
        "Chuẩn bảo vệ IP45.",
        "Dải nhiệt độ hoạt động từ -20°C đến 50°C.",
        "Khả năng AI tiên tiến.",
      ],
      details: {
        drone: {
          name: "Matrice 300 RTK",
          specs: "Trọng lượng: 6.3kg | Thời gian bay tối đa: 55 phút",
          icon: "⛈️",
        },
        payload: [
          { name: "Zenmuse H20N", desc: "Quan sát ban đêm", icon: "📷" },
          { name: "DJI Terra", desc: "Lập bản đồ 3D", icon: "🗺️" },
        ],
        workflow: [
          { title: "Lập kế hoạch:", desc: "Thiết lập điểm bay (waypoints)." },
          { title: "Vận hành:", desc: "Bay tự động." },
          { title: "Phân tích:", desc: "Kiểm tra bằng AI." },
        ],
      },
    },
    {
      id: "outdoor",
      tabLabel: "Giám sát ngoài trời ngày và đêm",
      title: "Giám sát ngoài trời ngày và đêm",
      desc: "Theo dõi các khu vực ngoài trời rộng lớn với Mavic 3 Enterprise Thermal.",
      bgImage:
        "https://images.unsplash.com/photo-1506947411487-a56738267384?q=80&w=2070&auto=format&fit=crop",
      features: [
        "Camera nhiệt 640x512.",
        "Zoom lai lên đến 56×.",
        "Cảm biến tránh vật cản đa hướng.",
      ],
      details: {
        drone: {
          name: "Mavic 3T",
          specs: "Trọng lượng: 920g | Thời gian bay tối đa: 45 phút",
          icon: "🦉",
        },
        payload: [
          { name: "Mô-đun RTK", desc: "Định vị chính xác cấp cm", icon: "📍" },
          { name: "Loa phát thanh", desc: "Giao tiếp", icon: "📢" },
        ],
        workflow: [
          { title: "Cất cánh:", desc: "Cất cánh bằng tay." },
          { title: "Quét:", desc: "Quét nhiệt." },
          { title: "Báo cáo:", desc: "Truyền phát trực tiếp." },
        ],
      },
    },
  ],
};


const ApplicationDetail = () => {
  const data = mockData;
  const [activeTab, setActiveTab] = useState(data.solutions[0].id);

  // Chiều cao của thanh menu dính (khoảng 70-80px) + khoảng dư an toàn
  // Dùng số này để xác định "điểm đọc" của mắt người dùng trên màn hình
  const TRIGGER_OFFSET = 120;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // --- LOGIC SCROLL SPY CHÍNH XÁC ---
  useEffect(() => {
    const handleScroll = () => {
      // Duyệt qua từng section
      for (const sol of data.solutions) {
        const element = document.getElementById(sol.id);
        if (element) {
          // getBoundingClientRect().top trả về khoảng cách từ đỉnh của phần tử đến đỉnh màn hình viewport
          const rect = element.getBoundingClientRect();

          // Điều kiện active:
          // 1. rect.top <= TRIGGER_OFFSET: Đỉnh phần tử đã chạm hoặc trôi qua điểm kích hoạt
          // 2. rect.bottom > TRIGGER_OFFSET: Đáy phần tử vẫn còn nằm dưới điểm kích hoạt (chưa trôi qua hết)
          if (rect.top <= TRIGGER_OFFSET && rect.bottom > TRIGGER_OFFSET) {
            setActiveTab(sol.id);
            break; // Tìm thấy section đang hiển thị thì dừng ngay, không check section sau nữa
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [data.solutions]);

  // Hàm xử lý click nút
  const handleScrollTo = (id) => {
    setActiveTab(id); // Set active ngay cho mượt

    const element = document.getElementById(id);
    if (element) {
      const elementPosition = element.getBoundingClientRect().top;
      // Trừ đi khoảng không cho thanh menu sticky (~80px)
      const offsetPosition = elementPosition + window.pageYOffset - 80;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="app-detail-container">
      {/* 1. HERO */}
      <div className="app-hero">
        <div className="hero-bg-wrapper">
          <img src={data.hero.image} alt="Hero" className="hero-img" />
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <h1 className="hero-title">{data.hero.title}</h1>
          <p className="hero-subtitle">{data.hero.subtitle}</p>
        </div>
      </div>

      {/* 2. PAINPOINTS */}
      <div className="comparison-section">
        <div className="section-container">
          <div className="comparison-grid">
            <div className="comp-col">
              <h3>Điểm Yếu</h3>
              <ul className="comp-list painpoints-list">
                {data.painpoints.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="comp-col">
              <h3>Điểm Mạnh</h3>
              <ul className="comp-list advantages-list">
                {data.advantages.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SOLUTION (STICKY NAV) */}
      <div className="solution-section">
        <div className="section-container">
          <h2 className="main-section-title">Giải Pháp</h2>

          <div className="solution-nav-wrapper">
            <div className="solution-tabs">
              {data.solutions.map((sol) => (
                <button
                  key={sol.id}
                  className={`tab-btn ${activeTab === sol.id ? "active" : ""}`}
                  onClick={() => handleScrollTo(sol.id)}
                >
                  {sol.tabLabel}
                </button>
              ))}
            </div>
          </div>

          {data.solutions.map((sol) => (
            <div key={sol.id} id={sol.id} className="solution-block-wrapper">
              <div className="solution-banner">
                <img
                  src={sol.bgImage}
                  alt={sol.title}
                  className="solution-bg"
                />
                <div className="solution-overlay-content">
                  <h3 className="sol-title">{sol.title}</h3>
                  <p className="sol-desc">{sol.desc}</p>
                  <ul className="sol-features-list">
                    {sol.features.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  <button className="sol-cta-btn">Liên Hệ Với Chúng Tôi</button>
                </div>
              </div>
              <div className="solution-specs">
                <div className="spec-col">
                  <h4>Nền Tảng Drone</h4>
                  <div className="spec-item">
                    <div className="spec-icon">{sol.details.drone.icon}</div>
                    <div className="spec-text">
                      <h5>{sol.details.drone.name}</h5>
                      <p>{sol.details.drone.specs}</p>
                      <Link to="#" className="spec-link">
                        Tìm hiểu thêm &gt;
                      </Link>
                    </div>
                  </div>
                </div>
                <div className="spec-col">
                  <h4>Tải trọng và phần mềm</h4>
                  {sol.details.payload.map((p, i) => (
                    <div className="spec-item" key={i}>
                      <div className="spec-icon">{p.icon}</div>
                      <div className="spec-text">
                        <h5>{p.name}</h5>
                        <p>{p.desc}</p>
                        <Link to="#" className="spec-link">
                          Tìm hiểu thêm &gt;
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="spec-col">
                  <h4>Hướng làm việc</h4>
                  {sol.details.workflow.map((w, i) => (
                    <div className="workflow-step" key={i}>
                      <strong>
                        {i + 1}. {w.title}
                      </strong>
                      <p>{w.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. CONTACT SECTION */}
      <div className="contact-section">
        <div className="contact-container-compact">
          <h2 className="section-title-contact">Liên hệ với chúng tôi</h2>
          <p className="contact-desc">
            Để biết thêm thông tin về bản demo hoặc dùng thử sản phẩm, vui lòng để lại
            thông tin liên hệ bên dưới.
          </p>
          <form className="contact-form-grid">
            <div className="form-group">
              <label className="form-label">Họ và tên *</label>
              <input type="text" className="form-input-light" />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại *</label>
              <input type="text" className="form-input-light" />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" className="form-input-light" />
            </div>
            <div className="form-group">
              <label className="form-label">Công ty *</label>
              <input type="text" className="form-input-light" />
            </div>
            <div className="form-group">
              <label className="form-label">Lĩnh vực *</label>
              <select className="form-select-light">
                <option value="">Chọn lĩnh vực</option>
                <option>An ninh – An toàn công cộng</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Khu vực *</label>
              <select className="form-select-light">
                <option value="">Chọn khu vực</option>
                <option>Bắc Mỹ</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quốc gia *</label>
              <select className="form-select-light">
                <option value="">Chọn quốc gia</option>
                <option>Việt Nam</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tỉnh / Thành phố *</label>
              <select className="form-select-light">
                <option value="">Chọn tỉnh / thành phố</option>
                <option>Hà Nội</option>
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Ghi chú</label>
              <textarea
                rows="4"
                className="form-input-light"
                placeholder="Vui lòng mô tả nhu cầu của bạn..."
              />
            </div>
            <div className="checkbox-group" style={{ gridColumn: "1 / -1" }}>
              <label className="checkbox-label">
                <input type="checkbox" />
                <span>
                  Tôi muốn nhận Bản tin Doanh nghiệp.
                </span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" />
                <span>
                  Tôi đồng ý với <Link to="#">Chính sách quyền riêng tư</Link> và{" "}
                  <Link to="#">Điều khoản sử dụng</Link>.
                </span>
              </label>
            </div>
            <div
              className="submit-btn-wrapper"
              style={{ gridColumn: "1 / -1" }}
            >
              <button type="button" className="submit-btn-blue">
                Gửi thông tin
              </button>
            </div>
          </form>
        </div>
      </div>


      {/* BACK NAVIGATION */}
      <div className="back-nav">
        <Link to="/industries/public-safety" className="back-link">
          &larr; Quay về
        </Link>
      </div>
    </div>
  );
};

export default ApplicationDetail;
