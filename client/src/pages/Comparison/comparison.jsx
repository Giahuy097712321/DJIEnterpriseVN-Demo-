import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useComparison } from '../../context/ComparisonContext';
import { useLanguage } from '../../context/LanguageContext';
import './comparison.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Comparison = () => {
  const { selectedProducts, removeFromComparison, clearComparison, addToComparison, updateComparisonProduct } = useComparison();
  const { lang } = useLanguage();
  const [hideDuplicates, setHideDuplicates] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [comparableProducts, setComparableProducts] = useState({}); // { productId: [products] }
  const [expandedDropdown, setExpandedDropdown] = useState(null);
  const dropdownRefs = useRef({});

  // Click-outside handler to close dropdown
  useEffect(() => {
    if (expandedDropdown === null) return;

    const handleClickOutside = (e) => {
      // Check if click is inside any dropdown wrapper
      const isInsideDropdown = Object.values(dropdownRefs.current).some(
        (ref) => ref && ref.contains(e.target)
      );
      if (!isInsideDropdown) {
        setExpandedDropdown(null);
        setComparableProducts({});
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [expandedDropdown]);

  const t = (vi, en) => {
    if (lang === 'en') return en || vi || '';
    return vi || en || '';
  };

  // Hàm tải danh sách sản phẩm có thể so sánh với sản phẩm đang chọn
  const loadComparableProducts = async (productId) => {
    if (!productId) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/product-comparisons/client/${productId}`
      );
      if (!res.ok) throw new Error('Lỗi tải danh sách sản phẩm');
      const data = await res.json();
      setComparableProducts(prev => ({
        ...prev,
        [productId]: data
      }));
    } catch (err) {
      console.error('Lỗi fetch comparable products:', err);
    }
  };

  // Hàm thay thế sản phẩm trong so sánh (duy trì vị trí)
  const replaceProduct = (oldProductId, newProductId) => {
    const newProduct = comparableProducts[oldProductId]?.find(p => p.id === newProductId);
    
    if (newProduct) {
      updateComparisonProduct(oldProductId, newProduct);
    }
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
          <h1>{t('So sánh nền tảng Drone doanh nghiệp', 'Enterprise Drone Platforms Comparison')}</h1>
          <p className="header-subtitle">{t('Tìm nền tảng drone phù hợp với bạn', 'Find the right drone platform for you')}</p>
        </div>
      </div>

      <div className="comparison-wrapper">
        <div className="comparison-table-container">
          <table className="comparison-table">
            {/* ── HEADER: Product info ── */}
            <thead>
              <tr>
                <th className="feature-column">
                  <label className="hide-duplicates">
                    <input
                      type="checkbox"
                      checked={hideDuplicates}
                      onChange={(e) => setHideDuplicates(e.target.checked)}
                    />
                    {t('Ẩn thông tin trùng lặp', 'Hide Duplicated Details')}
                  </label>
                </th>
                {[0, 1, 2].map((index) => {
                  const product = selectedProducts[index];
                  const slotKey = product ? `product-${product.id}` : `slot-${index}`;

                  return (
                    <th key={slotKey} className="product-column">
                      <div className="product-header">
                        {/* Dropdown ở trên đầu ảnh */}
                        <div 
                          className="product-dropdown-wrapper-top"
                          ref={(el) => { dropdownRefs.current[index] = el; }}
                        >
                          <button 
                            className="product-dropdown-trigger"
                            onClick={() => {
                              if (product) {
                                // Nếu đã có sản phẩm thì toggle dropdown
                                if (expandedDropdown === product.id) {
                                  setExpandedDropdown(null);
                                  setComparableProducts({});
                                } else {
                                  setExpandedDropdown(product.id);
                                  loadComparableProducts(product.id);
                                }
                              } else {
                                // Nếu chưa có sản phẩm, lấy danh sách từ sản phẩm đầu tiên
                                if (selectedProducts.length > 0) {
                                  const firstProductId = selectedProducts[0].id;
                                  setExpandedDropdown(`empty-${index}`);
                                  loadComparableProducts(firstProductId);
                                } else {
                                  alert(t('Vui lòng thêm sản phẩm từ trang sản phẩm', 'Please add product from product page'));
                                }
                              }
                            }}
                          >
                            <span className="trigger-text">
                              {product ? product.name : t('Chọn sản phẩm', 'Select Product')}
                            </span>
                          </button>

                          {product && expandedDropdown === product.id && (
                            <div className="product-dropdown-menu-custom">
                              {/* Current product */}
                              <div 
                                className="dropdown-product-item active"
                                onClick={() => {
                                  setExpandedDropdown(null);
                                  setComparableProducts({});
                                }}
                              >
                                <div className="dropdown-product-image">
                                  <img src={product.image || '/assets/placeholder.jpg'} alt={product.name} />
                                </div>
                                <div className="dropdown-product-name">{product.name}</div>
                              </div>

                              {/* Sản phẩm có thể so sánh với sản phẩm này (lọc bỏ sản phẩm đã chọn) */}
                              {(() => {
                                const selectedIds = selectedProducts.map(p => p.id);
                                const availableProducts = comparableProducts[product.id]?.filter(
                                  alt => !selectedIds.includes(alt.id)
                                ) || [];
                                return availableProducts.length > 0 ? (
                                  availableProducts.map(alt => (
                                    <div 
                                      key={alt.id}
                                      className="dropdown-product-item"
                                      onClick={() => {
                                        replaceProduct(product.id, alt.id);
                                        setExpandedDropdown(null);
                                        setComparableProducts({});
                                      }}
                                    >
                                      <div className="dropdown-product-image">
                                        <img src={alt.image || '/assets/placeholder.jpg'} alt={alt.name} />
                                      </div>
                                      <div className="dropdown-product-name">{alt.name}</div>
                                    </div>
                                  ))
                                ) : (
                                  <div className="dropdown-no-items">
                                    {t('Không có sản phẩm khác', 'No other products')}
                                  </div>
                                );
                              })()}
                            </div>
                          )}

                          {/* Dropdown cho slot trống (lọc bỏ sản phẩm đã chọn) */}
                          {!product && expandedDropdown === `empty-${index}` && (
                            <div className="product-dropdown-menu-custom">
                              {(() => {
                                const firstProductId = selectedProducts[0]?.id;
                                const selectedIds = selectedProducts.map(p => p.id);
                                const availableProducts = firstProductId && comparableProducts[firstProductId]
                                  ? comparableProducts[firstProductId].filter(alt => !selectedIds.includes(alt.id))
                                  : [];
                                return availableProducts.length > 0 ? (
                                  availableProducts.map(alt => (
                                    <div 
                                      key={alt.id}
                                      className="dropdown-product-item"
                                      onClick={() => {
                                        addToComparison(alt);
                                        setExpandedDropdown(null);
                                        setComparableProducts({});
                                      }}
                                    >
                                      <div className="dropdown-product-image">
                                        <img src={alt.image || '/assets/placeholder.jpg'} alt={alt.name} />
                                      </div>
                                      <div className="dropdown-product-name">{alt.name}</div>
                                    </div>
                                  ))
                                ) : (
                                  <div className="dropdown-no-items">
                                    {t('Không có sản phẩm', 'No products')}
                                  </div>
                                );
                              })()}
                            </div>
                          )}
                        </div>

                        {product ? (
                          <>
                            <div className="product-image-large">
                              <img src={product.image || '/assets/placeholder.jpg'} alt={product.name} />
                            </div>
                            <h3 className="product-name">{product.name}</h3>
                            <p className="product-series">{product.series}</p>
                          </>
                        ) : null}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* ── BODY: Specs organized by Group Type → Item Type ── */}
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '40px' }}>
                    {t('Đang tải dữ liệu...', 'Loading...')}
                  </td>
                </tr>
              ) : selectedProducts.length < 2 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    {t('Chọn ít nhất 2 sản phẩm để so sánh thông số.', 'Select at least 2 products to compare specs.')}
                  </td>
                </tr>
              ) : !comparisonData || !comparisonData.comparison || comparisonData.comparison.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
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
                        <td colSpan={4} className="category-name">
                          {t(group.group_title_vi, group.group_title_en)}
                        </td>
                      </tr>

                      {/* Item Type rows */}
                      {visibleRows.map(row => (
                        <tr key={row.spec_item_type_id} className="feature-row">
                          <td className="feature-name">
                            {t(row.spec_title_vi, row.spec_title_en)}
                          </td>
                          {[0, 1, 2].map((index) => {
                            const product = selectedProducts[index];
                            const val = product ? row.values[product.id] : null;
                            const displayValue = val ? t(val?.spec_value_vi, val?.spec_value_en) : null;
                            return (
                              <td key={`value-${index}`} className={`feature-value ${!displayValue ? 'empty-value' : ''}`}>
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