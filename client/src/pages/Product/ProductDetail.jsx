import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams } from "react-router-dom";
import { MdOutlineReplay, MdKeyboardArrowDown } from "react-icons/md";
import "./ProductDetail.css";
import "./ProductSpecsHeader.css"; // Nếu ông có file này
import ProductHeader from "./ProductHeader"; // File Header xám của ông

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

// Hàm Helper để tạo style cho Text (Hỗ trợ Gradient)
const getTextStyle = (color) => {
  if (!color) return {};
  if (color.includes("gradient")) {
    return {
      backgroundImage: color,
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
      display: "inline-block", // Cần thiết để gradient hiển thị đúng trên một số trình duyệt
    };
  }
  return { color: color };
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

// 1. KHỐI MAIN HERO (BANNER CHÍNH)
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

// 2. KHỐI INDEX (MỤC LỤC LƯỚI TÙY CHỈNH ĐỘ RỘNG)
const IndexSection = ({ data }) => {
  const items = data.items || [];

  const scrollToTarget = (targetId) => {
    if (!targetId) return;
    const el = document.getElementById(targetId);
    if (el) {
      const offset = 120; // Bù trừ Navbar
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = el.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;
      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="pd-index-container animate-fade">
      <div className="pd-index-grid">
        {items.map((item) => {
          const mediaType = getMediaType(item.image);
          const ytId =
            mediaType === "youtube" ? getYouTubeId(item.image) : null;

          return (
            <div
              key={item.id}
              className="pd-index-card"
              style={{ gridColumn: `span ${item.width || 3}` }}
              onClick={() => scrollToTarget(item.targetId)}
            >
              <div className="pd-index-bg">
                {mediaType === "video" && (
                  <video src={item.image} autoPlay muted loop playsInline />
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
                {(mediaType === "image" || mediaType === "none") && (
                  <img
                    src={
                      item.image ||
                      "https://via.placeholder.com/600x400/111/333?text=No+Image"
                    }
                    alt={item.title}
                  />
                )}
                <div className="pd-index-overlay"></div>
              </div>
              <h3 className="pd-index-title">{item.title}</h3>
              <div className="pd-index-arrow">
                <MdKeyboardArrowDown />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 3. KHỐI FEATURE BANNER CÓ THÊM SẢN PHẨM LIÊN QUAN VÀ TRÀN VIỀN
const FeatureBanner = ({ section }) => {
  const mediaType = getMediaType(section.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(section.image) : null;
  const headerPos = section.headerPos || "top";
  const gapX = section.overlayGapX !== undefined ? section.overlayGapX : 8;
  const gapY = section.overlayGapY !== undefined ? section.overlayGapY : 8;

  const titleColor = section.headerTitleColor || "var(--dji-text-main)";

  // KIỂM TRA TRẠNG THÁI TRÀN VIỀN TỪ ADMIN
  const isFullWidth =
    section.isFullWidth === true || section.isFullWidth === "true";

  // 1. RENDER NỘI DUNG NGOÀI (THÔNG MINH + HỖ TRỢ XUỐNG DÒNG)
  const renderHeader = () => {
    const hasFeatures = section.headerFeatures?.length > 0;

    if (!section.headerTitle && !section.headerDesc && !hasFeatures)
      return null;
    const layoutClass = section.headerLayout === "split" ? "is-split" : "";

    // Hàm phụ để render Mô tả: Nếu là HTML thì dùng dangerouslySetInnerHTML, nếu không thì in bình thường
    const renderDescription = () => {
      if (!section.headerDesc) return null;
      if (isHTML(section.headerDesc)) {
        return (
          <div
            className="pd-hero-main-desc quill-content"
            dangerouslySetInnerHTML={{ __html: section.headerDesc }}
          />
        );
      }
      return <p className="pd-hero-main-desc">{section.headerDesc}</p>;
    };

    // NẾU CHỌN SPLIT NHƯNG KHÔNG CÓ THÔNG SỐ PHỤ -> CHIA 2 CỘT TITLE & DESC
    if (section.headerLayout === "split" && !hasFeatures) {
      return (
        <div className={`pd-hero-external ${layoutClass}`}>
          {section.headerTitle && (
            <h2 className="pd-hero-main-title" style={getTextStyle(titleColor)}>
              {section.headerTitle}
            </h2>
          )}
          {renderDescription()}
        </div>
      );
    }

    // TRƯỜNG HỢP CÒN LẠI
    return (
      <div className={`pd-hero-external ${layoutClass}`}>
        <div className="pd-hero-external-main">
          {section.headerTitle && (
            <h2
              className="pd-hero-main-title"
              style={{
                ...getTextStyle(titleColor),
                marginBottom: layoutClass ? "20px" : "",
              }}
            >
              {section.headerTitle}
            </h2>
          )}
          {renderDescription()}
        </div>

        {/* Render Grid tính năng phụ */}
        {hasFeatures && (
          <div
            className="pd-hero-features-grid"
            style={{
              gridTemplateColumns: `repeat(${section.headerFeaturesGridCols || 2}, 1fr)`,
            }}
          >
            {section.headerFeatures.map((hf) => (
              <div key={hf.id} className="pd-hero-feature-item">
                {hf.image && (
                  <img
                    src={hf.image}
                    alt={hf.title}
                    className="pd-hero-feature-icon"
                  />
                )}
                <h4>{hf.title}</h4>
                <p>{hf.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    // THÊM CLASS 'is-fullwidth' VÀO ĐÂY NẾU BẬT CHẾ ĐỘ TRÀN VIỀN
    <div
      className={`pd-hero-section pos-${headerPos} ${isFullWidth ? "is-fullwidth" : ""}`}
    >
      {headerPos === "top" && renderHeader()}

      {/* DÙNG THÊM 1 THẺ DIV ĐỂ BỌC MEDIA WRAPPER GIÚP NÓ KHÔNG BỊ FLEXBOX BÓP MÉO */}
      {mediaType !== "none" && (
        <div style={{ width: "100%", display: "block" }}>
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

            {/* --- ĐÃ SỬA: LỚP PHỦ CHỨA GRID ICON VÀ THÔNG SỐ CŨ --- */}
            <div className="pd-hero-overlay">
              {/* 1. LƯỚI ICON ĐÈ LÊN ẢNH (MỚI) */}
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                <div
                  className="pd-hero-icon-grid"
                  style={{
                    gridTemplateColumns: `repeat(${section.iconGridCols || 4}, 1fr)`,
                  }}
                >
                  {section.extraImages?.map((img) => (
                    <div key={img.id} className="pd-hero-icon-item">
                      {img.image && (
                        <img
                          src={img.image}
                          alt="icon"
                          className="pd-hero-icon-img"
                        />
                      )}
                      {img.title && (
                        <span className="pd-hero-icon-title">{img.title}</span>
                      )}
                      {img.description && (
                        <span className="pd-hero-icon-desc">
                          {img.description}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. THÔNG SỐ 9 VỊ TRÍ (CŨ) */}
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
                {section.items?.map((item) => {
                  // ĐOẠN CHẶN RỖNG MỚI: Nếu không nhập tiêu đề hoặc không có mô tả thì giấu luôn
                  if (!item.title?.trim() && !item.description?.trim())
                    return null;

                  return (
                    <div
                      key={item.id}
                      className={`pd-hero-stat pos-${item.position}`}
                      style={getTextStyle(item.color || "#ffffff")}
                    >
                      {item.title && (
                        <span className="stat-title">{item.title}</span>
                      )}
                      {item.description && (
                        <span className="stat-desc">{item.description}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {headerPos === "bottom" && renderHeader()}

      {/* DANH SÁCH SẢN PHẨM LIÊN QUAN */}
      {(section.relatedProducts?.length > 0 || section.relatedDesc) && (
        <div className="pd-hero-related-container">
          {section.relatedDesc && (
            <p className="pd-hero-related-desc">{section.relatedDesc}</p>
          )}

          {section.relatedProducts?.length > 0 && (
            <div
              className="pd-hero-related-grid"
              style={{
                gridTemplateColumns: `repeat(${section.relatedGridCols || 2}, 1fr)`,
              }}
            >
              {section.relatedProducts.map((prod) => (
                <div key={prod.id} className="pd-hero-related-card">
                  {/* Cột chữ bên trái */}
                  <div className="pd-hero-related-text-content">
                    <h4 className="pd-hero-related-title">{prod.title}</h4>
                    <p className="pd-hero-related-text">{prod.description}</p>
                    <a href={prod.link || "#"} className="pd-hero-related-link">
                      Learn more &gt;
                    </a>
                  </div>
                  {/* Cột ảnh bên phải */}
                  <div className="pd-hero-related-img">
                    {prod.image && <img src={prod.image} alt={prod.title} />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
// 4. KHỐI TAB
const TabSection = ({ data }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const tabs = data.tabs || [];
  const currentTab = tabs[activeTab];

  // Refs cho thanh highlight ngang
  const tabsRef = useRef([]);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

  useEffect(() => {
    if (data.tabLayout !== "vertical" && data.tabLayout !== "zigzag") {
      const btn = tabsRef.current[activeTab];
      if (btn) {
        setIndicatorStyle({ left: btn.offsetLeft, width: btn.offsetWidth });
      }
    }
  }, [activeTab, tabs.length, data.tabLayout]);

  const handleSwitchTab = (index) => {
    if (index === activeTab) return;
    setIsFading(true);
    setTimeout(() => {
      setActiveTab(index);
      setIsFading(false);
    }, 150);
  };

  useEffect(() => {
    let timer;
    if (currentTab && getMediaType(currentTab.image) === "image") {
      timer = setTimeout(
        () => handleSwitchTab((activeTab + 1) % tabs.length),
        7000,
      );
    }
    return () => clearTimeout(timer);
  }, [activeTab, currentTab, tabs.length]);

  if (!currentTab) return null;
  const mediaType = getMediaType(currentTab.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(currentTab.image) : null;

  const isVertical = data.tabLayout === "vertical";
  const isZigzag = data.tabLayout === "zigzag";
  const mediaPos = data.mediaPosition || "left";

  // Component dùng chung để render Media
  const renderMedia = () => (
    <div className={`pd-tab-media-inner ${isFading ? "fade-out" : "fade-in"}`}>
      {mediaType === "video" && (
        <video
          src={currentTab.image}
          autoPlay
          muted
          playsInline
          onEnded={() => handleSwitchTab((activeTab + 1) % tabs.length)}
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
        ></iframe>
      )}
      {(mediaType === "image" || mediaType === "none") && (
        <img
          key={currentTab.id}
          src={currentTab.image || "https://via.placeholder.com/800x450"}
          alt=""
        />
      )}
    </div>
  );

  return (
    <div
      className={`pd-tab-container ${isVertical ? "is-vertical" : ""} ${isZigzag ? "is-zigzag" : ""}`}
    >
      {/* Tiêu đề chung luôn nằm trên cùng */}
      {data.title && (
        <h3
          className="pd-tab-main-title"
          style={getTextStyle(data.titleColor || "#ffffff")}
        >
          {data.title}
        </h3>
      )}
      {data.description && (
        <p className="pd-tab-main-desc">{data.description}</p>
      )}

      {/* --- RENDER THEO BỐ CỤC ZIGZAG (MỚI) --- */}
      {isZigzag ? (
        <div className="pd-tab-body-zigzag-wrapper">
          <div
            className={`pd-tab-content-zigzag ${mediaPos === "right" ? "row-reverse" : ""}`}
          >
            <div className="pd-tab-media-zigzag">{renderMedia()}</div>
            {/* Chữ cũng được làm hiệu ứng Fade để đổi mượt mà theo ảnh */}
            <div
              className={`pd-tab-text-zigzag ${isFading ? "fade-out" : "fade-in"}`}
            >
              <h4 className="pd-tab-zigzag-title">{currentTab.label}</h4>
              <p className="pd-tab-zigzag-desc">{currentTab.description}</p>
            </div>
          </div>
          {/* Thanh Nav nằm ngang bên dưới */}
          <div className="pd-tab-nav-zigzag">
            {tabs.map((tab, idx) => (
              <button
                key={tab.id}
                className={`pd-tab-btn-zigzag ${activeTab === idx ? "active" : ""}`}
                onClick={() => handleSwitchTab(idx)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      ) : /* --- RENDER THEO BỐ CỤC DỌC --- */
      isVertical ? (
        <div
          className={`pd-tab-body-vert ${mediaPos === "right" ? "row-reverse" : ""}`}
        >
          <div className="pd-tab-media-vert">{renderMedia()}</div>
          <div className="pd-tab-nav-vert">
            {tabs.map((tab, idx) => (
              <div
                key={tab.id}
                className={`pd-tab-btn-vert ${activeTab === idx ? "active" : ""}`}
                onClick={() => handleSwitchTab(idx)}
              >
                <h4>{tab.label}</h4>
                {activeTab === idx && (
                  <p className="fade-in-text">{tab.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* --- RENDER THEO BỐ CỤC NGANG (MẶC ĐỊNH) --- */
        <div className="pd-tab-body-horiz">
          <div className="pd-tab-media">{renderMedia()}</div>
          <div className="pd-tab-nav">
            {tabs.map((tab, idx) => (
              <button
                key={tab.id}
                ref={(el) => (tabsRef.current[idx] = el)}
                className={`pd-tab-btn ${activeTab === idx ? "active" : ""}`}
                onClick={() => handleSwitchTab(idx)}
              >
                {tab.label}
              </button>
            ))}
            <div
              className="pd-tab-indicator"
              style={{ left: indicatorStyle.left, width: indicatorStyle.width }}
            />
          </div>
          <div className="pd-tab-desc">{currentTab.description}</div>
        </div>
      )}
    </div>
  );
};
// 5. KHỐI ACCESSORY
const AccessorySection = ({ data }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const accessories = data.items || data.accessories || [];
  const activeAcc = accessories[activeIndex];

  if (!activeAcc || accessories.length === 0) return null;

  const hideBuyNow = data.hideBuyNow === true;
  const layoutMode = data.layout || "master_detail";
  const mediaPos = data.mediaPosition || "left";

  const handleSwitchTab = (index) => {
    if (index === activeIndex) return;
    setIsFading(true);
    setTimeout(() => {
      setActiveIndex(index);
      setIsFading(false);
    }, 150);
  };

  // Tự động chuyển tab sau 7s (nếu là ảnh)
  useEffect(() => {
    let timer;
    if (activeAcc && getMediaType(activeAcc.image) === "image") {
      timer = setTimeout(
        () => handleSwitchTab((activeIndex + 1) % accessories.length),
        7000,
      );
    }
    return () => clearTimeout(timer);
  }, [activeIndex, activeAcc, accessories.length]);

  const renderMedia = (url) => {
    const type = getMediaType(url);
    const ytId = type === "youtube" ? getYouTubeId(url) : null;
    if (type === "video")
      return (
        <video
          src={url}
          autoPlay
          muted
          playsInline
          onEnded={() => handleSwitchTab((activeIndex + 1) % accessories.length)}
        />
      );
    if (type === "youtube" && ytId)
      return (
        <iframe
          src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1`}
          frameBorder="0"
          allowFullScreen
        ></iframe>
      );
    return <img src={url} alt="" />;
  };

  return (
    <div className="pd-accessory-container">
      <h2
        className="pd-accessory-main-title"
        style={getTextStyle(data.titleColor || "#ffffff")}
      >
        {data.title}
      </h2>

      {layoutMode === "master_detail" ? (
        /* GIAO DIỆN BẢN CŨ (MASTER - DETAIL) */
        <div className="pd-accessory-grid">
          <div className="pd-acc-master animate-fade" key={activeAcc.id}>
            <div className="pd-acc-image-wrapper">
              {activeAcc.image && (
                <img src={activeAcc.image} alt={activeAcc.title} />
              )}
            </div>
            {/* THÊM GETTEXTSTYLE CHO TIÊU ĐỀ MASTER */}
            <h3
              className="pd-acc-title"
              style={getTextStyle(activeAcc.titleColor || "#ffffff")}
            >
              {activeAcc.title}
            </h3>
            <p className="pd-acc-desc">{activeAcc.description}</p>

            {!hideBuyNow &&
              activeAcc.showBuyNow !== false &&
              activeAcc.buttonText && (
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
                {/* THÊM GETTEXTSTYLE CHO TIÊU ĐỀ THUMBNAIL */}
                <h4
                  className="pd-acc-thumb-title"
                  style={getTextStyle(acc.titleColor || "#ffffff")}
                >
                  {acc.title}
                </h4>
                <div className="pd-acc-thumb-img">
                  {(acc.thumbImage || acc.image) && (
                    <img src={acc.thumbImage || acc.image} alt={acc.title} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* GIAO DIỆN BẢN MỚI (MODERN TABS - GIỐNG ZIGZAG) */
        <div className="pd-acc-modern-wrapper">
          <div
            className={`pd-acc-modern-content ${mediaPos === "right" ? "row-reverse" : ""}`}
          >
            <div className="pd-acc-modern-media">
              <div
                className={`pd-acc-media-inner ${isFading ? "fade-out" : "fade-in"}`}
              >
                {activeAcc.image ? (
                  renderMedia(activeAcc.image)
                ) : (
                  <div className="pd-acc-no-media">No Media</div>
                )}
              </div>
            </div>

            <div
              className={`pd-acc-modern-text ${isFading ? "fade-out" : "fade-in"}`}
            >
              {/* THÊM GETTEXTSTYLE CHO TIÊU ĐỀ BẢN MỚI */}
              <h3
                className="pd-acc-modern-title"
                style={getTextStyle(activeAcc.titleColor || "#ffffff")}
              >
                {activeAcc.title}
              </h3>
              <p className="pd-acc-modern-desc">{activeAcc.description}</p>

              {!hideBuyNow &&
                activeAcc.showBuyNow !== false &&
                activeAcc.buttonText && (
                  <a
                    href={activeAcc.buttonLink || "#"}
                    className="pd-acc-modern-btn"
                  >
                    {activeAcc.buttonText}
                  </a>
                )}
            </div>
          </div>

          <div className="pd-acc-modern-nav">
            {accessories.map((acc, index) => (
              <button
                key={acc.id}
                className={`pd-acc-modern-tab ${activeIndex === index ? "active" : ""}`}
                onClick={() => handleSwitchTab(index)}
              >
                {acc.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
// 6. KHỐI ZIGZAG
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
        <h2 className="pd-title" style={getTextStyle(section.titleColor)}>
          {section.title}
        </h2>
        {section.subTitle && (
          <h3
            className="pd-sub-title"
            style={getTextStyle(section.subTitleColor || "#888888")}
          >
            {section.subTitle}
          </h3>
        )}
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
// 7. KHỐI GRID FEATURE (LƯỚI TÍNH NĂNG 2 CỘT)
const GridFeatureSection = ({ data }) => {
  const items = data.items || [];
  if (items.length === 0) return null;

  return (
    <div className="pd-grid-feature-container">
      {data.title && (
        <h2
          className="pd-grid-main-title"
          style={getTextStyle(data.titleColor)}
        >
          {data.title}
        </h2>
      )}
      {data.subTitle && (
        <p
          className="pd-grid-sub-title"
          style={getTextStyle(data.subTitleColor || "#aaaaaa")}
        >
          {data.subTitle}
        </p>
      )}

      <div className="pd-grid-feature-list">
        {items.map((item) => {
          const mediaType = getMediaType(item.image);
          const ytId =
            mediaType === "youtube" ? getYouTubeId(item.image) : null;

          return (
            <div key={item.id} className="pd-grid-card">
              <div className="pd-grid-media">
                {mediaType === "video" && (
                  <video src={item.image} autoPlay muted loop playsInline />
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
                {mediaType === "image" && (
                  <img src={item.image} alt={item.title} />
                )}
              </div>
              <div className="pd-grid-content">
                <h3
                  className="pd-grid-title"
                  style={getTextStyle(item.titleColor)}
                >
                  {item.title}
                </h3>
                <div className="pd-grid-desc">
                  {item.description.split("\n").map((line, i) => (
                    <p key={i} style={{ margin: "0 0 10px 0" }}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
// 8. KHỐI MINI COMPARE (SO SÁNH THÔNG SỐ)
const MiniCompareSection = ({ data }) => {
  const columns = data.columns || [];
  if (columns.length === 0) return null;

  // HÀM ĐÃ ĐƯỢC SỬA LỖI: Ưu tiên nhận diện thay đổi từ bảng màu mới chuẩn xác
  const getBgStyle = (prefix, oldField, defaultColor) => {
    // Ưu tiên 1: Nếu người dùng đã chọn Màu 1 hoặc thay đổi Kiểu màu trong bảng mới
    if (data[`${prefix}Color1`] || data[`${prefix}Type`]) {
      const type = data[`${prefix}Type`] || "solid";
      const c1 = data[`${prefix}Color1`] || defaultColor;
      const c2 = data[`${prefix}Color2`] || "#000000";
      const angle = data[`${prefix}Angle`] || "180deg";

      if (type === "linear")
        return { background: `linear-gradient(${angle}, ${c1}, ${c2})` };
      if (type === "radial")
        return {
          background: `radial-gradient(circle at center, ${c1} 0%, ${c2} 100%)`,
        };
      return { background: c1 };
    }

    // Ưu tiên 2: Fallback lấy dữ liệu ở ô nhập tay cũ (nếu có) để không mất cấu hình cũ
    if (data[oldField]) {
      return { background: data[oldField] };
    }

    // Ưu tiên 3: Trả về mặc định
    return { background: defaultColor };
  };

  // Áp dụng đúng tiền tố và tên trường cũ
  const bgStyle = getBgStyle("bg", "bgColor", "#000000");
  const colBgStyle = getBgStyle("colBg", "columnBgColor", "#0c0f16");

  const isFullWidth = data.isFullWidth === true || data.isFullWidth === "true";

  return (
    <div className="pd-mini-compare-wrapper" style={bgStyle}>
      {/* 1. RENDER HEADER BANNER */}
      {(data.headerTitle || data.headerDesc || data.headerImage) && (
        <div
          className={`pd-mc-header-section ${isFullWidth ? "is-fullwidth" : ""}`}
        >
          <div className="pd-mc-header-text">
            {data.headerTitle && (
              <h2
                className="pd-mc-main-title"
                style={getTextStyle(data.headerTitleColor || "#ffffff")}
              >
                {data.headerTitle}
              </h2>
            )}
            {data.headerDesc && (
              <p className="pd-mc-main-desc">{data.headerDesc}</p>
            )}
          </div>

          {data.headerImage && (
            <div className="pd-mc-hero-media">
              <img src={data.headerImage} alt="Compare Banner" />
            </div>
          )}
        </div>
      )}

      {/* 2. RENDER LƯỚI SO SÁNH */}
      <div className="pd-mini-compare-container">
        <div
          className="pd-mc-grid"
          style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}
        >
          {columns.map((col) => (
            <div key={col.id} className="pd-mc-column">
              {/* CHỈ HIỆN ẢNH KHI CÓ ẢNH, TRÁNH KHOẢNG TRỐNG */}
              {col.image && (
                <div className="pd-mc-image">
                  <img src={col.image} alt={col.title} />
                </div>
              )}

              {/* KHỐI CHỨA CHỮ ĐƯỢC ÁP DỤNG MÀU NỀN VÀ GRADIENT VÀO ĐÂY */}
              <div className="pd-mc-content-wrapper" style={colBgStyle}>
                <h3
                  className="pd-mc-title"
                  style={getTextStyle(col.titleColor || "#ffffff")}
                >
                  {col.title}
                </h3>

                <div className="pd-mc-specs-list">
                  {col.specs?.map((spec) => (
                    <div key={spec.id} className="pd-mc-spec-item">
                      <h4 className="pd-mc-spec-name">{spec.name}</h4>
                      <div className="pd-mc-spec-value">
                        {spec.value.split("\n").map((line, i) => (
                          <p key={i} style={{ margin: "0 0 6px 0" }}>
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 9. KHỐI TIÊU ĐỀ ĐỘC LẬP (TITLE BLOCK)
const TitleBlockSection = ({ data }) => {
  if (!data.mainTitle && !data.subTitle) return null;

  // Lấy khoảng cách 2 tiêu đề, mặc định là 15px
  const titleGap = data.titleGap !== undefined ? data.titleGap : 15;

  return (
    <div
      className="pd-title-block-container"
      style={{
        marginTop: `${data.marginTop !== undefined ? data.marginTop : 80}px`,
        marginBottom: `${data.marginBottom !== undefined ? data.marginBottom : 40}px`,
        textAlign: data.textAlign || "center",
      }}
    >
      {data.mainTitle && (
        <h2
          className="pd-tb-main-title"
          // Chèn thêm titleGap vào thuộc tính marginBottom
          style={{
            ...getTextStyle(data.mainTitleColor || "#ffffff"),
            marginBottom: `${titleGap}px`,
          }}
        >
          {data.mainTitle}
        </h2>
      )}
      {data.subTitle && (
        <h3
          className="pd-tb-sub-title"
          style={getTextStyle(data.subTitleColor || "#aaaaaa")}
        >
          {data.subTitle}
        </h3>
      )}
    </div>
  );
};

// --- COMPONENT CHÍNH ---
const ProductDetail = () => {
  const { id } = useParams();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeGroupId, setActiveGroupId] = useState(null);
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

  const rootItems = useMemo(
    () => sections.filter((s) => !s.parent_id),
    [sections],
  );
  const navGroups = useMemo(
    () => sections.filter((s) => s.type === "group"),
    [sections],
  );

  useEffect(() => {
    const handleScroll = () => {
      const groupElements = document.querySelectorAll(".pd-group-section");

      let currentId = null;
      groupElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight / 2 && rect.bottom > 100)
          currentId = el.id;
      });
      if (currentId) setActiveGroupId(currentId);

      if (groupElements.length > 0) {
        const firstRect = groupElements[0].getBoundingClientRect();
        const lastRect =
          groupElements[groupElements.length - 1].getBoundingClientRect();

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

  const renderBlock = (child, index) => {
    if (child.type === "main_hero")
      return <MainHeroSection key={child.id} data={child} />;
    if (child.type === "index_block")
      return <IndexSection key={child.id} data={child} />;
    if (child.type === "tab_feature")
      return <TabSection key={child.id} data={child} />;
    if (child.type === "hero_feature")
      return <FeatureBanner key={child.id} section={child} />;
    if (child.type === "accessory_block")
      return <AccessorySection key={child.id} data={child} />;
    if (child.type === "grid_feature")
      return <GridFeatureSection key={child.id} data={child} />;
    if (child.type === "mini_compare")
      return <MiniCompareSection key={child.id} data={child} />;
    if (child.type === "title_block")
      return <TitleBlockSection key={child.id} data={child} />;
    return (
      <ZigzagItem key={child.id} section={child} isReverse={index % 2 !== 0} />
    );
  };

  if (loading) return <div className="pd-loading">Đang tải...</div>;

  return (
    <main className="product-detail-wrapper">
      {/* THANH NAVBAR XÁM TRÊN CÙNG ĐƯỢC CỐ ĐỊNH BỞI CSS */}
      <div className="product-header-sticky-wrapper">
        <ProductHeader />
      </div>

      <div className="pd-layout-container">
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
          {rootItems.map((item, index) => {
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
            } else {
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
