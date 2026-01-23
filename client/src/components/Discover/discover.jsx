import React from "react";
import "./discover.css";
import { useLanguage } from "../../context/LanguageContext";
import { discoverText } from "../../locales/discover";

const Discover = () => {
  const { lang } = useLanguage();
  const t = discoverText[lang];

  const items = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop",
      isExternal: true,
      text: t.items.item1
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop",
      isExternal: true,
      text: t.items.item2
    },
    {
      id: 3,
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop",
      isExternal: false,
      text: t.items.item3
    },
    {
      id: 4,
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop",
      isExternal: false,
      text: t.items.item4
    }
  ];

  return (
    <section className="discover-section">
      <div className="discover-container">
        
        <h2 className="discover-title">{t.title}</h2>

        <div className="discover-grid">
          {items.map((item) => (
            <div key={item.id} className="discover-card group">
              
              <div className="discover-img-wrapper">
                <img
                  src={item.image}
                  alt={item.text.title}
                  className="discover-img"
                />
              </div>

              <div className="discover-content">
                <h3 className="discover-card-title">
                  {item.text.title}
                </h3>
                <p className="discover-desc">
                  {item.text.desc}
                </p>
                
                <a href="#" className="discover-link">
                  {t.learnMore}

                  {item.isExternal ? (
                    <svg className="discover-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  ) : (
                    <svg className="discover-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </a>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Discover;
