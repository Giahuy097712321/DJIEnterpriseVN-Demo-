import React from 'react';
import './updates.css';
import { useLanguage } from "../../context/LanguageContext";
import { updatesText } from "../../locales/update";

const Updates = () => {
  const { lang } = useLanguage();
  const t = updatesText[lang];
  const updatesData = [
    {
      id: 1,
      key: "update1",
      image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop",
    },
    {
      id: 2,
      key: "update2",
      image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1980&auto=format&fit=crop",
    },
    {
      id: 3,
      key: "update3",
      image: "https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?q=80&w=2069&auto=format&fit=crop",
    },
    {
      id: 4,
      key: "update4",
      image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=2070&auto=format&fit=crop",
    }
  ];


  return (
    <section className="updates-section">
      <div className="updates-container">

        <h2 className="updates-title">{t.title}</h2>

        <div className="updates-grid">
          {updatesData.map((item) => (
            <div key={item.id} className="update-card group">

              <div className="update-img-wrapper">
                <img
                  src={item.image}
                  alt={t.updates[item.key].title}
                  className="update-img"
                />
              </div>

              <div className="update-content">
                <span className="update-category">
                  {t.updates[item.key].category}
                </span>

                <h3 className="update-card-title">
                  {t.updates[item.key].title}
                </h3>

                <a href="#" className="update-link">
                  {t.learnMore}
                  <svg className="update-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Updates;