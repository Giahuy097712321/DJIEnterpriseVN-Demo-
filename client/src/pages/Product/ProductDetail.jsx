import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams } from "react-router-dom";
import { MdOutlineReplay } from "react-icons/md";
import "./ProductDetail.css";

// --- CÁC HÀM HELPER (Giữ nguyên) ---
const getYouTubeId = (url) => {
  if (!url) return null;
  if (url.includes("shorts/")) return url.split("shorts/")[1].split("?")[0];
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

const getMediaType = (url) => {
  if (!url) return "none";
  if (url.match(/\.(mp4|webm|ogg|mov)($|\?)/i) || url.startsWith("data:video")) return "video";
  if (url.match(/(youtube\.com|youtu\.be)/i)) return "youtube";
  return "image";
};

const isHTML = (str) => {
  if (!str) return false;
  const doc = new DOMParser().parseFromString(str, "text/html");
  return Array.from(doc.body.childNodes).some((node) => node.nodeType === 1);
};

// --- COMPONENT VIDEO ZIGZAG (Giữ nguyên) ---
const ZigzagVideo = ({ src }) => {
  const videoRef = useRef(null);
  const [showReplay, setShowReplay] = useState(false);
  return (
    <div className="zigzag-video-container">
      <video ref={videoRef} src={src} autoPlay muted playsInline onEnded={() => setShowReplay(true)} />
      {showReplay && (
        <button className="zigzag-replay-btn" onClick={() => { videoRef.current.currentTime = 0; videoRef.current.play(); setShowReplay(false); }}>
          <MdOutlineReplay />
        </button>
      )}
    </div>
  );
};

// --- COMPONENT FEATURE BANNER (ĐÃ SỬA LOGIC HIỂN THỊ HEADER) ---
const FeatureBanner = ({ section }) => {
  const mediaType = getMediaType(section.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(section.image) : null;

  // Xác định vị trí header, mặc định là 'top' nếu không có dữ liệu
  const headerPos = section.headerPos || 'top';

  // Hàm render header bên ngoài
  const renderHeader = () => {
    // Nếu không có tiêu đề VÀ không có mô tả thì không render gì cả
    if (!section.headerTitle && !section.headerDesc) return null;

    return (
      <div className="pd-hero-external">
          {section.headerTitle && <h2 className="pd-hero-main-title">{section.headerTitle}</h2>}
          {section.headerDesc && <p className="pd-hero-main-desc">{section.headerDesc}</p>}
      </div>
    );
  }

  return (
    <div className={`pd-hero-section pos-${headerPos}`}>
      {/* Hiển thị ở trên nếu vị trí là 'top' */}
      {headerPos === 'top' && renderHeader()}

      <div className="pd-hero-media-wrapper">
        <div className="pd-hero-media">
            {mediaType === "video" && <video src={section.image} autoPlay muted loop playsInline />}
            {mediaType === "youtube" && ytId && (
                <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}`} frameBorder="0" allowFullScreen></iframe>
            )}
            {mediaType === "image" && <img src={section.image} alt="" />}
        </div>
        
        {/* Lớp thông số đè lên media */}
        <div className="pd-hero-overlay">
            {section.items?.map((item) => (
            <div key={item.id} className={`pd-hero-stat pos-${item.position}`} style={{ color: item.color }}>
                <span className="stat-title">{item.title}</span>
                <span className="stat-desc">{item.description}</span>
            </div>
            ))}
        </div>
      </div>

      {/* Hiển thị ở dưới nếu vị trí là 'bottom' */}
      {headerPos === 'bottom' && renderHeader()}
    </div>
  );
};

// --- CÁC COMPONENT KHÁC (Giữ nguyên) ---
const TabSection = ({ data }) => {
  const [activeTab, setActiveTab] = useState(0);
  const tabs = data.tabs || [];
  const currentTab = tabs[activeTab];
  useEffect(() => {
    let timer;
    if (currentTab && getMediaType(currentTab.image) === "image") {
      timer = setTimeout(() => setActiveTab((prev) => (prev + 1) % tabs.length), 5000);
    }
    return () => clearTimeout(timer);
  }, [activeTab, currentTab, tabs.length]);

  if (!currentTab) return null;
  const mediaType = getMediaType(currentTab.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(currentTab.image) : null;

  return (
    <div className="pd-tab-container">
      <h3 className="pd-tab-main-title">{data.title}</h3>
      <div className="pd-tab-media">
        {mediaType === "video" && <video key={currentTab.id} src={currentTab.image} autoPlay muted playsInline className="animate-fade" />}
        {mediaType === "youtube" && ytId && <iframe key={currentTab.id} width="100%" height="100%" src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1`} frameBorder="0" allowFullScreen className="animate-fade"></iframe>}
        {(mediaType === "image" || mediaType === "none") && <img key={currentTab.id} src={currentTab.image || "https://via.placeholder.com/800x450"} className="animate-fade" alt="" />}
      </div>
      <div className="pd-tab-nav">
        {tabs.map((tab, idx) => (
          <button key={tab.id} className={`pd-tab-btn ${activeTab === idx ? "active" : ""}`} onClick={() => setActiveTab(idx)}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="pd-tab-desc">{currentTab.description}</div>
    </div>
  );
};

const ZigzagItem = ({ section, isReverse }) => {
  const mediaType = getMediaType(section.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(section.image) : null;

  return (
    <div className={`pd-block ${isReverse ? "reverse" : ""}`}>
      <div className="pd-image">
        {mediaType === "video" && <ZigzagVideo src={section.image} />}
        {mediaType === "youtube" && ytId && (
          <div style={{ aspectRatio: "16/9" }}><iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${ytId}`} frameBorder="0" allowFullScreen></iframe></div>
        )}
        {mediaType === "image" && <img src={section.image} alt={section.title} />}
      </div>
      <div className="pd-content">
        <h2 className="pd-title">{section.title}</h2>
        <div className="pd-description">
          {isHTML(section.description) ? <div dangerouslySetInnerHTML={{ __html: section.description }} /> : 
          <ul style={{ listStyle: "none", padding: 0 }}>{section.description?.split("\n").map((text, i) => text.trim() && <li key={i}>• {text}</li>)}</ul>}
        </div>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT (Giữ nguyên logic) ---
const ProductDetail = () => {
  const { id } = useParams();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const API_URL = "http://localhost:5000";

  useEffect(() => {
    fetch(`${API_URL}/api/product-manager/layout/${id}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) setSections(Array.isArray(result.data) ? result.data : []);
        setLoading(false);
      }).catch(() => setLoading(false));
  }, [id]);

  const groupedSections = useMemo(() => {
    const groups = sections.filter((s) => s.type === "group");
    if (groups.length === 0 && sections.length > 0) return [{ id: "default", title: "Tổng quan", children: sections, isVirtual: true }];
    return groups.map((group) => ({ ...group, children: sections.filter((child) => child.parent_id === group.id) }));
  }, [sections]);

  useEffect(() => {
    const handleScroll = () => {
      const groupElements = document.querySelectorAll(".pd-group-section");
      let currentId = null;
      groupElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight / 2 && rect.bottom > 100) currentId = el.id;
      });
      if (currentId) setActiveGroupId(currentId);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [groupedSections]);

  if (loading) return <div className="pd-loading">Đang tải...</div>;

  return (
    <main className="product-detail-wrapper">
      <div className="pd-layout-container">
        {!groupedSections[0]?.isVirtual && (
          <aside className="pd-sidebar-nav">
            <div className="pd-nav-track">
              {groupedSections.map((group) => (
                <div key={group.id} className={`pd-nav-item ${activeGroupId === String(group.id) ? "active" : ""}`} onClick={() => window.scrollTo({ top: document.getElementById(group.id).offsetTop - 80, behavior: "smooth" })}>
                  <span className="pd-nav-text">{group.title}</span>
                </div>
              ))}
            </div>
          </aside>
        )}

        <div className="pd-content-area">
          {groupedSections.map((group) => (
            <section key={group.id} id={group.id} className="pd-group-section">
              <div className="pd-group-content">
                {group.children.map((child, index) => {
                  if (child.type === "tab_feature") return <TabSection key={child.id} data={child} />;
                  if (child.type === "hero_feature") return <FeatureBanner key={child.id} section={child} />;
                  return <ZigzagItem key={child.id} section={child} isReverse={index % 2 !== 0} />;
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
};

export default ProductDetail;