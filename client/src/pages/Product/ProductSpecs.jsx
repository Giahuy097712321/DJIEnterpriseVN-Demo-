import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './ProductSpecs.css';
import ProductHeader from './ProductHeader';

const ProductSpecs = () => {
  const { productId } = useParams();
  const [specGroups, setSpecGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API base URL
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // Fetch specs từ API
  useEffect(() => {
    const fetchSpecs = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${API_BASE_URL}/api/specs/products/${productId}`
        );
        
        if (!response.ok) {
          throw new Error('Không thể lấy dữ liệu specs');
        }

        const data = await response.json();
        setSpecGroups(data);
        setError(null);
      } catch (err) {
        console.error('Lỗi fetch specs:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchSpecs();
    }
  }, [productId, API_BASE_URL]);
  const SpecItem = ({ spec }) => (
    <div className="spec-item">
      <dt className="spec-title">{spec.spec_title}</dt>
      <dd className="spec-value">
        {spec.spec_value && <span className="main-value">{spec.spec_value}</span>}
        {spec.details && (
          <ul className="spec-details">
            {spec.details.map((detail, idx) => (
              <li key={idx}>{detail}</li>
            ))}
          </ul>
        )}
        {spec.note && <p className="spec-note">{spec.note}</p>}
      </dd>
    </div>
  );

  // Render loading state
  if (loading) {
    return (
      <div className="matrice-specs">
        <ProductHeader />
        <div className="specs-container">
          <h2 className="specs-main-title">Specs</h2>
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <p>Đang tải dữ liệu...</p>
          </div>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="matrice-specs">
        <ProductHeader />
        <div className="specs-container">
          <h2 className="specs-main-title">Specs</h2>
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#d32f2f' }}>
            <p>Lỗi: {error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Render specs từ API
  return (
    <div className="matrice-specs">
      {/* Header Section (extracted to component) */}
      <ProductHeader />

      {/* Main Content */}
      <div className="specs-container">
        <h2 className="specs-main-title">Specs</h2>

        {/* Render từng spec group */}
        {specGroups && specGroups.length > 0 ? (
          specGroups.map((group) => (
            <section key={group.group_id} className="specs-section">
              <h3 className="section-title">{group.group_title}</h3>
              <dl className="specs-list">
                {group.items && group.items.map((item) => (
                  <SpecItem 
                    key={item.spec_id} 
                    spec={item} 
                  />
                ))}
              </dl>
            </section>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <p>Không có dữ liệu specs</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductSpecs;
