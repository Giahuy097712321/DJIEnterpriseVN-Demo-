import React, { useState, useRef } from "react";
import { FaImage } from "react-icons/fa";

// --- HELPER FUNCTIONS ---
export const getYouTubeId = (url) => {
  if (!url) return null;
  if (url.includes("shorts/")) return url.split("shorts/")[1].split("?")[0];
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

export const getMediaType = (url) => {
  if (!url) return "none";
  if (url.match(/\.(mp4|webm|ogg|mov)($|\?)/i) || url.startsWith("data:video"))
    return "video";
  if (url.match(/(youtube\.com|youtu\.be)/i)) return "youtube";
  return "image";
};

// --- COMPONENT PREVIEW VIDEO ---
export const PreviewVideo = ({ src }) => {
  const videoRef = useRef(null);
  const [showReplay, setShowReplay] = useState(false);

  const handleEnded = () => setShowReplay(true);

  const handleReplay = (e) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setShowReplay(false);
    }
  };

  return (
    <div className="pb-video-container">
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        playsInline
        onEnded={handleEnded}
        className="pb-media-element"
      />
      {showReplay && (
        <button type="button" onClick={handleReplay} className="pb-replay-btn" title="Phát lại">
           ↺
        </button>
      )}
    </div>
  );
};

// --- COMPONENT HIỂN THỊ MEDIA CHUNG ---
export const MediaPreview = ({ url, onDelete }) => {
  const type = getMediaType(url);
  const ytId = type === "youtube" ? getYouTubeId(url) : null;
  let previewClass = "pb-media-preview-box";
  if (type === "image") previewClass += " is-image";
  if (type === "video") previewClass += " is-video";

  return (
    <div className={previewClass}>
      {type === "video" && <PreviewVideo src={url} />}
      {type === "youtube" && ytId && (
        <div className="pb-youtube-wrapper">
          <iframe
            src={`https://www.youtube.com/embed/${ytId}`}
            frameBorder="0"
            allowFullScreen
            title="Preview"
            className="pb-youtube-iframe"
          ></iframe>
        </div>
      )}
      {type === "image" && (
        <img
          src={url}
          className="pb-media-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/300?text=Lỗi+Ảnh";
          }}
          alt="Preview"
        />
      )}
      {type === "none" && (
        <div className="pb-media-empty">
          <FaImage size={30} />
          <p>Chưa có file</p>
        </div>
      )}
      {type !== "none" && (
        <button onClick={onDelete} className="pb-remove-media-btn">
          ✕
        </button>
      )}
    </div>
  );
};