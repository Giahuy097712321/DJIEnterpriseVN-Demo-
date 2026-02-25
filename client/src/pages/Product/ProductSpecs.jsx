import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ProductSpecs.css';
import ProductHeader from './ProductHeader';
import { useLanguage } from '../../context/LanguageContext';

const ProductSpecs = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const [specGroups, setSpecGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API base URL
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // Kiểm tra sản phẩm chỉ dùng để so sánh
  useEffect(() => {
    const checkProduct = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products/items/${productId}`);
        if (res.status === 403) {
          navigate('/product', { replace: true });
        }
      } catch (e) { /* ignore */ }
    };
    if (productId) checkProduct();
  }, [productId, API_BASE_URL, navigate]);

  // Helper: lấy giá trị theo ngôn ngữ, fallback sang ngôn ngữ còn lại
  const t = (vi, en) => {
    if (lang === 'en') return en || vi || '';
    return vi || en || '';
  };

  // Fetch specs từ API
  useEffect(() => {
    const fetchSpecs = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${API_BASE_URL}/api/specs/products/${productId}?view=specs`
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

  const SpecItem = ({ spec }) => {
    const title = t(spec.item_type?.spec_title_vi, spec.item_type?.spec_title_en);
    const value = t(spec.spec_value_vi, spec.spec_value_en);
    
    return (
      <div className="spec-item">
        <dt className="spec-title">{title}</dt>
        <dd className="spec-value">
          {value ? (
            <span className="main-value" style={{ whiteSpace: 'pre-wrap' }}>
              {value}
            </span>
          ) : (
            <span className="main-value na">N/A</span>
          )}
        </dd>
      </div>
    );
  };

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
        <h2 className="specs-main-title">{lang === 'vi' ? 'Thông số kỹ thuật' : 'Specs'}</h2>

        {/* Render từng spec group */}
        {specGroups && specGroups.length > 0 ? (
          specGroups.map((group) => (
            <section key={group.group_id} className="specs-section">
              <h3 className="section-title">{t(group.group_type?.group_title_vi, group.group_type?.group_title_en)}</h3>
              <dl className="specs-list">
                {group.items && 
                  group.items
                    .sort((a, b) => {
                      // Sắp xếp theo sort_order, nếu equal thì theo spec_id (nhập trước thì có ID nhỏ hơn)
                      if (a.sort_order !== b.sort_order) {
                        return (a.sort_order || 0) - (b.sort_order || 0);
                      }
                      return a.spec_id - b.spec_id;
                    })
                    .map((item) => (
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
