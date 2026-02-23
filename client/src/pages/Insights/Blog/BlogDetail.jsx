import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useLanguage } from "../../../context/LanguageContext";
import "./blog.css";

const API_URL = import.meta.env.VITE_API_URL;

const BlogDetail = () => {
  const { id } = useParams();
  const { lang } = useLanguage();
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [language, setLanguage] = useState("en");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/api/blogs/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setBlog(data.data);
        setRelatedBlogs(data.related || []);
      } catch (err) {
        console.error("Error fetching blog:", err);
        setBlog(null);
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id]);

  if (loading) {
    return <div className="blog-loading">Loading...</div>;
  }

  if (!blog) {
    return (
      <div className="blog-not-found">
        <h2>Blog post not found</h2>
        <Link to="/blog">← Back to Blog</Link>
      </div>
    );
  }

  const getTitle = (blog) => (lang === "en" ? blog.titleEn : blog.titleVi);
  const getDescription = (blog) =>
    lang === "en" ? blog.descriptionEn : blog.descriptionVi;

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
        style={{ backgroundImage: `url(${blog.image})` }}
      >
        <div className="blog-detail-hero-overlay" />
        <div className="blog-detail-hero-content">
          <div className="blog-breadcrumb">
            <Link to="/">Home</Link> / <Link to="/blog">Blog</Link> / <span>{getTitle(blog)}</span>
          </div>
          <h1 className="blog-detail-title">{getTitle(blog)}</h1>
        </div>
      </div>

      {/* MAIN CONTENT - single column */}
      <div className="blog-detail-container single-col">
        <article className="blog-detail-article">
          <div className="blog-detail-article-header">
            <p className="lead">{getDescription(blog)}</p>
            <div className="author-row">
              <span className="author-by">By</span>
              <div className="author-avatar">
                <img src={blog.image} alt={getAuthor(blog)} />
              </div>
              <div className="author-meta">
                <div className="author-name">{getAuthor(blog)}</div>
                <div className="author-date">{formatDate(blog.publishDate)}</div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div
            className="blog-detail-content"
            dangerouslySetInnerHTML={{
              __html: lang === "en" ? blog.contentEn : blog.contentVi,
            }}
          />
        </article>
      </div>
    </div>
  );
};

export default BlogDetail;
