import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useComparison } from '../../context/ComparisonContext';
import { useLanguage } from '../../context/LanguageContext';
import './comparison.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Comparison = () => {
  const { selectedProducts, removeFromComparison, clearComparison } = useComparison();
  const { lang } = useLanguage();
  const [hideDuplicates, setHideDuplicates] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);

  const t = (vi, en) => {
    if (lang === 'en') return en || vi || '';
    return vi || en || '';
  };

  // Fetch comparison data khi selectedProducts thay đổi
  useEffect(() => {
    if (selectedProducts.length < 2) {
      setComparisonData(null);
      return;
    }

    const fetchComparison = async () => {
      setLoading(true);
      try {
        const ids = selectedProducts.map(p => p.id).join(',');
        const res = await fetch(`${API_BASE_URL}/api/specs/compare?ids=${ids}`);
        if (!res.ok) throw new Error('Lỗi tải dữ liệu so sánh');
        const data = await res.json();
        setComparisonData(data);
      } catch (err) {
        console.error('Lỗi fetch comparison:', err);
        setComparisonData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchComparison();
  }, [selectedProducts]);

  if (selectedProducts.length === 0) {
    return (
      <div className="comparison-page">
        <div className="comparison-empty">
          <h1>{t('So sánh sản phẩm', 'Compare Products')}</h1>
          <p>{t('Chưa có sản phẩm nào được chọn để so sánh.', 'No products selected for comparison.')}</p>
          <Link to="/product" className="btn btn-primary">{t('Chọn sản phẩm', 'Select Products')}</Link>
        </div>
      </div>
    );
  }

  // Kiểm tra giá trị có trùng nhau giữa tất cả sản phẩm
  const areValuesIdentical = (row) => {
    const productIds = selectedProducts.map(p => p.id);
    const values = productIds.map(pid => {
      const v = row.values[pid];
      return t(v?.spec_value_vi, v?.spec_value_en);
    });
    return values.every(v => v === values[0]);
  };

  return (
    <div className="comparison-page">
      <div className="comparison-header">
        <div className="header-top">
          <h1>{t('So sánh sản phẩm', 'Compare Products')}</h1>
          <div className="header-actions">
            {comparisonData && (
              <label className="hide-duplicates">
                <input
                  type="checkbox"
                  checked={hideDuplicates}
                  onChange={(e) => setHideDuplicates(e.target.checked)}
                />
                {t('Ẩn thông tin trùng lặp', 'Hide identical specs')}
              </label>
            )}
            <Link to="/product" className="btn btn-outline-small">+ {t('Thêm sản phẩm', 'Add Product')}</Link>
            <button className="btn btn-danger-small" onClick={clearComparison}>{t('Xóa tất cả', 'Clear All')}</button>
          </div>
        </div>
      </div>

      <div className="comparison-wrapper">
        <div className="comparison-table-container">
          <table className="comparison-table">
            {/* ── HEADER: Product info ── */}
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
                        title={t('Xóa khỏi so sánh', 'Remove from comparison')}
                      >
                        ✕
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* ── BODY: Specs organized by Group Type → Item Type ── */}
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={selectedProducts.length + 1} style={{ textAlign: 'center', padding: '40px' }}>
                    {t('Đang tải dữ liệu...', 'Loading...')}
                  </td>
                </tr>
              ) : selectedProducts.length < 2 ? (
                <tr>
                  <td colSpan={selectedProducts.length + 1} style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    {t('Chọn ít nhất 2 sản phẩm để so sánh thông số.', 'Select at least 2 products to compare specs.')}
                  </td>
                </tr>
              ) : !comparisonData || !comparisonData.comparison || comparisonData.comparison.length === 0 ? (
                <tr>
                  <td colSpan={selectedProducts.length + 1} style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    {t('Chưa có dữ liệu thông số để so sánh.', 'No spec data available for comparison.')}
                  </td>
                </tr>
              ) : (
                comparisonData.comparison.map(group => {
                  // Lọc rows nếu hideDuplicates bật
                  const visibleRows = hideDuplicates
                    ? group.rows.filter(row => !areValuesIdentical(row))
                    : group.rows;

                  if (visibleRows.length === 0 && hideDuplicates) return null;

                  return (
                    <React.Fragment key={group.group_type_id}>
                      {/* Group Type header row */}
                      <tr className="category-row">
                        <td className="category-name">
                          {t(group.group_title_vi, group.group_title_en)}
                        </td>
                        {selectedProducts.map(product => (
                          <td key={product.id} className="category-empty"></td>
                        ))}
                      </tr>

                      {/* Item Type rows */}
                      {visibleRows.map(row => (
                        <tr key={row.spec_item_type_id} className="feature-row">
                          <td className="feature-name">
                            {t(row.spec_title_vi, row.spec_title_en)}
                          </td>
                          {selectedProducts.map(product => {
                            const val = row.values[product.id];
                            const displayValue = t(val?.spec_value_vi, val?.spec_value_en);
                            return (
                              <td key={product.id} className={`feature-value ${!displayValue ? 'empty-value' : ''}`}>
                                <span style={{ whiteSpace: 'pre-wrap' }}>
                                  {displayValue || '—'}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Comparison;