import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import "./newsDetail.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function NewsDetail() {
  const { id } = useParams();
  const [news, setNews] = useState(null);
  const [otherNews, setOtherNews] = useState([]);
  const [loading, setLoading] = useState(true);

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
    return <div className="news-detail-loading">Đang tải...</div>;
  }

  if (!news) {
    return (
      <div className="news-detail-not-found">
        <h2>Tin tức không tìm thấy</h2>
        <Link to="/insights/news">← Quay lại danh sách tin tức</Link>
      </div>
    );
  }

  return (
    <div className="news-detail">
      {/* BANNER */}
      <div className="news-detail-banner">
        <h1>
          <span className="banner-badge">TIN TỨC</span>
          <span className="banner-title">Thông Tin Cập Nhật Mới Nhất</span>
        </h1>
      </div>

      {/* MAIN CONTENT */}
      <div className="news-detail-container">
        <Link to="/insights/news" className="back-link">
          ← Quay lại danh sách tin tức
        </Link>

        <article className="news-article">
          <header className="news-header">
            <h1>{news.title}</h1>
            {news.description && <p className="news-subtitle">{news.description}</p>}
            <div className="news-meta">
              <span className="publish-date">
                {new Date(news.publishDate).toLocaleDateString("vi-VN")}
              </span>
              <span className="category">{news.category}</span>
            </div>
          </header>

          {news.image && (
            <figure className="news-featured-image">
              <img src={news.image} alt={news.title} />
            </figure>
          )}

          <div className="news-content">
            {news.content ? (
              <div
                className="content-body"
                dangerouslySetInnerHTML={{ __html: news.content }}
              />
            ) : (
              <p>Nội dung sẽ được cập nhật sớm.</p>
            )}
          </div>

          {/* OTHER NEWS */}
          {otherNews.length > 0 && (
            <div className="other-news-section">
              <h2>OTHER NEWS</h2>
              <div className="other-news-list">
                {otherNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/insights/news/${item.id}`}
                    className="other-news-item"
                  >
                    <img
                      src={item.image || "https://via.placeholder.com/400x200"}
                      alt={item.title}
                    />
                    <h3>{item.title}</h3>
                    <span className="other-news-date">
                      {new Date(item.publishDate).toLocaleDateString("en-CA")}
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
