import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useComparison } from '../../context/ComparisonContext';
import { useLanguage } from '../../context/LanguageContext';
import './comparison.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Comparison = () => {
  const {
    selectedProducts,
    comparisonGroupId,
    addToComparison,
    removeFromComparison,
    updateComparisonProduct,
    setComparisonGroupId,
  } = useComparison();
  const { lang } = useLanguage();

  const [hideDuplicates, setHideDuplicates] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);

  // All products in the same comparison group (for the dropdown)
  const [groupProducts, setGroupProducts] = useState([]);
  const [expandedDropdown, setExpandedDropdown] = useState(null); // index (0,1,2) or null
  const dropdownRefs = useRef({});

  const t = (vi, en) => (lang === 'en' ? en || vi || '' : vi || en || '');

  // ── Close dropdown on outside click ──
  useEffect(() => {
    if (expandedDropdown === null) return;
    const handleClickOutside = (e) => {
      const isInside = Object.values(dropdownRefs.current).some(
        (ref) => ref && ref.contains(e.target)
      );
      if (!isInside) setExpandedDropdown(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [expandedDropdown]);

  // ── Load all products in the comparison group ──
  useEffect(() => {
    const loadGroupProducts = async () => {
      // Try to determine the group from URL, context, or first selected product
      let groupId = comparisonGroupId;

      if (!groupId && selectedProducts.length > 0) {
        // Fetch from first product's group
        const firstId = selectedProducts[0].id;
        try {
          const res = await fetch(`${API_BASE_URL}/api/comparison-groups/client/by-product/${firstId}`);
          if (res.ok) {
            const data = await res.json();
            if (data.length > 0 && data[0].comparison_group_id) {
              groupId = data[0].comparison_group_id;
              setComparisonGroupId(groupId);
            }
            setGroupProducts(data);
            return;
          }
        } catch (err) {
          console.error('Error loading group products:', err);
        }
      }

      if (groupId) {
        try {
          const res = await fetch(`${API_BASE_URL}/api/comparison-groups/client/group/${groupId}`);
          if (res.ok) {
            const data = await res.json();
            setGroupProducts(data);
          }
        } catch (err) {
          console.error('Error loading group products:', err);
        }
      }
    };

    loadGroupProducts();
  }, [comparisonGroupId, selectedProducts.length]);

  // ── Fetch spec comparison data when products change ──
  useEffect(() => {
    if (selectedProducts.length < 2) {
      setComparisonData(null);
      return;
    }

    const fetchComparison = async () => {
      setLoading(true);
      try {
        const ids = selectedProducts.map((p) => p.id).join(',');
        const res = await fetch(`${API_BASE_URL}/api/specs/compare?ids=${ids}`);
        if (!res.ok) throw new Error('Error');
        const data = await res.json();
        setComparisonData(data);
      } catch (err) {
        console.error('Error fetching comparison:', err);
        setComparisonData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchComparison();
  }, [selectedProducts]);

  // ── Check if values are identical across all products ──
  const areValuesIdentical = (row) => {
    const values = selectedProducts.map((p) => {
      const v = row.values[p.id];
      return t(v?.spec_value_vi, v?.spec_value_en);
    });
    return values.every((v) => v === values[0]);
  };

  // ── Handle product selection from dropdown ──
  const handleSelectProduct = (index, product) => {
    const existing = selectedProducts[index];
    if (existing) {
      // Replace product at this index
      updateComparisonProduct(existing.id, product);
    } else {
      // Add new product
      addToComparison(product);
    }
    setExpandedDropdown(null);
  };

  // ── Get available products for dropdown (exclude already selected) ──
  const getAvailableProducts = () => {
    const selectedIds = selectedProducts.map((p) => p.id);
    return groupProducts.filter((p) => !selectedIds.includes(p.id));
  };

  const getImageUrl = (image) => {
    if (!image) return '/assets/placeholder.jpg';
    if (image.startsWith('http')) return image;
    return `${API_BASE_URL}${image}`;
  };

  // Determine max columns: show 3rd slot only if group has 3+ products or already selected 3
  const maxSlots = (groupProducts.length >= 3 || selectedProducts.length >= 3) ? 3 : Math.max(2, selectedProducts.length);
  const totalColumns = maxSlots + 1; // +1 for feature column

  return (
    <div className="comparison-page">
      {/* ── HEADER ── */}
      <div className="comparison-header">
        <div className="header-top">
          <h1>
            {t(
              'So sánh nền tảng Drone doanh nghiệp',
              'Enterprise Drone Platforms Comparison'
            )}
          </h1>
          <p className="header-subtitle">
            {t(
              'Tìm nền tảng drone phù hợp với bạn',
              'Find the right drone platform for you'
            )}
          </p>
        </div>
      </div>

      <div className="comparison-wrapper">
        {/* ── STICKY BAR: Product selectors ── */}
        <div className="comparison-sticky-bar">
          <div className="comparison-sticky-inner">
            <div className="sticky-feature-col">
              <label className="hide-duplicates">
                <input
                  type="checkbox"
                  checked={hideDuplicates}
                  onChange={(e) => setHideDuplicates(e.target.checked)}
                />
                {t('Ẩn thông tin trùng lặp', 'Hide Duplicated Details')}
              </label>
            </div>

            {Array.from({ length: maxSlots }, (_, index) => {
              const product = selectedProducts[index];
              return (
                <div key={`sticky-${index}`} className="sticky-product-col">
                  <div
                    className="product-dropdown-wrapper-top"
                    ref={(el) => {
                      dropdownRefs.current[index] = el;
                    }}
                  >
                    <button
                      className="product-dropdown-trigger"
                      onClick={() => {
                        setExpandedDropdown(
                          expandedDropdown === index ? null : index
                        );
                      }}
                    >
                      <span className="trigger-text">
                        {product
                          ? product.name
                          : t('Chọn sản phẩm', 'Select Product')}
                      </span>
                    </button>

                    {/* ── Dropdown grid ── */}
                    {expandedDropdown === index && (
                      <div className="product-dropdown-menu-custom">
                        {product && (
                          <div
                            className="dropdown-product-item active"
                            onClick={() => setExpandedDropdown(null)}
                          >
                            <div className="dropdown-product-image">
                              <img
                                src={getImageUrl(product.image)}
                                alt={product.name}
                              />
                            </div>
                            <div className="dropdown-product-name">
                              {product.name}
                            </div>
                          </div>
                        )}

                        {getAvailableProducts().length > 0 ? (
                          getAvailableProducts().map((p) => (
                            <div
                              key={p.id}
                              className="dropdown-product-item"
                              onClick={() => handleSelectProduct(index, p)}
                            >
                              <div className="dropdown-product-image">
                                <img
                                  src={getImageUrl(p.image)}
                                  alt={p.name}
                                />
                              </div>
                              <div className="dropdown-product-name">
                                {p.name}
                              </div>
                            </div>
                          ))
                        ) : !product ? (
                          <div className="dropdown-no-items">
                            {groupProducts.length === 0
                              ? t(
                                  'Thêm sản phẩm từ trang sản phẩm',
                                  'Add products from product page'
                                )
                              : t(
                                  'Tất cả sản phẩm đã được chọn',
                                  'All products selected'
                                )}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="comparison-table-container">
          <table className="comparison-table">
            {/* ── COLGROUP: enforce consistent column widths ── */}
            <colgroup>
              <col className="col-feature" />
              {Array.from({ length: maxSlots }, (_, i) => (
                <col key={i} className="col-product" />
              ))}
            </colgroup>

            {/* ── THEAD: Product images ── */}
            <thead>
              <tr>
                <th className="feature-column"></th>

                {Array.from({ length: maxSlots }, (_, index) => {
                  const product = selectedProducts[index];
                  const slotKey = product
                    ? `product-${product.id}`
                    : `slot-${index}`;

                  return (
                    <th key={slotKey} className="product-column">
                      <div className="product-header">
                        {product ? (
                          <>
                            <div className="product-image-large">
                              <img
                                src={getImageUrl(product.image)}
                                alt={product.name}
                              />
                            </div>
                            <div className="product-link-row">
                              <Link
                                to={`/product/${product.id}`}
                                className="product-learn-more"
                              >
                                {t('Tìm hiểu thêm', 'Learn More')} &gt;
                              </Link>
                            </div>
                          </>
                        ) : null}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* ── TBODY: Spec rows ── */}
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={totalColumns}
                    style={{ textAlign: 'center', padding: '40px' }}
                  >
                    {t('Đang tải dữ liệu...', 'Loading...')}
                  </td>
                </tr>
              ) : selectedProducts.length < 2 ? (
                <tr>
                  <td
                    colSpan={totalColumns}
                    style={{
                      textAlign: 'center',
                      padding: '40px',
                      color: '#999',
                    }}
                  >
                    {t(
                      'Chọn ít nhất 2 sản phẩm để so sánh thông số.',
                      'Select at least 2 products to compare specs.'
                    )}
                  </td>
                </tr>
              ) : !comparisonData ||
                !comparisonData.comparison ||
                comparisonData.comparison.length === 0 ? (
                <tr>
                  <td
                    colSpan={totalColumns}
                    style={{
                      textAlign: 'center',
                      padding: '40px',
                      color: '#999',
                    }}
                  >
                    {t(
                      'Chưa có dữ liệu thông số để so sánh.',
                      'No spec data available for comparison.'
                    )}
                  </td>
                </tr>
              ) : (
                comparisonData.comparison.map((group) => {
                  const visibleRows = hideDuplicates
                    ? group.rows.filter((row) => !areValuesIdentical(row))
                    : group.rows;

                  if (visibleRows.length === 0 && hideDuplicates) return null;

                  return (
                    <React.Fragment key={group.group_type_id}>
                      <tr className="category-row">
                        <td colSpan={totalColumns} className="category-name">
                          {t(group.group_title_vi, group.group_title_en)}
                        </td>
                      </tr>

                      {visibleRows.map((row) => (
                        <tr key={row.spec_item_type_id} className="feature-row">
                          <td className="feature-name">
                            {t(row.spec_title_vi, row.spec_title_en)}
                          </td>
                          {Array.from({ length: maxSlots }, (_, idx) => {
                            const p = selectedProducts[idx];
                            const val = p ? row.values[p.id] : null;
                            const displayValue = val
                              ? t(val?.spec_value_vi, val?.spec_value_en)
                              : null;
                            return (
                              <td
                                key={`val-${idx}`}
                                className={`feature-value ${
                                  !displayValue ? 'empty-value' : ''
                                }`}
                              >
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