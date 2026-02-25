import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useLanguage } from "../../../context/LanguageContext";
import "./learningCenter.css";

const API_URL = import.meta.env.VITE_API_URL;

const LearningCenterDetail = () => {
  const { id } = useParams();
  const { lang } = useLanguage();
  const [learningCenter, setLearningCenter] = useState(null);
  const [relatedLearningCenters, setRelatedLearningCenters] = useState([]);
  const [recentLearningCenters, setRecentLearningCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSidebar, setShowSidebar] = useState(false);
  const contentRef = useRef(null);

  const [comment, setComment] = useState({
    text: "",
    firstName: "",
    lastName: "",
    email: "",
    website: "",
  });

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

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await fetch(`${API_URL}/api/learning-centers?limit=4`);
        if (!res.ok) return;
        const data = await res.json();
        setRecentLearningCenters((data.data || []).filter((b) => b.id !== parseInt(id)));
      } catch (err) {
        console.error("Error fetching recent learning centers:", err);
      }
    };
    fetchRecent();
  }, [id]);

  useEffect(() => {
    const handleScroll = () => {
      if (contentRef.current) {
        const rect = contentRef.current.getBoundingClientRect();
        setShowSidebar(rect.top < 100);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCommentChange = (e) => {
    setComment({ ...comment, [e.target.name]: e.target.value });
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    alert(lang === "en" ? "Comment submitted!" : "Bình luận đã được gửi!");
    setComment({ text: "", firstName: "", lastName: "", email: "", website: "" });
  };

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

  const getTitle = (b) => (lang === "en" ? b.titleEn : b.titleVi);
  const getDescription = (b) => (lang === "en" ? b.descriptionEn : b.descriptionVi);
  const getAuthor = (b) => (lang === "en" ? b.authorEn : b.authorVi);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString(
      lang === "en" ? "en-US" : "vi-VN",
      { year: "numeric", month: "long", day: "numeric" }
    );
  };

  const t = {
    relatedArticles: lang === "en" ? "Related articles" : "Bài viết liên quan",
    aboutAuthor: lang === "en" ? "About the Author" : "Về tác giả",
    commentLabel: lang === "en" ? "Comment" : "Bình luận",
    firstName: lang === "en" ? "First Name" : "Tên",
    lastName: lang === "en" ? "Last Name" : "Họ",
    email: "Email",
    website: "Website",
    submitComment: lang === "en" ? "Submit Comment" : "Gửi bình luận",
    newsletterTitle: lang === "en"
      ? "To stay in touch and receive ebooks, resources, and product updates, subscribe to our newsletter."
      : "Để nhận ebook, tài nguyên và cập nhật sản phẩm, hãy đăng ký nhận bản tin.",
    firstNameLabel: lang === "en" ? "First name" : "Tên",
    lastNameLabel: lang === "en" ? "Last name" : "Họ",
    countryLabel: lang === "en" ? "Country/region" : "Quốc gia/khu vực",
    pleaseSelect: lang === "en" ? "Please Select" : "Vui lòng chọn",
    infoTypeTitle: lang === "en"
      ? "Which type of information would you like to receive?"
      : "Bạn muốn nhận loại thông tin nào?",
    agreeText: lang === "en"
      ? "I agree to receive other communications from DJI."
      : "Tôi đồng ý nhận các thông tin khác từ DJI.",
    privacyText: lang === "en"
      ? "You may unsubscribe at any time. For more information, please see the full"
      : "Bạn có thể hủy đăng ký bất kỳ lúc nào. Để biết thêm thông tin, vui lòng xem",
    privacyLink: lang === "en" ? "DJI privacy policy" : "chính sách bảo mật DJI",
    consentText: lang === "en"
      ? "By clicking submit below, you consent to allow DJI to store and process the personal information submitted above to provide you the content requested."
      : "Khi nhấn gửi, bạn đồng ý cho phép DJI lưu trữ và xử lý thông tin cá nhân để cung cấp nội dung bạn yêu cầu.",
    submit: lang === "en" ? "Submit" : "Gửi",
    recentPosts: lang === "en" ? "Recent Posts" : "Bài viết gần đây",
    readMore: lang === "en" ? "Read More" : "Đọc thêm",
    in: lang === "en" ? "in" : "trong",
  };

  return (
    <div className="blog-detail-page">
      {/* SUB NAV */}
      <div className="blog-sub-nav">
        <a href="/blog">Blog</a>
        <a href="/user-stores">User Stories</a>
        <a href="/learning-center" className="active">Learning Center</a>
      </div>

      {/* HERO */}
      <div
        className="blog-detail-hero full-bleed"
        style={{ backgroundImage: `url(${learningCenter.image})` }}
      >
        <div className="blog-detail-hero-overlay" />
        <div className="blog-detail-hero-content">
          <div className="blog-breadcrumb">
            <Link to="/">Home</Link> / <Link to="/learning-center">Learning Center</Link> /{" "}
            <span>{getTitle(learningCenter)}</span>
          </div>
          <h1 className="blog-detail-title">{getTitle(learningCenter)}</h1>
        </div>
      </div>

      {/* MAIN CONTENT + SIDEBAR */}
      <div className="blog-detail-layout" ref={contentRef}>
        <div className="blog-detail-main">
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

            <div
              className="blog-detail-content"
              dangerouslySetInnerHTML={{
                __html: lang === "en" ? learningCenter.contentEn : learningCenter.contentVi,
              }}
            />
          </article>

          {/* ABOUT THE AUTHOR */}
          <div className="blog-about-author">
            <div className="about-author-header">
              <div className="about-author-avatar">
                <img src={learningCenter.image} alt={getAuthor(learningCenter)} />
              </div>
              <div>
                <span className="about-author-label">{t.aboutAuthor}</span>
                <h4 className="about-author-name">{getAuthor(learningCenter)}</h4>
              </div>
            </div>
          </div>

          {/* COMMENT FORM */}
          <div className="blog-comment-section">
            <form onSubmit={handleCommentSubmit} className="blog-comment-form">
              <div className="comment-field">
                <label>{t.commentLabel}*</label>
                <textarea
                  name="text"
                  value={comment.text}
                  onChange={handleCommentChange}
                  required
                  rows={4}
                />
              </div>
              <div className="comment-row">
                <div className="comment-field">
                  <label>{t.firstName}*</label>
                  <input type="text" name="firstName" value={comment.firstName} onChange={handleCommentChange} required />
                </div>
                <div className="comment-field">
                  <label>{t.lastName}</label>
                  <input type="text" name="lastName" value={comment.lastName} onChange={handleCommentChange} />
                </div>
              </div>
              <div className="comment-row">
                <div className="comment-field">
                  <label>{t.email}*</label>
                  <input type="email" name="email" value={comment.email} onChange={handleCommentChange} required />
                </div>
                <div className="comment-field">
                  <label>{t.website}</label>
                  <input type="url" name="website" value={comment.website} onChange={handleCommentChange} />
                </div>
              </div>
              <button type="submit" className="comment-submit-btn">{t.submitComment}</button>
            </form>
          </div>
        </div>

        {/* RIGHT: Sticky Sidebar */}
        <aside className={`blog-detail-sidebar-sticky ${showSidebar ? "visible" : ""}`}>
          <div className="sidebar-inner">
            <h3 className="sidebar-title">{t.relatedArticles}</h3>
            <div className="sidebar-related-list">
              {relatedLearningCenters.map((rb) => (
                <Link key={rb.id} to={`/learning-center/${rb.id}`} className="sidebar-related-item">
                  <img src={rb.image} alt={getTitle(rb)} />
                  <div className="sidebar-related-info">
                    <h4>{getTitle(rb)}</h4>
                    <span className="sidebar-related-cat">{t.in} {rb.category}</span>
                  </div>
                </Link>
              ))}
              {relatedLearningCenters.length === 0 && (
                <p className="sidebar-no-related">
                  {lang === "en" ? "No related articles" : "Không có bài viết liên quan"}
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* NEWSLETTER */}
      <div className="blog-newsletter-section">
        <div className="blog-newsletter-inner">
          <h3 className="newsletter-heading">{t.newsletterTitle}</h3>
          <form className="newsletter-form" onSubmit={(e) => { e.preventDefault(); alert(lang === "en" ? "Thank you for subscribing!" : "Cảm ơn bạn đã đăng ký!"); }}>
            <div className="newsletter-row">
              <div className="newsletter-field">
                <label>{t.firstNameLabel}*</label>
                <input type="text" required />
              </div>
              <div className="newsletter-field">
                <label>{t.lastNameLabel}*</label>
                <input type="text" required />
              </div>
            </div>
            <div className="newsletter-row">
              <div className="newsletter-field">
                <label>{t.email}*</label>
                <input type="email" required />
              </div>
              <div className="newsletter-field">
                <label>{t.countryLabel}*</label>
                <select required>
                  <option value="">{t.pleaseSelect}</option>
                  <option value="VN">Vietnam</option>
                  <option value="US">United States</option>
                  <option value="JP">Japan</option>
                  <option value="KR">South Korea</option>
                  <option value="SG">Singapore</option>
                  <option value="TH">Thailand</option>
                  <option value="AU">Australia</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>
            <div className="newsletter-checkboxes">
              <p className="newsletter-info-type">{t.infoTypeTitle}</p>
              <label className="newsletter-checkbox"><input type="checkbox" /> Public Safety</label>
              <label className="newsletter-checkbox"><input type="checkbox" /> AEC & Surveying (Architecture, Engineering, and Construction)</label>
              <label className="newsletter-checkbox"><input type="checkbox" /> Energy & Inspection</label>
              <label className="newsletter-checkbox"><input type="checkbox" /> General</label>
            </div>
            <p className="newsletter-disclaimer">
              DJI will only use your personal information to administer your account and to provide the products and services you requested. From time to time, we would like to contact you about our products and services, as well as other content that may be of interest to you.
            </p>
            <label className="newsletter-checkbox"><input type="checkbox" /> {t.agreeText}*</label>
            <p className="newsletter-disclaimer">{t.privacyText} <a href="/privacy" className="newsletter-privacy-link">{t.privacyLink}</a>.</p>
            <p className="newsletter-disclaimer">{t.consentText}</p>
            <div className="newsletter-submit-row">
              <button type="submit" className="newsletter-submit-btn">{t.submit}</button>
            </div>
          </form>
        </div>
      </div>

      {/* RECENT POSTS */}
      <div className="blog-recent-section">
        <h2 className="recent-section-title">{t.recentPosts}</h2>
        <div className="recent-posts-grid">
          {recentLearningCenters.slice(0, 4).map((rb) => (
            <div key={rb.id} className="recent-post-card">
              <Link to={`/learning-center/${rb.id}`}>
                <img src={rb.image} alt={getTitle(rb)} className="recent-post-img" />
              </Link>
              <span className="recent-post-cat">{rb.category}</span>
              <h3 className="recent-post-title">
                <Link to={`/learning-center/${rb.id}`}>{getTitle(rb)}</Link>
              </h3>
              <p className="recent-post-desc">
                {getDescription(rb)?.substring(0, 150)}
                {getDescription(rb)?.length > 150 ? "..." : ""}
              </p>
              <Link to={`/learning-center/${rb.id}`} className="recent-post-btn">{t.readMore}</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LearningCenterDetail;
