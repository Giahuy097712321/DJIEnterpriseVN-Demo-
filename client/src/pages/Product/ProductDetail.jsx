import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams } from "react-router-dom";
import { MdOutlineReplay } from "react-icons/md";
import "./ProductDetail.css";
import "./ProductSpecsHeader.css";
import ProductHeader from "./ProductHeader";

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

// --- CÁC COMPONENT KHỐI (BLOCKS) ---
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

const MainHeroSection = ({ data }) => {
  const mediaType = getMediaType(data.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(data.image) : null;

  return (
    <div className="pd-main-hero-container">
      <div className="pd-main-hero-bg">
        {mediaType === "video" && (
          <video src={data.image} autoPlay muted loop playsInline />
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
        {mediaType === "image" && <img src={data.image} alt="" />}
        <div className="pd-main-hero-overlay"></div>
      </div>
      <div className="pd-main-hero-content animate-fade">
        {data.subtitle && (
          <p className="pd-main-hero-subtitle">{data.subtitle}</p>
        )}
        {data.mainTitle && (
          <h1 className="pd-main-hero-title">{data.mainTitle}</h1>
        )}
        {data.description && (
          <p className="pd-main-hero-desc">{data.description}</p>
        )}
        {data.buttonText && (
          <a href={data.buttonLink || "#"} className="pd-main-hero-btn">
            {data.buttonText}
          </a>
        )}
      </div>
    </div>
  );
};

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

// --- COMPONENT GỐC ---
const ProductDetail = () => {
  const { id } = useParams();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeGroupId, setActiveGroupId] = useState(null);

  // State quản lý ẩn/hiện thanh Sidebar
  const [showSidebar, setShowSidebar] = useState(false);

  const API_URL = "http://localhost:5000";

  useEffect(() => {
    fetch(`${API_URL}/api/product-manager/layout/${id}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success)
          setSections(Array.isArray(result.data) ? result.data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  // Lọc riêng các Item ngoài cùng (Root) và các Nhóm (Group)
  const rootItems = useMemo(
    () => sections.filter((s) => !s.parent_id),
    [sections],
  );
  const navGroups = useMemo(
    () => sections.filter((s) => s.type === "group"),
    [sections],
  );

  // Logic xử lý cuộn chuột ẩn/hiện Sidebar
  useEffect(() => {
    const handleScroll = () => {
      const groupElements = document.querySelectorAll(".pd-group-section");

      // 1. Logic đổi màu Active cho dấu chấm tròn
      let currentId = null;
      groupElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight / 2 && rect.bottom > 100)
          currentId = el.id;
      });
      if (currentId) setActiveGroupId(currentId);

      // 2. Logic Ẩn/Hiện thanh Sidebar
      if (groupElements.length > 0) {
        const firstRect = groupElements[0].getBoundingClientRect();
        const lastRect =
          groupElements[groupElements.length - 1].getBoundingClientRect();

        // Hiện Sidebar khi phần đầu của Nhóm đầu tiên lọt vào 80% màn hình,
        // và ẩn đi khi phần đuôi của Nhóm cuối cùng trôi qua khỏi màn hình.
        if (
          firstRect.top < window.innerHeight * 0.8 &&
          lastRect.bottom > window.innerHeight * 0.2
        ) {
          setShowSidebar(true);
        } else {
          setShowSidebar(false);
        }
      } else {
        setShowSidebar(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    setTimeout(handleScroll, 100);

    return () => window.removeEventListener("scroll", handleScroll);
  }, [navGroups]);

  // Hàm render chung để tránh lặp code
  const renderBlock = (child, index) => {
    if (child.type === "main_hero")
      return <MainHeroSection key={child.id} data={child} />;
    if (child.type === "tab_feature")
      return <TabSection key={child.id} data={child} />;
    if (child.type === "hero_feature")
      return <FeatureBanner key={child.id} section={child} />;
    if (child.type === "accessory_block")
      return <AccessorySection key={child.id} data={child} />;
    return (
      <ZigzagItem key={child.id} section={child} isReverse={index % 2 !== 0} />
    );
  };

  if (loading) return <div className="pd-loading">Đang tải...</div>;

  return (
    <main className="product-detail-wrapper">
      {/* NẾU ÔNG CÓ FILE PRODUCTHEADER RỒI THÌ BỎ COMMENT DÒNG DƯỚI ĐỂ NÓ HIỂN THỊ */}
      { <ProductHeader /> }

      <div className="pd-layout-container">
        {/* Gắn class động 'show' vào Sidebar */}
        {navGroups.length > 0 && (
          <aside className={`pd-sidebar-nav ${showSidebar ? "show" : ""}`}>
            <div className="pd-nav-track">
              {navGroups.map((group) => (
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
          {/* Duyệt toàn bộ các Khối ở ngoài cùng (Root) */}
          {rootItems.map((item, index) => {
            // Nếu là Nhóm, in ra Nhóm và các con bên trong
            if (item.type === "group") {
              const children = sections.filter(
                (child) => child.parent_id === item.id,
              );
              return (
                <section
                  key={item.id}
                  id={item.id}
                  className="pd-group-section"
                >
                  <div className="pd-group-content">
                    {children.map((child, cIdx) => renderBlock(child, cIdx))}
                  </div>
                </section>
              );
            }
            // Nếu không phải nhóm (Khối tự do), in thẳng ra màn hình luôn
            else {
              return (
                <div key={item.id} className="pd-standalone-block">
                  {renderBlock(item, index)}
                </div>
              );
            }
          })}
        </div>
      </div>
    </main>
  );
};

export default ProductDetail;
