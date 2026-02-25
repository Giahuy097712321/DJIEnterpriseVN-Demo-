import React, { useState, useEffect } from "react";
import { FaSearch } from 'react-icons/fa';
import { useLanguage } from "../../../context/LanguageContext";
import "./learningCenter.css";

const API_URL = import.meta.env.VITE_API_URL;

const LearningCenter = () => {
  const { lang } = useLanguage();
  const [learningCenters, setLearningCenters] = useState([]);
  const [filteredLearningCenters, setFilteredLearningCenters] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const pageSizeTotal = 9;

  // Fetch learningCenters from API
  useEffect(() => {
    const fetchLearningCenters = async () => {
      try {
        const params = new URLSearchParams({ limit: '100' });
        if (selectedCategory !== 'all') params.append('category', selectedCategory);
        if (searchTerm.trim()) params.append('search', searchTerm.trim());

        const res = await fetch(`${API_URL}/api/learning-centers?${params}`);
        const data = await res.json();
        if (data.success) {
          setLearningCenters(data.data || []);
          setFilteredLearningCenters(data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch learningCenters:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLearningCenters();
    setCurrentPage(1);
  }, [selectedCategory, searchTerm]);

  // Fetch categories once (bilingual list)
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/learning-center-categories`);
        const data = await res.json();
        if (data.success) {
          setCategories(data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch learningCenters categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const getTitle = (learningCenter) => (lang === "en" ? learningCenter.titleEn : learningCenter.titleVi);
  const getDescription = (learningCenter) =>
    lang === "en" ? learningCenter.descriptionEn : learningCenter.descriptionVi;

  const getCategoryName = (catNameVi) => {
    if (!catNameVi) return lang === "en" ? "All Topics" : "Tất cả";
    const found = categories.find((c) => c.nameVi === catNameVi);
    if (!found) return catNameVi;
    return lang === "vi" ? (found.nameVi || found.nameEn) : (found.nameEn || found.nameVi);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString(lang === "en" ? "en-US" : "vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Compute pagination details
  const featuredCount = filteredLearningCenters.length > 0 ? 1 : 0;
  const nonFeatured = filteredLearningCenters.slice(featuredCount);
  let totalPages = 1;
  if (featuredCount) {
    const firstPageCount = pageSizeTotal - 1;
    if (nonFeatured.length <= firstPageCount) {
      totalPages = 1;
    } else {
      const remaining = nonFeatured.length - firstPageCount;
      totalPages = 1 + Math.ceil(remaining / pageSizeTotal);
    }
  } else {
    totalPages = Math.max(1, Math.ceil(nonFeatured.length / pageSizeTotal));
  }

  let paginated = [];
  if (featuredCount) {
    const firstPageCount = pageSizeTotal - 1;
    if (currentPage === 1) {
      paginated = nonFeatured.slice(0, firstPageCount);
    } else {
      const offset = firstPageCount + (currentPage - 2) * pageSizeTotal;
      paginated = nonFeatured.slice(offset, offset + pageSizeTotal);
    }
  } else {
    const offset = (currentPage - 1) * pageSizeTotal;
    paginated = nonFeatured.slice(offset, offset + pageSizeTotal);
  }

  return (
    <div className="blog-page">
      {/* SUB NAV */}
      <div className="blog-sub-nav">
        <a href="/blog">Blog</a>
        <a href="/user-stories">User Stories</a>
        <a href="/learning-center" className="active">Learning Center</a>
      </div>

      {/* MAIN CONTENT */}
      <div className="blog-container">
        {/* FILTERS + SEARCH */}
        <div className="blog-filters">
          <div className="blog-category-filter">
            <select
              className="category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">
                {lang === "en" ? "-- All Topics --" : "-- Tất cả --"}
              </option>
              {categories.map((cat) => {
                const label = lang === "vi" ? cat.nameVi || cat.nameEn : cat.nameEn || cat.nameVi;
                return (
                  <option key={cat.id} value={cat.nameVi}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="blog-search">
            <input
              className="search-input"
              type="text"
              placeholder={lang === "en" ? "Search" : "Tìm kiếm"}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              className="search-btn"
              aria-label="Search"
              onClick={(e) => e.preventDefault()}
            >
              <FaSearch />
            </button>
          </div>
        </div>
        {/* LEARNING CENTERS GRID - ASYMMETRIC LAYOUT (GRID) */}
        <div className="blogs-grid-wrapper">
          {filteredLearningCenters.length > 0 ? (
            <>
              {/* FEATURED CARD - placed first so grid auto-placement works */}
              {filteredLearningCenters[0] && (
                <div
                  className="blog-listing-cta-container featured"
                  style={{ backgroundImage: `url(${filteredLearningCenters[0].image})` }}
                >
                  <a href={`/learning-center/${filteredLearningCenters[0].id}`} className="featured-link">
                    <h3 className="featured-title">{getTitle(filteredLearningCenters[0])}</h3>
                    <p className="featured-desc">
                      {getDescription(filteredLearningCenters[0])?.substring(0, 120)}
                    </p>
                    <div className="blog-listing-cta-container-cta">
                      <button className="featured-btn">Learn More</button>
                    </div>
                  </a>
                </div>
              )}

              {/* OTHER POSTS */}
              {paginated.map((learningCenter) => (
                <a key={learningCenter.id} href={`/learning-center/${learningCenter.id}`} className="post-item block-link">
                  <div className="post-listing-block-container">
                    <div className="post-listing-block-image">
                      <img src={learningCenter.image} alt={getTitle(learningCenter)} />
                    </div>
                    <div className="post-listing-block-content-container-wrapper">
                      <div className="post-listing-block-content-container">
                        <p className="post-listing-block-topic-container">
                          <span>{getCategoryName(learningCenter.category)}</span>
                        </p>
                        <h2 className="blog-card-title">{getTitle(learningCenter)}</h2>
                        <div className="post-listing-block-content">
                          {getDescription(learningCenter)?.substring(0, 80)}...
                        </div>
                        <div className="about-author">
                          <span className="about-author-avatar">
                            <img src={learningCenter.image} alt="" />
                          </span>
                          <span className="about-author-content">
                            by {lang === "en" ? (learningCenter.authorEn || "DJI Enterprise") : (learningCenter.authorVi || "DJI Enterprise")}
                            <br />
                            {formatDate(learningCenter.publishDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </>
          ) : (
            <div className="no-blogs">
              <p>
                {lang === "en"
                  ? "No learning centers found matching your criteria"
                  : "Không tìm thấy bài viết nào phù hợp"}
              </p>
            </div>
          )}
        </div>

        {/* PAGINATION CONTROLS */}
        {totalPages > 1 && (
          <div className="pagination-wrapper">
            <ul className="pagination">
              <li>
                <button
                  className="page-btn"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous"
                >
                  «
                </button>
              </li>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <li key={idx}>
                  <button
                    className={`page-num ${currentPage === idx + 1 ? 'active' : ''}`}
                    onClick={() => setCurrentPage(idx + 1)}
                  >
                    {idx + 1}
                  </button>
                </li>
              ))}
              <li>
                <button
                  className="page-btn"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  aria-label="Next"
                >
                  »
                </button>
              </li>
            </ul>
          </div>
        )}

        {/* NEWSLETTER SUBSCRIPTION - footer block */}
        <div className="newsletter-section">
          <div className="newsletter-inner">
            <h3 className="newsletter-title">To stay in touch and receive ebooks, resources, and product updates, subscribe to our newsletter.</h3>

            <form
              className="newsletter-form"
              onSubmit={(e) => {
                e.preventDefault();
                // Simple client-side demo: collect values and log
                const form = new FormData(e.target);
                const payload = Object.fromEntries(form.entries());
                const interests = [];
                if (form.get('i_public')) interests.push('Public Safety');
                if (form.get('i_aec')) interests.push('AEC & Surveying');
                if (form.get('i_energy')) interests.push('Energy & Inspection');
                if (form.get('i_general')) interests.push('General');
                payload.interests = interests;
                console.log('newsletter signup', payload);
                alert('Thank you — subscription simulated (check console).');
                e.target.reset();
              }}
            >
              <div className="newsletter-grid">
                <div className="field-row">
                  <label>First name*</label>
                  <input name="firstName" type="text" required />
                </div>
                <div className="field-row">
                  <label>Last name*</label>
                  <input name="lastName" type="text" required />
                </div>

                <div className="field-row">
                  <label>Email*</label>
                  <input name="email" type="email" required />
                </div>
                <div className="field-row">
                  <label>Country/region*</label>
                  <select name="country" defaultValue="" required>
                    <option value="">Please Select</option>
                    <option>United States</option>
                    <option>United Kingdom</option>
                    <option>Vietnam</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div className="newsletter-interests">
                <p>Which type of information would you like to receive?</p>
                <label><input name="i_public" type="checkbox" /> Public Safety</label>
                <label><input name="i_aec" type="checkbox" /> AEC & Surveying (Architecture, Engineering, and Construction)</label>
                <label><input name="i_energy" type="checkbox" /> Energy & Inspection</label>
                <label><input name="i_general" type="checkbox" /> General</label>
              </div>

              <div className="newsletter-foot">
                <div className="newsletter-left">
                  <p className="newsletter-note">DJI will only use your personal information to administer your account and to provide the products and services you requested from us. From time to time, we would like to contact you about our products and services, as well as other content that may be of interest to you.</p>
                  <label className="consent"><input name="consent" type="checkbox" required /> I agree to receive other communications from DJI.*</label>
                </div>
                <div className="newsletter-right">
                  <div className="newsletter-submit-wrap">
                    <button type="submit" className="newsletter-submit">Submit</button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningCenter;
