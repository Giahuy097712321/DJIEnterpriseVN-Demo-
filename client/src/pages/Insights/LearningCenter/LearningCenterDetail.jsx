import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useLanguage } from "../../../context/LanguageContext";
import "./learningCenter.css";

const API_URL = import.meta.env.VITE_API_URL;

const LearningCenterDetail = () => {
  const { id } = useParams();
  const { lang } = useLanguage();
  const [learningCenter, setLearningCenter] = useState(null);
  const [relatedLearningCenters, setRelatedLearningCenters] = useState([]);
  const [language, setLanguage] = useState("en");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLearningCenter = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/api/learning-centers/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setLearningCenter(data.data);
        setRelatedLearningCenters(data.related || []);
      } catch (err) {
        console.error("Error fetching learningCenter:", err);
        setLearningCenter(null);
      } finally {
        setLoading(false);
      }
    };
    fetchLearningCenter();
  }, [id]);

  if (loading) {
    return <div className="blog-loading">Loading...</div>;
  }

  if (!learningCenter) {
    return (
      <div className="blog-not-found">
        <h2>Learning Center post not found</h2>
        <Link to="/learning-center">← Back to Learning Center</Link>
      </div>
    );
  }

  const getTitle = (learningCenter) => (lang === "en" ? learningCenter.titleEn : learningCenter.titleVi);
  const getDescription = (learningCenter) =>
    lang === "en" ? learningCenter.descriptionEn : learningCenter.descriptionVi;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString(lang === "en" ? "en-US" : "vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getAuthor = (b) => (lang === "en" ? b.authorEn : b.authorVi);

  return (
    <div className="blog-detail-page">
      {/* HERO - full width */}
      <div
        className="blog-detail-hero full-bleed"
        style={{ backgroundImage: `url(${learningCenter.image})` }}
      >
        <div className="blog-detail-hero-overlay" />
        <div className="blog-detail-hero-content">
          <div className="blog-breadcrumb">
            <Link to="/">Home</Link> / <Link to="/learning-center">Learning Center</Link> / <span>{getTitle(learningCenter)}</span>
          </div>
          <h1 className="blog-detail-title">{getTitle(learningCenter)}</h1>
        </div>
      </div>

      {/* MAIN CONTENT - single column */}
      <div className="blog-detail-container single-col">
        <article className="blog-detail-article">
          <div className="blog-detail-article-header">
            <p className="lead">{getDescription(learningCenter)}</p>
            <div className="author-row">
              <span className="author-by">By</span>
              <div className="author-avatar">
                <img src={learningCenter.image} alt={getAuthor(learningCenter)} />
              </div>
              <div className="author-meta">
                <div className="author-name">{getAuthor(learningCenter)}</div>
                <div className="author-date">{formatDate(learningCenter.publishDate)}</div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div
            className="blog-detail-content"
            dangerouslySetInnerHTML={{
              __html: lang === "en" ? learningCenter.contentEn : learningCenter.contentVi,
            }}
          />
        </article>
      </div>
    </div>
  );
};

export default LearningCenterDetail;
