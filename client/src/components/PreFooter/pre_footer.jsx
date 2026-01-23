import React from "react";
import "./pre_footer.css";
import { useLanguage } from "../../context/LanguageContext";
import { preFooterText } from "../../locales/pre_footer";

const PreFooter = () => {
  const { lang } = useLanguage();
  const t = preFooterText[lang];

  return (
    <section className="prefooter-section">
      <div className="prefooter-container">
        
        {/* --- KHU VỰC LIÊN KẾT (BÊN TRÁI) --- */}
        <div className="prefooter-links-area">
          
          <div className="pf-item">
            <h3>{t.links.contact}</h3>
            <a href="#" className="pf-link">
              {t.links.learnMore}
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          <div className="pf-item">
            <h3>{t.links.store}</h3>
            <a href="#" className="pf-link">
              {t.links.learnMore}
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          <div className="pf-item">
            <h3>{t.links.findDealer}</h3>
            <a href="#" className="pf-link">
              {t.links.learnMore}
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          <div className="pf-item">
            <h3>{t.links.becomeDealer}</h3>
            <a href="#" className="pf-link">
              {t.links.learnMore}
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          <div className="pf-item">
            <h3>{t.links.support}</h3>
            <a href="#" className="pf-link">
              {t.links.learnMore}
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

        </div>

        {/* --- KHU VỰC NEWSLETTER (BÊN PHẢI) --- */}
        <div className="prefooter-newsletter">
          <h3>{t.newsletter.title}</h3>
          <p className="pf-desc">{t.newsletter.desc}</p>
          
          <form className="pf-form" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder={t.newsletter.placeholder}
              className="pf-input"
              required
            />
            <button type="submit" className="pf-btn">
              {t.newsletter.button}
            </button>
          </form>
        </div>

      </div>
    </section>
  );
};

export default PreFooter;
