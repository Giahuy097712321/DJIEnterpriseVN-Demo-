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

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/news-categories`);
        const data = await response.json();
        if (data.success && data.data && data.data.length > 0) {
          setCategories(data.data);
          setSelectedCategory(""); // Show all by default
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
          url += `&category=${selectedCategory}`;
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
          <span className="news-badge">{t.badge || "TIN TỨC"}</span>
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
              TẤT CẢ TIN TỨC
            </li>
            {categories.map((cat) => (
              <li
                key={cat.id}
                className={selectedCategory === cat.name ? "active" : ""}
                onClick={() => setSelectedCategory(cat.name)}
              >
                {cat.name}
              </li>
            ))}
          </ul>
        </aside>

        {/* CONTENT */}
        <main className="news-main">
          {/* Content Header */}
          <div className="news-content-header">
            <span className="content-header-label">TIN TỨC</span>
            <span className="content-header-category">
              {selectedCategory || "TẤT CẢ TIN TỨC"}
            </span>
          </div>

          {loading ? (
            <div className="loading">Đang tải tin tức...</div>
          ) : news.length === 0 ? (
            <div className="no-news">Không có tin tức</div>
          ) : (
            <>
              {/* Featured News */}
              {featuredNews && (
                <Link to={`/insights/news/${featuredNews.id}`} className="news-featured">
                  <div className="card-image">
                    <img
                      src={featuredNews.image || "https://via.placeholder.com/800x400"}
                      alt={featuredNews.title}
                    />
                    <div className="card-meta">
                      <h2 className="card-title-overlay">{featuredNews.title}</h2>
                      <span className="card-date-overlay">
                        {new Date(featuredNews.publishDate).toLocaleDateString("en-GB")}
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
                          alt={item.title}
                        />
                        <div className="card-meta">
                          <h3 className="card-title-overlay">{item.title}</h3>
                          <span className="card-date-overlay">
                            {new Date(item.publishDate).toLocaleDateString("en-GB")}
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
                {t.loadMore || "Load more"}
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
