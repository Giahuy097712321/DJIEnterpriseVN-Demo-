import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { MdOutlineReplay } from "react-icons/md"; // Import icon mới
import "./ProductDetail.css";

// 1. Hàm lấy ID Youtube
const getYouTubeId = (url) => {
  if (!url) return null;
  if (url.includes("shorts/")) return url.split("shorts/")[1].split("?")[0];
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

// 2. Hàm xác định loại media
const getMediaType = (url) => {
  if (!url) return "none";
  if (
    url.match(/\.(mp4|webm|ogg|mov)($|\?)/i) ||
    url.startsWith("data:video")
  ) {
    return "video";
  }
  if (url.match(/(youtube\.com|youtu\.be)/i)) {
    return "youtube";
  }
  return "image";
};

// 3. Hàm kiểm tra HTML
const isHTML = (str) => {
  if (!str) return false;
  const doc = new DOMParser().parseFromString(str, "text/html");
  return Array.from(doc.body.childNodes).some((node) => node.nodeType === 1);
};

// --- [MỚI] COMPONENT VIDEO ZIGZAG (Đã cập nhật Icon Replay) ---
const ZigzagVideo = ({ src }) => {
  const videoRef = useRef(null);
  const [showReplay, setShowReplay] = useState(false);

  // Khi video kết thúc
  const handleEnded = () => {
    setShowReplay(true);
  };

  // Xử lý nút Replay
  const handleReplay = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setShowReplay(false);
    }
  };

  return (
    <div className="zigzag-video-container">
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        playsInline
        onEnded={handleEnded}
      />

      {/* Nút Replay mới với MdOutlineReplay */}
      {showReplay && (
        <button
          className="zigzag-replay-btn"
          onClick={handleReplay}
          title="Phát lại"
        >
          <MdOutlineReplay />
        </button>
      )}
    </div>
  );
};

// --- COMPONENT TAB SECTION ---
const TabSection = ({ data }) => {
  const [activeTab, setActiveTab] = useState(0);
  const tabs = data.tabs || [];
  const currentTab = tabs[activeTab];
  const timerRef = useRef(null);

  const handleNextTab = () => {
    setActiveTab((prev) => (prev + 1) % tabs.length);
  };

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (currentTab) {
      const type = getMediaType(currentTab.image);
      if (type === "image") {
        timerRef.current = setTimeout(handleNextTab, 5000);
      }
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [activeTab, currentTab]);

  const handleTabClick = (index) => {
    setActiveTab(index);
  };

  if (!currentTab) return null;

  const mediaType = getMediaType(currentTab.image);
  const ytId = mediaType === "youtube" ? getYouTubeId(currentTab.image) : null;

  return (
    <div className="pd-tab-container">
      <h2 className="pd-tab-main-title">{data.title}</h2>

      <div className="pd-tab-media">
        {mediaType === "video" && (
          <video
            key={currentTab.id}
            src={currentTab.image}
            autoPlay
            muted
            playsInline
            onEnded={handleNextTab}
            className="animate-fade"
          />
        )}

        {mediaType === "youtube" && ytId && (
          <iframe
            key={currentTab.id}
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=0&playlist=${ytId}`}
            title="YouTube video"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="animate-fade"
          ></iframe>
        )}

        {(mediaType === "image" || mediaType === "none") && (
          <img
            key={currentTab.id}
            src={currentTab.image || "https://via.placeholder.com/800x450"}
            alt={currentTab.label}
            className="animate-fade"
          />
        )}
      </div>

      <div className="pd-tab-nav">
        {tabs.map((tab, idx) => (
          <button
            key={tab.id}
            className={`pd-tab-btn ${activeTab === idx ? "active" : ""}`}
            onClick={() => handleTabClick(idx)}
          >
            {tab.label}
            {activeTab === idx && getMediaType(tab.image) === "image" && (
              <span className="pd-tab-progress"></span>
            )}
          </button>
        ))}
      </div>

      <div className="pd-tab-desc">{currentTab.description}</div>
    </div>
  );
};

// --- COMPONENT CHÍNH ---
const ProductDetail = () => {
  const { id } = useParams();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_URL = "http://localhost:5000";

  useEffect(() => {
    fetch(`${API_URL}/api/product-manager/layout/${id}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setSections(Array.isArray(result.data) ? result.data : []);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading)
    return (
      <div
        style={{
          background: "#000",
          height: "100vh",
          color: "#fff",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        Đang tải...
      </div>
    );

  return (
    <main className="product-detail-wrapper">
      <div className="pd-container">
        {sections.length === 0 ? (
          <div style={{ textAlign: "center", padding: 50, color: "#666" }}>
            Chưa có thông tin chi tiết.
          </div>
        ) : (
          sections.map((section, index) => {
            if (section.type === "tab_feature") {
              return <TabSection key={index} data={section} />;
            }

            const isReverse = index % 2 !== 0;
            const mediaType = getMediaType(section.image);
            const ytId =
              mediaType === "youtube" ? getYouTubeId(section.image) : null;

            return (
              <div
                key={index}
                className={`pd-block ${isReverse ? "reverse" : ""}`}
              >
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
                    <img
                      src={
                        section.image || "https://via.placeholder.com/800x600"
                      }
                      alt={section.title}
                    />
                  )}
                </div>

                <div className="pd-content">
                  <h2 className="pd-title">{section.title}</h2>
                  <div className="pd-description">
                    {isHTML(section.description) ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: section.description,
                        }}
                      />
                    ) : (
                      <ul style={{ listStyle: "none", padding: 0 }}>
                        {section.description
                          ? section.description
                              .split("\n")
                              .map(
                                (text, i) =>
                                  text.trim() && <li key={i}>• {text}</li>,
                              )
                          : ""}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </main>
  );
};

export default ProductDetail;
