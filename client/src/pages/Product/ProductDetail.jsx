import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./ProductDetail.css"; // Đã sửa tên file CSS cho đúng

const ProductDetail = () => {
  const { id } = useParams();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:5000/api/product-manager/layout/${id}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) setSections(result.data || []);
        setLoading(false);
      });
  }, [id]);

  if (loading)
    return (
      <div style={{ padding: "100px", textAlign: "center" }}>Đang tải...</div>
    );

  return (
    <main className="mining-page">
      <div className="container">
        <div className="services-container">
          {sections.map((section, index) => {
            // Tự động đảo chiều (Zigzag) dựa trên vị trí index
            const isReverse = index % 2 !== 0;
            const listItems = section.description
              ? section.description.split("\n")
              : [];

            return (
              <div
                key={index}
                className={`service-block ${isReverse ? "service-block-reverse" : ""}`}
              >
                {/* Hình ảnh */}
                <div className="service-single-image">
                  <img
                    src={section.image || "https://via.placeholder.com/600x400"}
                    alt={section.title}
                  />
                </div>

                {/* Nội dung chữ */}
                <div className="service-content">
                  <h3 className="service-title">{section.title}</h3>
                  <ul className="service-list">
                    {listItems.map(
                      (text, i) => text.trim() && <li key={i}>{text}</li>,
                    )}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
};

export default ProductDetail;
