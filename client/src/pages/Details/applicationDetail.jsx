import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./applicationDetail.css";

const mockData = {
  hero: {
    title: "Mission Situational Awareness",
    subtitle:
      "Gain aerial intel on developing situations with real-time, high-quality imagery, supporting ground teams and enhancing decision-making.",
    image:
      "https://images.unsplash.com/photo-1596564634358-1f55375778b4?q=80&w=2070&auto=format&fit=crop",
  },
  painpoints: [
    "Traditional air support, such as helicopters, is limited and costly.",
    "A lack of comprehensive mission information results in exposing ground teams to risk.",
    "Information is scattered between multiple ground teams and the command center.",
  ],
  advantages: [
    "Deploy timely and cost-effective aerial support to assist patrol and tactical teams.",
    "Eliminate uncertainty with visual and thermal drone data.",
    "Coordinate teams positions and improve tactical deployment.",
  ],
  solutions: [
    {
      id: "portable",
      tabLabel: "Portable and Fast Aerial Response",
      title: "Portable and Fast Aerial Response",
      desc: "The Matrice 30T solution offers unparalleled portability for quick reconnaissance missions.",
      bgImage:
        "https://images.unsplash.com/photo-1473968512647-3e447244af8f?q=80&w=2070&auto=format&fit=crop",
      features: [
        "Thermal and visual sensors.",
        "Compact and lightweight design.",
        "Fast and easy deployment.",
      ],
      details: {
        drone: {
          name: "DJI Matrice 30T",
          specs: "Weight: 3770g | Max Flight Time: 41 min",
          icon: "🚁",
        },
        payload: [
          { name: "DJI FlightHub 2", desc: "Cloud management", icon: "☁️" },
          { name: "DJI Pilot 2", desc: "Ground control", icon: "📱" },
        ],
        workflow: [
          {
            title: "Execution:",
            desc: "Use DJI Pilot 2 to add target GPS pin.",
          },
          { title: "Deploy:", desc: "Manually fly towards area." },
          { title: "Post Mission:", desc: "Upload to FlightHub 2." },
        ],
      },
    },
    {
      id: "weather",
      tabLabel: "Weather Resistant and Quick to Deploy",
      title: "Weather Resistant and Quick to Deploy",
      desc: "The Matrice 300 RTK sets a new standard for drone reliability in harsh conditions.",
      bgImage:
        "https://images.unsplash.com/photo-1579829366248-204fe8413f31?q=80&w=2070&auto=format&fit=crop",
      features: [
        "IP45 Rating.",
        "Temp range -20°C to 50°C.",
        "Advanced AI capabilities.",
      ],
      details: {
        drone: {
          name: "Matrice 300 RTK",
          specs: "Weight: 6.3kg | Max Flight Time: 55 min",
          icon: "⛈️",
        },
        payload: [
          { name: "Zenmuse H20N", desc: "Night vision", icon: "📷" },
          { name: "DJI Terra", desc: "3D mapping", icon: "🗺️" },
        ],
        workflow: [
          { title: "Planning:", desc: "Set waypoints." },
          { title: "Operation:", desc: "Autonomous flight." },
          { title: "Analysis:", desc: "AI spot-check." },
        ],
      },
    },
    {
      id: "outdoor",
      tabLabel: "Outdoor Overwatch Day or Night",
      title: "Outdoor Overwatch Day or Night",
      desc: "Monitor large outdoor areas with the Mavic 3 Enterprise Thermal.",
      bgImage:
        "https://images.unsplash.com/photo-1506947411487-a56738267384?q=80&w=2070&auto=format&fit=crop",
      features: [
        "640x512 Thermal Camera.",
        "56× Hybrid Zoom.",
        "Omnidirectional Obstacle Sensing.",
      ],
      details: {
        drone: {
          name: "Mavic 3T",
          specs: "Weight: 920g | Max Flight Time: 45 min",
          icon: "🦉",
        },
        payload: [
          { name: "RTK Module", desc: "CM-level positioning", icon: "📍" },
          { name: "Loudspeaker", desc: "Communication", icon: "📢" },
        ],
        workflow: [
          { title: "Launch:", desc: "Handheld launch." },
          { title: "Scan:", desc: "Thermal scan." },
          { title: "Report:", desc: "Live stream." },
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
              <h3>Painpoints</h3>
              <ul className="comp-list painpoints-list">
                {data.painpoints.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="comp-col">
              <h3>Advantages</h3>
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
          <h2 className="main-section-title">Solution</h2>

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
                  <button className="sol-cta-btn">Contact Us</button>
                </div>
              </div>
              <div className="solution-specs">
                <div className="spec-col">
                  <h4>Drone Platform</h4>
                  <div className="spec-item">
                    <div className="spec-icon">{sol.details.drone.icon}</div>
                    <div className="spec-text">
                      <h5>{sol.details.drone.name}</h5>
                      <p>{sol.details.drone.specs}</p>
                      <Link to="#" className="spec-link">
                        Learn more &gt;
                      </Link>
                    </div>
                  </div>
                </div>
                <div className="spec-col">
                  <h4>Payload and Software</h4>
                  {sol.details.payload.map((p, i) => (
                    <div className="spec-item" key={i}>
                      <div className="spec-icon">{p.icon}</div>
                      <div className="spec-text">
                        <h5>{p.name}</h5>
                        <p>{p.desc}</p>
                        <Link to="#" className="spec-link">
                          Learn more &gt;
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="spec-col">
                  <h4>Workflow</h4>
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
          <h2 className="section-title-contact">Contact Us</h2>
          <p className="contact-desc">
            For more information about product demo or trial, leave your contact
            information below.
          </p>
          <form className="contact-form-grid">
            <div className="form-group">
              <label className="form-label">Name *</label>
              <input type="text" className="form-input-light" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input type="text" className="form-input-light" />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" className="form-input-light" />
            </div>
            <div className="form-group">
              <label className="form-label">Company *</label>
              <input type="text" className="form-input-light" />
            </div>
            <div className="form-group">
              <label className="form-label">Industry *</label>
              <select className="form-select-light">
                <option value="">Select Industry</option>
                <option>Public Safety</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Region *</label>
              <select className="form-select-light">
                <option value="">Select Region</option>
                <option>North America</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Country *</label>
              <select className="form-select-light">
                <option value="">Select Country</option>
                <option>Vietnam</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">State/Province *</label>
              <select className="form-select-light">
                <option value="">Select State</option>
                <option>Hà Nội</option>
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Remark</label>
              <textarea
                rows="4"
                className="form-input-light"
                placeholder="Please describe your needs..."
              />
            </div>
            <div className="checkbox-group" style={{ gridColumn: "1 / -1" }}>
              <label className="checkbox-label">
                <input type="checkbox" />
                <span>I would like to receive the Enterprise Newsletter.</span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" />
                <span>
                  I agree to the <Link to="#">Privacy Policy</Link> and{" "}
                  <Link to="#">Terms of Use</Link>.
                </span>
              </label>
            </div>
            <div
              className="submit-btn-wrapper"
              style={{ gridColumn: "1 / -1" }}
            >
              <button type="button" className="submit-btn-blue">
                Submit
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* BACK NAVIGATION */}
      <div className="back-nav">
        <Link to="/industries/public-safety" className="back-link">
          &larr; Back to Public Safety
        </Link>
      </div>
    </div>
  );
};

export default ApplicationDetail;
