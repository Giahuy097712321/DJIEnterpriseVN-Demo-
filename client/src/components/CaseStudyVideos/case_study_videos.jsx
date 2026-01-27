import React from 'react';
import './case_study_videos.css';
import { useLanguage } from "../../context/LanguageContext";
import { caseStudyText } from "../../locales/caseStudy";

const videos = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1500964757637-c85e8a162699?q=80&w=2103&auto=format&fit=crop",
    duration: "3:45",
    category: {
      en: "Public Safety",
      vi: "An ninh & Cứu hộ",
    },
    title: {
      en: "Saving Lives in the Dolomites with Mavic 3 Enterprise",
      vi: "Cứu sống con người tại Dolomites với Mavic 3 Enterprise",
    },
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=2070&auto=format&fit=crop",
    duration: "2:15",
    category: {
      en: "Energy Inspection",
      vi: "Kiểm tra năng lượng",
    },
    title: {
      en: "Powerline Inspection Efficiency Increased by 400%",
      vi: "Hiệu quả kiểm tra đường dây điện tăng 400%",
    },
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1e?q=80&w=2070&auto=format&fit=crop",
    duration: "5:20",
    category: {
      en: "Surveying & Mapping",
      vi: "Khảo sát & Bản đồ",
    },
    title: {
      en: "Digital Twin Creation for Smart City Planning",
      vi: "Xây dựng Digital Twin cho quy hoạch thành phố thông minh",
    },
  },
];


const CaseStudyVideos = () => {
  const { lang } = useLanguage();
  const t = caseStudyText[lang];

  return (
    <section className="case-study-section">
      <div className="case-container">

        <div className="case-header">
          <h2>{t.title}</h2>
        </div>

        <div className="case-grid">

          {videos.map((video) => (
            <div key={video.id} className="case-card group">

              <div className="case-img-wrapper">
                <img
                  src={video.image}
                  alt={video.title[lang]}
                  className="case-img"
                />
              </div>

              <div className="case-gradient"></div>

              <div className="play-btn-overlay">
                <div className="play-btn">
                  <svg className="play-icon" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>

              <div className="duration-badge">{video.duration}</div>

              <div className="case-content">
                <span className="case-category">
                  {video.category[lang]}
                </span>
                <h3 className="case-title">
                  {video.title[lang]}
                </h3>
              </div>

            </div>
          ))}

          <div className="case-card view-all-card">
            <span className="view-all-sub">{t.discoverMore}</span>
            <div className="view-all-circle">
              <svg className="view-all-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
            <h3 className="view-all-text">{t.viewAll}</h3>
          </div>

        </div>
      </div>
    </section>
  );
};


export default CaseStudyVideos;