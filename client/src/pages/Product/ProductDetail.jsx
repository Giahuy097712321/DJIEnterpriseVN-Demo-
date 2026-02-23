import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams } from "react-router-dom";
import { MdOutlineReplay } from "react-icons/md";
import "./ProductDetail.css";

// --- CÁC HÀM HELPER ---
const getYouTubeId = (url) => {
  if (!url) return null;
  if (url.includes("shorts/")) return url.split("shorts/")[1].split("?")[0];
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

const getMediaType = (url) => {
  if (!url) return "none";
  if (url.match(/\.(mp4|webm|ogg|mov)($|\?)/i) || url.startsWith("data:video"))
    return "video";
  if (url.match(/(youtube\.com|youtu\.be)/i)) return "youtube";
  return "image";
};

const isHTML = (str) => {
  if (!str) return false;
  const doc = new DOMParser().parseFromString(str, "text/html");
  return Array.from(doc.body.childNodes).some((node) => node.nodeType === 1);
};

// --- COMPONENT VIDEO ZIGZAG ---
const ZigzagVideo = ({ src }) => {
  const videoRef = useRef(null);
  const [showReplay, setShowReplay] = useState(false);
  return (
    <div className="zigzag-video-container">
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        playsInline
        onEnded={() => setShowReplay(true)}
      />
      {showReplay && (
        <button
          className="zigzag-replay-btn"
          onClick={() => {
            videoRef.current.currentTime = 0;
            videoRef.current.play();
            setShowReplay(false);
          }}
        >
          <MdOutlineReplay />
        </button>
      )}
    </div>
  );
};

// --- COMPONENT FEATURE BANNER ---
const FeatureBanner = ({ section }) => {
  const mediaType = getMediaType(section.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(section.image) : null;
  const headerPos = section.headerPos || "top";

  const gapX = section.overlayGapX !== undefined ? section.overlayGapX : 8;
  const gapY = section.overlayGapY !== undefined ? section.overlayGapY : 8;

  const renderHeader = () => {
    if (!section.headerTitle && !section.headerDesc) return null;
    return (
      <div className="pd-hero-external">
        {section.headerTitle && (
          <h2 className="pd-hero-main-title">{section.headerTitle}</h2>
        )}
        {section.headerDesc && (
          <p className="pd-hero-main-desc">{section.headerDesc}</p>
        )}
      </div>
    );
  };

  return (
    <div className={`pd-hero-section pos-${headerPos}`}>
      {headerPos === "top" && renderHeader()}
      <div className="pd-hero-media-wrapper">
        <div className="pd-hero-media">
          {mediaType === "video" && (
            <video src={section.image} autoPlay muted loop playsInline />
          )}
          {mediaType === "youtube" && ytId && (
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0`}
              frameBorder="0"
              allowFullScreen
            ></iframe>
          )}
          {mediaType === "image" && <img src={section.image} alt="" />}
        </div>
        <div className="pd-hero-overlay">
          <div
            style={{
              position: "absolute",
              top: `${gapY}%`,
              bottom: `${gapY}%`,
              left: `${gapX}%`,
              right: `${gapX}%`,
              pointerEvents: "none",
            }}
          >
            {section.items?.map((item) => (
              <div
                key={item.id}
                className={`pd-hero-stat pos-${item.position}`}
                style={{ color: item.color || "#ffffff" }}
              >
                <span className="stat-title">{item.title}</span>
                <span className="stat-desc">{item.description}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {headerPos === "bottom" && renderHeader()}
    </div>
  );
};

// --- COMPONENT TAB SECTION ---
const TabSection = ({ data }) => {
  const [activeTab, setActiveTab] = useState(0);
  const tabs = data.tabs || [];
  const currentTab = tabs[activeTab];
  useEffect(() => {
    let timer;
    if (currentTab && getMediaType(currentTab.image) === "image") {
      timer = setTimeout(
        () => setActiveTab((prev) => (prev + 1) % tabs.length),
        5000,
      );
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
        {mediaType === "video" && (
          <video
            key={currentTab.id}
            src={currentTab.image}
            autoPlay
            muted
            playsInline
            className="animate-fade"
          />
        )}
        {mediaType === "youtube" && ytId && (
          <iframe
            key={currentTab.id}
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1`}
            frameBorder="0"
            allowFullScreen
            className="animate-fade"
          ></iframe>
        )}
        {(mediaType === "image" || mediaType === "none") && (
          <img
            key={currentTab.id}
            src={currentTab.image || "https://via.placeholder.com/800x450"}
            className="animate-fade"
            alt=""
          />
        )}
      </div>
      <div className="pd-tab-nav">
        {tabs.map((tab, idx) => (
          <button
            key={tab.id}
            className={`pd-tab-btn ${activeTab === idx ? "active" : ""}`}
            onClick={() => setActiveTab(idx)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="pd-tab-desc">{currentTab.description}</div>
    </div>
  );
};

// --- COMPONENT ACCESSORY ---
const AccessorySection = ({ data }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const accessories = data.items || data.accessories || [];
  const activeAcc = accessories[activeIndex];

  if (!activeAcc || accessories.length === 0) return null;

  return (
    <div className="pd-accessory-container">
      <h2 className="pd-accessory-main-title">{data.title}</h2>
      <div className="pd-accessory-grid">
        <div className="pd-acc-master animate-fade" key={activeAcc.id}>
          <div className="pd-acc-image-wrapper">
            {activeAcc.image && (
              <img src={activeAcc.image} alt={activeAcc.title} />
            )}
          </div>
          <h3 className="pd-acc-title">{activeAcc.title}</h3>
          <p className="pd-acc-desc">{activeAcc.description}</p>
          {activeAcc.buttonText && (
            <a href={activeAcc.buttonLink || "#"} className="pd-acc-btn">
              {activeAcc.buttonText}
            </a>
          )}
        </div>
        <div className="pd-acc-thumbnails">
          {accessories.map((acc, index) => (
            <div
              key={acc.id}
              className={`pd-acc-thumb-card ${activeIndex === index ? "active" : ""}`}
              onClick={() => setActiveIndex(index)}
            >
              <h4 className="pd-acc-thumb-title">{acc.title}</h4>
              <div className="pd-acc-thumb-img">
                {(acc.thumbImage || acc.image) && (
                  <img src={acc.thumbImage || acc.image} alt={acc.title} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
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
          <div style={{ aspectRatio: "16/9" }}>
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${ytId}`}
              frameBorder="0"
              allowFullScreen
            ></iframe>
          </div>
        )}
        {mediaType === "image" && (
          <img src={section.image} alt={section.title} />
        )}
      </div>
      <div className="pd-content">
        <h2 className="pd-title">{section.title}</h2>
        <div className="pd-description">
          {isHTML(section.description) ? (
            <div dangerouslySetInnerHTML={{ __html: section.description }} />
          ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
              {section.description
                ?.split("\n")
                .map((text, i) => text.trim() && <li key={i}>• {text}</li>)}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---
const ProductDetail = () => {
  const { id } = useParams();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  // TỐI ƯU HÓA HIỆU NĂNG: Dùng useRef để tránh re-render liên tục khi scroll
  const activeGroupRef = useRef(null);
  const sidebarVisibleRef = useRef(true);

  // Khuyến nghị dùng import.meta.env.VITE_API_URL nếu có
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    setLoading(true);
    fetch(`${API_URL}/api/product-manager/layout/${id}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success)
          setSections(Array.isArray(result.data) ? result.data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, API_URL]);

  const groupedSections = useMemo(() => {
    const groups = sections.filter((s) => s.type === "group");
    if (groups.length === 0 && sections.length > 0)
      return [
        {
          id: "default",
          title: "Tổng quan",
          children: sections,
          isVirtual: true,
        },
      ];
    return groups.map((group) => ({
      ...group,
      children: sections.filter((child) => child.parent_id === group.id),
    }));
  }, [sections]);

  // TỐI ƯU HÓA SỰ KIỆN CUỘN
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          // 1. Tính toán Section active
          const groupElements = document.querySelectorAll(".pd-group-section");
          let newActiveId = null;
          const viewportHalf = window.innerHeight / 2;

          groupElements.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < viewportHalf && rect.bottom > 100) {
              newActiveId = el.id;
            }
          });

          // Chỉ cập nhật state nếu ID THỰC SỰ thay đổi
          if (newActiveId && newActiveId !== activeGroupRef.current) {
            activeGroupRef.current = newActiveId;
            setActiveGroupId(newActiveId);
          }

          // 2. Tính toán ẩn hiện Sidebar
          const layoutContainer = document.querySelector(
            ".pd-layout-container",
          );
          if (layoutContainer) {
            const rect = layoutContainer.getBoundingClientRect();
            const shouldBeVisible = rect.bottom > window.innerHeight + 150;

            // Chỉ cập nhật state nếu trạng thái ẩn/hiện bị thay đổi
            if (shouldBeVisible !== sidebarVisibleRef.current) {
              sidebarVisibleRef.current = shouldBeVisible;
              setIsSidebarVisible(shouldBeVisible);
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    // Thuộc tính passive: true giúp trình duyệt cuộn mượt hơn rất nhiều
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Kích hoạt lần đầu
    return () => window.removeEventListener("scroll", handleScroll);
  }, [groupedSections]);

  // HIỂN THỊ SPINNER KHI ĐANG LOAD DATABASE
  if (loading)
    return (
      <div className="pd-loading-screen">
        <div className="pd-spinner"></div>
        <p>Đang tải dữ liệu sản phẩm...</p>
      </div>
    );

  return (
    <main className="product-detail-wrapper">
      <div className="pd-layout-container">
        {!groupedSections[0]?.isVirtual && (
          <aside
            className="pd-sidebar-nav"
            style={{
              opacity: isSidebarVisible ? 1 : 0,
              visibility: isSidebarVisible ? "visible" : "hidden",
              transition: "opacity 0.3s ease, visibility 0.3s ease",
            }}
          >
            <div className="pd-nav-track">
              {groupedSections.map((group) => (
                <div
                  key={group.id}
                  className={`pd-nav-item ${activeGroupId === String(group.id) ? "active" : ""}`}
                  onClick={() =>
                    window.scrollTo({
                      top: document.getElementById(group.id).offsetTop - 80,
                      behavior: "smooth",
                    })
                  }
                >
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
                  if (child.type === "tab_feature")
                    return <TabSection key={child.id} data={child} />;
                  if (child.type === "hero_feature")
                    return <FeatureBanner key={child.id} section={child} />;
                  if (child.type === "accessory_block")
                    return <AccessorySection key={child.id} data={child} />;
                  return (
                    <ZigzagItem
                      key={child.id}
                      section={child}
                      isReverse={index % 2 !== 0}
                    />
                  );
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
