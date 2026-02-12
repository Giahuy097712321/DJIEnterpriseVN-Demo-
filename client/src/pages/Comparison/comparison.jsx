import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useComparison } from '../../context/ComparisonContext';
import './comparison.css';

const Comparison = () => {
  const { selectedProducts, removeFromComparison, clearComparison } = useComparison();
  const [hideDuplicates, setHideDuplicates] = useState(false);

  if (selectedProducts.length === 0) {
    return (
      <div className="comparison-page">
        <div className="comparison-empty">
          <h1>So sánh sản phẩm</h1>
          <p>Chưa có sản phẩm nào được chọn để so sánh.</p>
          <Link to="/product" className="btn btn-primary">Chọn sản phẩm</Link>
        </div>
      </div>
    );
  }

  const featureCategories = [
    {
      category: 'Thông tin cơ bản',
      features: [
        { key: 'name', label: 'Tên sản phẩm' },
        { key: 'series', label: 'Series' },
      ]
    },
    {
      category: 'Chi tiết',
      features: [
        { key: 'description', label: 'Mô tả' },
      ]
    }
  ];

  return (
    <div className="comparison-page">
      <div className="comparison-header">
        <div className="header-top">
          <h1>So sánh sản phẩm</h1>
          <div className="header-actions">
            <label className="hide-duplicates">
              <input 
                type="checkbox" 
                checked={hideDuplicates}
                onChange={(e) => setHideDuplicates(e.target.checked)}
              />
              Ẩn thông tin trùng lặp
            </label>
            <Link to="/product" className="btn btn-outline-small">+ Thêm sản phẩm</Link>
            <button className="btn btn-danger-small" onClick={clearComparison}>Xóa tất cả</button>
          </div>
        </div>
      </div>

      <div className="comparison-wrapper">
        <div className="comparison-table-container">
          <table className="comparison-table">
            <thead>
              <tr>
                <th className="feature-column"></th>
                {selectedProducts.map(product => (
                  <th key={product.id} className="product-column">
                    <div className="product-header">
                      <div className="product-image-large">
                        <img src={product.image || '/assets/placeholder.jpg'} alt={product.name} />
                      </div>
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-series">{product.series}</p>
                      <button 
                        className="remove-btn-icon" 
                        onClick={() => removeFromComparison(product.id)}
                        title="Xóa khỏi so sánh"
                      >
                        ✕
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {featureCategories.map((cat, catIdx) => (
                <React.Fragment key={catIdx}>
                  <tr className="category-row">
                    <td className="category-name">
                      {cat.category}
                    </td>
                    {selectedProducts.map(product => (
                      <td key={product.id} className="category-empty"></td>
                    ))}
                  </tr>
                  {cat.features.map(feature => (
                    <tr key={feature.key} className="feature-row">
                      <td className="feature-name">{feature.label}</td>
                      {selectedProducts.map(product => (
                        <td key={product.id} className="feature-value">
                          {product[feature.key] || 'N/A'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Comparison;