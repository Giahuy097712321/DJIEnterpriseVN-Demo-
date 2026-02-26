import React, { useEffect, useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import "./applicationDetail.css";

const API_URL = import.meta.env.VITE_API_URL;

const ExpandableText = ({ text, limit = 120 }) => {
  const [expanded, setExpanded] = useState(false);
  if (!text) return null;
  const isLong = text.length > limit;
  const displayText =
    expanded || !isLong ? text : text.substring(0, limit) + "...";

  return (
    <div style={{ marginBottom: "10px" }}>
      <p
        style={{
          whiteSpace: "pre-line",
          fontSize: "13px",
          color: "#666",
          margin: "0 0 5px 0",
          lineHeight: "1.5",
        }}
      >
        {displayText}
      </p>
      {isLong && (
        <button
          onClick={(e) => {
            e.preventDefault();
            setExpanded(!expanded);
          }}
          style={{
            background: "none",
            border: "none",
            color: "#0070d5",
            cursor: "pointer",
            fontSize: "12px",
            padding: 0,
            fontWeight: "600",
            textDecoration: "underline",
          }}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}
    </div>
  );
};

const ApplicationDetail = () => {
  const { slug, subSlug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState("");
  const [productList, setProductList] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/product-manager?includeComparisonOnly=true`,
        );
        const result = await res.json();
        if (result.success && Array.isArray(result.data)) {
          const allItems = result.data.flatMap((cat) => cat.items || []);
          setProductList(allItems);
        }
      } catch (err) {
        console.error("Lỗi tải danh sách sản phẩm:", err);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(false);
      try {
        let fetchSlug = subSlug === "n" ? "nhan-thuc-tinh-huong" : subSlug;
        const res = await fetch(
          `${API_URL}/api/industries/details/${fetchSlug}?timestamp=${new Date().getTime()}`,
        );
        const result = await res.json();
        if (result.success && result.data) {
          setData(result.data);
          if (result.data.solutions?.length > 0)
            setActiveTab(result.data.solutions[0].id);
        } else {
          setError(true);
        }
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    if (subSlug) fetchData();
    window.scrollTo(0, 0);
  }, [subSlug]);

  // --- LOGIC HIGHLIGHT KHI CUỘN ---
  useEffect(() => {
    if (!data?.solutions || loading) return;

    const options = {
      root: null,
      rootMargin: "-20% 0px -70% 0px", // Điểm kích hoạt highlight khi section chiếm phần trên màn hình
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Lấy ID gốc từ id của element (cắt bỏ phần 'section-')
          const id = entry.target.id.replace("section-", "");
          setActiveTab(id);
        }
      });
    }, options);

    data.solutions.forEach((sol) => {
      const el = document.getElementById(`section-${sol.id}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [data, loading]);

  const scrollToSection = (id) => {
    const element = document.getElementById(`section-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getProductInfo = (id) =>
    productList.find((p) => String(p.id) === String(id)) || null;

  if (loading)
    return (
      <div style={{ padding: "100px", textAlign: "center" }}>
        Đang tải dữ liệu...
      </div>
    );
  if (error || !data)
    return (
      <div style={{ padding: "100px", textAlign: "center" }}>
        <h2>Không tìm thấy nội dung</h2>
      </div>
    );

  return (
    <div className="app-detail-container">
      {/* 1. HERO */}
      <div className="app-hero">
        <div className="hero-bg-wrapper">
          <img
            src={data.hero?.image || data.heroImage}
            alt=""
            className="hero-img"
          />
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <h1 className="hero-title">{data.hero?.title || data.name}</h1>
          <p className="hero-subtitle">
            {data.hero?.subtitle || data.description}
          </p>
        </div>
      </div>

      {/* 2. CHALLENGES & BENEFITS */}
      {(data.painpoints?.length > 0 || data.advantages?.length > 0) && (
        <div className="comparison-section">
          <div className="section-container">
            <div className="comparison-grid">
              <div className="comp-col">
                <h3>Thách thức</h3>
                <ul className="comp-list painpoints-list">
                  {data.painpoints?.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="comp-col">
                <h3>Lợi ích</h3>
                <ul className="comp-list advantages-list">
                  {data.advantages?.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. SOLUTIONS SECTION */}
      {data.solutions && data.solutions.length > 0 && (
        <div className="solution-section">
          <h2 className="main-section-title">Giải Pháp</h2>

          {/* Thanh hướng dẫn STICKY */}
          <div className="solution-nav-wrapper">
            <div className="solution-tabs">
              {data.solutions.map((sol) => (
                <button
                  key={sol.id}
                  className={`tab-btn ${activeTab === sol.id ? "active" : ""}`}
                  onClick={() => scrollToSection(sol.id)}
                >
                  {sol.tabLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="section-container">
            {data.solutions.map((sol) => {
              const drones = (sol.drones || [])
                .map((d) => ({ ...getProductInfo(d.productId), ...d }))
                .filter((p) => p.id);
              const payloads = (sol.payloads || [])
                .map((p) => ({ ...getProductInfo(p.productId), ...p }))
                .filter((p) => p.id);

              return (
                <div
                  key={sol.id}
                  id={`section-${sol.id}`}
                  className="solution-block-wrapper"
                >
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
                        {sol.features?.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="dji-solutions-layout">
                    <div className="dji-grid-3">
                      <div className="dji-col">
                        <h4>Drone Platform</h4>
                        {drones.map((d) => (
                          <div className="dji-prod-item" key={d.id}>
                            <img
                              src={d.image?.replace(
                                "dji-official-aps.djicdn.com",
                                "dji-official-fe.djicdn.com",
                              )}
                              alt={d.name}
                              className="dji-prod-img"
                            />
                            <div className="dji-prod-info">
                              <h5>{d.name}</h5>
                              <ExpandableText text={d.description} />
                              <Link
                                to={`/product/${d.id}`}
                                className="dji-link"
                              >
                                Learn more ›
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="dji-col bordered">
                        <h4>Payload And Software</h4>
                        {payloads.map((p) => (
                          <div className="dji-prod-item" key={p.id}>
                            <img
                              src={p.image?.replace(
                                "dji-official-aps.djicdn.com",
                                "dji-official-fe.djicdn.com",
                              )}
                              alt={p.name}
                              className="dji-prod-img"
                            />
                            <div className="dji-prod-info">
                              <h5>{p.name}</h5>
                              <ExpandableText text={p.description} />
                              <Link
                                to={`/product/${p.id}`}
                                className="dji-link"
                              >
                                Learn more ›
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="dji-col bordered">
                        <h4>Workflow</h4>
                        <div className="dji-workflow">
                          {sol.details?.workflow?.map((w, idx) => (
                            <div className="dji-workflow-step" key={idx}>
                              <strong>
                                {idx + 1}. {w.title}
                              </strong>
                              <p>{w.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="back-nav">
        <Link to={`/industries/${slug}`} className="dji-link">
          ← Quay về trang tổng quan
        </Link>
      </div>
    </div>
  );
};

export default ApplicationDetail;
