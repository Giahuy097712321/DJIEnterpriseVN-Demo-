import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useLanguage } from "../../../context/LanguageContext";
import "./userStores.css";

const API_URL = import.meta.env.VITE_API_URL;

const UserStoresDetail = () => {
  const { id } = useParams();
  const { lang } = useLanguage();
  const [userStore, setUserStore] = useState(null);
  const [relatedUserStores, setRelatedUserStores] = useState([]);
  const [language, setLanguage] = useState("en");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserStore = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/api/user-stores/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setUserStore(data.data);
        setRelatedUserStores(data.related || []);
      } catch (err) {
        console.error("Error fetching userStore:", err);
        setUserStore(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUserStore();
  }, [id]);

  if (loading) {
    return <div className="blog-loading">Loading...</div>;
  }

  if (!userStore) {
    return (
      <div className="blog-not-found">
        <h2>User Story not found</h2>
        <Link to="/user-stores">← Back to User Stories</Link>
      </div>
    );
  }

  const getTitle = (userStore) => (lang === "en" ? userStore.titleEn : userStore.titleVi);
  const getDescription = (userStore) =>
    lang === "en" ? userStore.descriptionEn : userStore.descriptionVi;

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
        style={{ backgroundImage: `url(${userStore.image})` }}
      >
        <div className="blog-detail-hero-overlay" />
        <div className="blog-detail-hero-content">
          <div className="blog-breadcrumb">
            <Link to="/">Home</Link> / <Link to="/user-stores">User Stories</Link> / <span>{getTitle(userStore)}</span>
          </div>
          <h1 className="blog-detail-title">{getTitle(userStore)}</h1>
        </div>
      </div>

      {/* MAIN CONTENT - single column */}
      <div className="blog-detail-container single-col">
        <article className="blog-detail-article">
          <div className="blog-detail-article-header">
            <p className="lead">{getDescription(userStore)}</p>
            <div className="author-row">
              <span className="author-by">By</span>
              <div className="author-avatar">
                <img src={userStore.image} alt={getAuthor(userStore)} />
              </div>
              <div className="author-meta">
                <div className="author-name">{getAuthor(userStore)}</div>
                <div className="author-date">{formatDate(userStore.publishDate)}</div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div
            className="blog-detail-content"
            dangerouslySetInnerHTML={{
              __html: lang === "en" ? userStore.contentEn : userStore.contentVi,
            }}
          />
        </article>
      </div>
    </div>
  );
};

export default UserStoresDetail;