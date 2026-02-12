import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../../context/LanguageContext";
import { newsText } from "../../../locales/news";
import "./news.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function News() {
  const { lang } = useLanguage();
  const t = newsText[lang];

  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [displayCount, setDisplayCount] = useState(3);

  // Helper: get localized category name from category list
  const getCategoryName = (catNameVi) => {
    if (!catNameVi) return t.allNews;
    const found = categories.find((c) => c.nameVi === catNameVi);
    if (!found) return catNameVi;
    return lang === "vi" ? (found.nameVi || found.nameEn) : (found.nameEn || found.nameVi);
  };

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/news-categories`);
        const data = await response.json();
        if (data.success && data.data && data.data.length > 0) {
          setCategories(data.data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  // Fetch news data
  useEffect(() => {
    const fetchNews = async () => {
      try {
        let url = `${API_URL}/api/news?limit=100`;
        if (selectedCategory) {
          url += `&category=${encodeURIComponent(selectedCategory)}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
          setNews(data.data || []);
          setDisplayCount(3);
        } else {
          setNews([]);
        }
      } catch (error) {
        console.error("Error fetching news:", error);
        setNews([]);
      } finally {
        setLoading(false);
      }
    };

    setLoading(true);
    fetchNews();
  }, [selectedCategory]);

  // Get featured news and others
  const featuredNews = news.find((item) => item.isFeatured) || news[0];
  const otherNews = news.filter((item) => item.id !== featuredNews?.id);
  const displayedNews = otherNews.slice(0, displayCount);

  // Helper: get localized field
  const getField = (item, field) => {
    if (lang === "vi") return item[`${field}Vi`] || item[`${field}En`] || "";
    return item[`${field}En`] || item[`${field}Vi`] || "";
  };

  // Group news items in chunks of 3 for alternating layout
  const newsGroups = [];
  for (let i = 0; i < displayedNews.length; i += 3) {
    newsGroups.push(displayedNews.slice(i, i + 3));
  }

  const handleLoadMore = () => {
    setDisplayCount(displayCount + 3);
  };

  return (
    <div className="news">
      {/* HERO */}
      <div className="news-hero">
        <h1>
          <span className="news-badge">{t.badge}</span>
          <span className="news-title-text">{t.title}</span>
        </h1>
      </div>

      {/* BODY */}
      <div className="news-body">
        {/* SIDEBAR */}
        <aside className="news-sidebar">
          <ul className="news-menu">
            <li
              className={selectedCategory === "" ? "active" : ""}
              onClick={() => setSelectedCategory("")}
            >
              {t.allNews}
            </li>
            {categories.map((cat) => (
              <li
                key={cat.id}
                className={selectedCategory === cat.nameVi ? "active" : ""}
                onClick={() => setSelectedCategory(cat.nameVi)}
              >
                {lang === "vi" ? (cat.nameVi || cat.nameEn) : (cat.nameEn || cat.nameVi)}
              </li>
            ))}
          </ul>
        </aside>

        {/* CONTENT */}
        <main className="news-main">
          {/* Content Header */}
          <div className="news-content-header">
            <span className="content-header-label">{t.badge}</span>
            <span className="content-header-category">
              {selectedCategory ? getCategoryName(selectedCategory) : t.allNews}
            </span>
          </div>

          {loading ? (
            <div className="loading">{t.loading}</div>
          ) : news.length === 0 ? (
            <div className="no-news">{t.noNews}</div>
          ) : (
            <>
              {/* Featured News */}
              {featuredNews && (
                <Link to={`/insights/news/${featuredNews.id}`} className="news-featured">
                  <div className="card-image">
                    <img
                      src={featuredNews.image || "https://via.placeholder.com/800x400"}
                      alt={getField(featuredNews, "title")}
                    />
                    <div className="card-meta">
                      <h2 className="card-title-overlay">{getField(featuredNews, "title")}</h2>
                      <span className="card-date-overlay">
                        {new Date(featuredNews.publishDate).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-GB")}
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* News Grid */}
              {newsGroups.map((group, groupIndex) => (
                <div
                  key={groupIndex}
                  className={`news-grid${groupIndex % 2 === 1 ? ' news-grid-reverse' : ''}`}
                >
                  {group.map((item) => (
                    <Link
                      key={item.id}
                      to={`/insights/news/${item.id}`}
                      className="news-card"
                    >
                      <div className="card-image">
                        <img
                          src={item.image || "https://via.placeholder.com/400x300"}
                          alt={getField(item, "title")}
                        />
                        <div className="card-meta">
                          <h3 className="card-title-overlay">{getField(item, "title")}</h3>
                          <span className="card-date-overlay">
                            {new Date(item.publishDate).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-GB")}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ))}
            </>
          )}

          {/* Load More Button */}
          {!loading && displayCount < otherNews.length && (
            <div className="load-more-wrapper">
              <button className="load-more-btn" onClick={handleLoadMore}>
                {t.loadMore}
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
