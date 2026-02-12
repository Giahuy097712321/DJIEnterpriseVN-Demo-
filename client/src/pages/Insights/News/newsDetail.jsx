import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../../../context/LanguageContext";
import { newsText } from "../../../locales/news";
import "./newsDetail.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function NewsDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const t = newsText[lang];
  const [news, setNews] = useState(null);
  const [otherNews, setOtherNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper: get localized field
  const getField = (item, field) => {
    if (lang === "vi") return item[`${field}Vi`] || item[`${field}En`] || "";
    return item[`${field}En`] || item[`${field}Vi`] || "";
  };

  // Helper: get localized category name
  const getCategoryName = (catNameVi) => {
    if (!catNameVi) return "";
    const found = categories.find((c) => c.nameVi === catNameVi);
    if (!found) return catNameVi;
    return lang === "vi" ? (found.nameVi || found.nameEn) : (found.nameEn || found.nameVi);
  };

  // Fetch categories for localized display
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/news-categories`);
        const data = await response.json();
        if (data.success && data.data) {
          setCategories(data.data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchNewsDetail = async () => {
      try {
        const response = await fetch(`${API_URL}/api/news/${id}`);
        const data = await response.json();

        if (data.success) {
          setNews(data.data);
        } else {
          console.error("Failed to fetch news detail:", data.message);
        }
      } catch (error) {
        console.error("Error fetching news detail:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNewsDetail();
  }, [id]);

  // Fetch other news (2 latest, excluding current)
  useEffect(() => {
    const fetchOtherNews = async () => {
      try {
        const response = await fetch(`${API_URL}/api/news?limit=10`);
        const data = await response.json();
        if (data.success && data.data) {
          const filtered = data.data
            .filter((item) => String(item.id) !== String(id))
            .slice(0, 2);
          setOtherNews(filtered);
        }
      } catch (error) {
        console.error("Error fetching other news:", error);
      }
    };

    fetchOtherNews();
  }, [id]);

  if (loading) {
    return <div className="news-detail-loading">{t.loading}</div>;
  }

  if (!news) {
    return (
      <div className="news-detail-not-found">
        <h2>{t.notFound}</h2>
        <Link to="/insights/news">← {t.backToList}</Link>
      </div>
    );
  }

  return (
    <div className="news-detail">
      {/* BANNER */}
      <div className="news-detail-banner">
        <h1>
          <span className="banner-badge">{t.badge}</span>
          <span className="banner-title">{t.title}</span>
        </h1>
      </div>

      {/* MAIN CONTENT */}
      <div className="news-detail-container">
        <Link to="/insights/news" className="back-link">
          ← {t.backToList}
        </Link>

        <article className="news-article">
          <header className="news-header">
            <h1>{getField(news, "title")}</h1>
            {getField(news, "description") && <p className="news-subtitle">{getField(news, "description")}</p>}
            <div className="news-meta">
              <span className="publish-date">
                {new Date(news.publishDate).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-US")}
              </span>
              <span className="category">{getCategoryName(news.category)}</span>
            </div>
          </header>

          {news.image && (
            <figure className="news-featured-image">
              <img src={news.image} alt={getField(news, "title")} />
            </figure>
          )}

          <div className="news-content">
            {getField(news, "content") ? (
              <div
                className="content-body"
                dangerouslySetInnerHTML={{ __html: getField(news, "content") }}
              />
            ) : (
              <p>{t.contentSoon}</p>
            )}
          </div>

          {/* OTHER NEWS */}
          {otherNews.length > 0 && (
            <div className="other-news-section">
              <h2>{t.otherNews}</h2>
              <div className="other-news-list">
                {otherNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/insights/news/${item.id}`}
                    className="other-news-item"
                  >
                    <img
                      src={item.image || "https://via.placeholder.com/400x200"}
                      alt={getField(item, "title")}
                    />
                    <h3>{getField(item, "title")}</h3>
                    <span className="other-news-date">
                      {new Date(item.publishDate).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-GB")}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
