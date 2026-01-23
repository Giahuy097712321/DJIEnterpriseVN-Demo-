import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import "./applicationDetail.css";
import { applicationDetailText } from "../../locales/applicationDetail";
import { useLanguage } from "../../context/LanguageContext";

const ApplicationDetail = () => {
  const { lang } = useLanguage();
  const t = applicationDetailText[lang];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // --- DỮ LIỆU TĨNH ---
  const data = {
    title: "Mission Situational Awareness",
    subtitle:
      "Provide command centers and ground teams with real-time aerial intelligence to make informed decisions in critical situations.",
    heroImage:
      "https://images.unsplash.com/photo-1596564634358-1f55375778b4?q=80&w=2070&auto=format&fit=crop",

    challenges: [
      {
        title: "Limited Visibility",
        desc: "Ground teams often lack a comprehensive view of the incident scene, making it difficult to assess risks and deploy resources effectively.",
      },
      {
        title: "Slow Information Flow",
        desc: "Traditional communication methods can delay the relay of critical updates, putting personnel and civilians at risk.",
      },
      {
        title: "Safety Risks",
        desc: "Sending personnel into unknown environments without prior reconnaissance increases the danger of injury.",
      },
    ],

    solution: {
      title: "The Aerial Advantage",
      desc: "Deploying drones provides an immediate overhead view, streaming live video to command centers. This allows for rapid assessment, tracking of moving targets, and safer coordination of ground units.",
      image:
        "https://images.unsplash.com/photo-1473968512647-3e447244af8f?q=80&w=2070&auto=format&fit=crop",
    },

    products: [
      {
        name: "Matrice 30 Series",
        desc: "Compact, foldable, and ready to deploy in minutes. Features thermal and zoom cameras.",
        image:
          "https://images.unsplash.com/photo-1579829366248-204fe8413f31?q=80&w=2070&auto=format&fit=crop",
      },
      {
        name: "DJI FlightHub 2",
        desc: "Cloud-based operations management software for live streaming and mapping.",
        image:
          "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
      },
      {
        name: "Mavic 3 Enterprise",
        desc: "Portable and efficient with a mechanical shutter for high-precision mapping.",
        image:
          "https://images.unsplash.com/photo-1506947411487-a56738267384?q=80&w=2070&auto=format&fit=crop",
      },
    ],
  };

  return (
    <div className="app-detail-container">
      {/* 1. HERO SECTION */}
      <div className="app-hero">
        <div className="hero-bg-wrapper">
          <img src={data.heroImage} alt={data.title} className="hero-img" />
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <h1 className="hero-title">{t.hero.title}</h1>
          <p className="hero-subtitle">{t.hero.subtitle}</p>
        </div>
      </div>

      {/* 2. CHALLENGES SECTION */}
      <div className="challenges-section">
        <div className="section-container">
          <h2 className="section-title">{t.challenges.title}</h2>
          <div className="challenges-grid">
            {t.challenges.items.map((item, idx) => (
              <div key={idx} className="challenge-card">
                <div className="challenge-number">{idx + 1}</div>
                <h3 className="challenge-title">{item.title}</h3>
                <p className="challenge-desc">{item.desc}</p>
              </div>
            ))}

          </div>
        </div>
      </div>

      {/* 3. SOLUTION SECTION */}
      <div className="solution-section">
        <div className="section-container">
          <div className="solution-wrapper">
            <div className="solution-text">
              <h2 className="solution-title">{t.solution.title}</h2>
              <p className="solution-desc">{t.solution.desc}</p>
              <button className="solution-btn">{t.solution.cta}</button>
            </div>
            <div className="solution-img-wrapper">
              <img
                src={data.solution.image}
                alt="Solution"
                className="solution-img"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. RECOMMENDED PRODUCTS */}
      <div className="products-section">
        <div className="section-container">
          <h2 className="section-title">{t.products.title}</h2>
          <div className="products-grid">
            {data.products.map((product, idx) => (
              <div key={idx} className="product-card group">
                <div className="product-img-box">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="product-img"
                  />
                </div>
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-desc">{product.desc}</p>
                  <span className="product-link">
                    {t.products.learnMore}
                    <svg
                      className="arrow-icon"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. CONTACT US SECTION */}
      <div className="contact-section">
        <div className="contact-container-compact">
          <h2 className="section-title-contact">
            {t.contact?.title}
          </h2>

          <p className="contact-desc">
            {t.contact?.desc}
          </p>

          <form className="contact-form-grid">
            {/* Row 1 */}
            <div className="form-group">
              <label className="form-label">
                {t.contact.form.name} *
              </label>
              <input type="text" className="form-input-light" />
            </div>

            <div className="form-group">
              <label className="form-label">
                {t.contact.form.phone} *
              </label>
              <input type="text" className="form-input-light" />
            </div>

            {/* Row 2 */}
            <div className="form-group">
              <label className="form-label">
                {t.contact.form.email} *
              </label>
              <input type="email" className="form-input-light" />
            </div>

            <div className="form-group">
              <label className="form-label">
                {t.contact.form.company} *
              </label>
              <input type="text" className="form-input-light" />
            </div>

            {/* Row 3 */}
            <div className="form-group">
              <label className="form-label">
                {t.contact.form.industry} *
              </label>
              <select className="form-select-light">
                <option value="">{t.contact.form.industry}</option>
                <option>Public Safety</option>
                <option>Energy</option>
                <option>Agriculture</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                {t.contact.form.region} *
              </label>
              <select className="form-select-light">
                <option value="">{t.contact.form.region}</option>
                <option>North America</option>
                <option>Europe</option>
                <option>Asia</option>
              </select>
            </div>

            {/* Row 4 */}
            <div className="form-group">
              <label className="form-label">
                {t.contact.form.country} *
              </label>
              <select className="form-select-light">
                <option value="">{t.contact.form.country}</option>
                <option>Vietnam</option>
                <option>United States</option>
                <option>Canada</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                {t.contact.form.state} *
              </label>
              <select className="form-select-light">
                <option value="">{t.contact.form.state}</option>
                <option>Hà Nội</option>
                <option>TP. Hồ Chí Minh</option>
              </select>
            </div>

            {/* Remark */}
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">
                {t.contact.form.remark}
              </label>
              <textarea
                rows="4"
                className="form-input-light"
                placeholder={t.contact.form.remark}
              />
            </div>

            {/* Checkbox */}
            <div className="checkbox-group" style={{ gridColumn: "1 / -1" }}>
              <label className="checkbox-label">
                <input type="checkbox" />
                <span>{t.contact.newsletter}</span>
              </label>

              <label className="checkbox-label">
                <input type="checkbox" />
                <span>{t.contact.agreement}</span>
              </label>
            </div>

            {/* Submit */}
            <div className="submit-btn-wrapper" style={{ gridColumn: "1 / -1" }}>
              <button type="button" className="submit-btn-blue">
                {t.contact.form.submit}
              </button>
            </div>
          </form>
        </div>
      </div>


      {/* BACK NAVIGATION */}
      <div className="back-nav">
        <Link to="/industries/public-safety" className="back-link">
          &larr; Back to Public Safety
        </Link>
      </div>
    </div>
  );
};

export default ApplicationDetail;
