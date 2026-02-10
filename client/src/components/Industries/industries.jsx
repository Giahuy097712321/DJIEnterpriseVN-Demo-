import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MdArrowForwardIos } from "react-icons/md";
import "./industries.css";
import { useLanguage } from "../../context/LanguageContext";
import { industriesText } from "../../locales/industries";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const Industries = () => {
  const { lang } = useLanguage();
  const t =
    industriesText[lang] || {
      title: "Industries",
      items: {},
      learnMore: "Learn More",
    };

  const [industries, setIndustries] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const res = await fetch(`${API_URL}/api/industries`, {
          signal: controller.signal,
        });

        const result = await res.json();

        // 
        if (isMounted) {
          setIndustries(result.data || []);
        }
      } catch (error) {
        if (isMounted && error.name !== 'AbortError') {
          console.error("Lỗi tải dữ liệu industries:", error);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  return (
    <section className="industries-section">
      <div className="industries-container">
        <h2 className="industries-title">{t.title}</h2>

        <div className="industries-grid">
          {industries.map((item) => {
            const localizedItem =
              t.items?.[item.name] || {
                title: item.name,
                description: item.description || "",
              };

            const linkPath = item.slug
              ? `/industries/${item.slug.replace(/^\//, "")}`
              : typeof item.footerLink === "string"
              ? item.footerLink
              : item.footerLink?.path || "#";

            return (
              <Link key={item.id} to={linkPath} className="industry-card">
                <img
                  src={item.image || "https://placehold.co/600x400?text=No+Image"}
                  alt={localizedItem.title}
                  className="industry-img"
                />

                {/* overlay */}
                <div className="industry-overlay" />

                {/* text trên ảnh */}
                <div className="industry-content">
                  <h3>{localizedItem.title}</h3>
                  <p>{localizedItem.description}</p>

                  <span className="industry-link">
                    {t.learnMore}  <MdArrowForwardIos />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Industries;
