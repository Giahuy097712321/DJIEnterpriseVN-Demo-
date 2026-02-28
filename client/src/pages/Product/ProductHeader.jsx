import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useComparison } from '../../context/ComparisonContext';
import { useLanguage } from '../../context/LanguageContext';

const ProductHeader = () => {
  const { id, productId } = useParams();
  const currentId = id || productId;
  const navigate = useNavigate();
  const location = useLocation();
  const [productName, setProductName] = useState('Loading...');
  const [currentProduct, setCurrentProduct] = useState(null);
  const [navLinks, setNavLinks] = useState([]);
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const { startNewComparison, startGroupComparison, setComparisonGroupId } = useComparison();
  const { lang } = useLanguage();

  const t = (vi, en) => {
    if (lang === 'en') return en || vi || '';
    return vi || en || '';
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const url = `${API_BASE_URL}/api/products/items/${currentId}`;
        const response = await fetch(url);
        
        if (response.ok) {
          const product = await response.json();
          setProductName(product.name);
          setCurrentProduct(product);
        } else {
          setProductName('Product');
        }
      } catch (error) {
        console.error('Fetch error:', error);
        setProductName('Product');
      }
    };

    if (currentId) {
      fetchProduct();
    }
  }, [currentId, API_BASE_URL]);

  // Fetch dynamic nav links
  useEffect(() => {
    const fetchNavLinks = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/product-nav-links/${currentId}`);
        if (res.ok) {
          const data = await res.json();
          setNavLinks(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Error fetching nav links:', err);
      }
    };
    if (currentId) fetchNavLinks();
  }, [currentId, API_BASE_URL]);

  const isSpecsActive = (() => {
    try {
      return location.pathname.includes(`/product/${currentId}/specs`) || location.pathname.endsWith('/specs');
    } catch (e) {
      return false;
    }
  })();

  const handleCompareClick = async () => {
    if (!currentProduct) return;

    try {
      // Check if this product is a "parent" of a comparison group (series product)
      const res = await fetch(
        `${API_BASE_URL}/api/comparison-groups/client/by-parent/${currentProduct.id}`
      );

      if (res.ok) {
        const data = await res.json();

        if (data.group && data.products && data.products.length > 0) {
          // This is a series product → start comparison with its sub-products
          startGroupComparison(data.group.id, data.products);
          navigate('/comparison');
          return;
        }
      }
    } catch (err) {
      console.error('Error checking parent group:', err);
    }

    // Not a series parent → regular comparison (add itself)
    startNewComparison(currentProduct);
    navigate('/comparison');
  };

  // Handle comparison link click
  const handleComparisonLinkClick = async (link) => {
    const groupId = link.comparison_group_id;
    if (!groupId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/comparison-groups/client/group/${groupId}`);
      if (res.ok) {
        const data = await res.json();
        // API trả về mảng products trực tiếp
        const products = Array.isArray(data) ? data : (data.products || []);
        if (products.length > 0) {
          startGroupComparison(groupId, products);
          navigate('/comparison');
          return;
        }
      }
    } catch (err) {
      console.error('Error loading comparison group:', err);
    }
    // Fallback: go to comparison page with group id
    setComparisonGroupId(groupId);
    navigate('/comparison');
  };

  // Build the URL for a nav link
  const getNavLinkUrl = (link) => {
    if (link.link_type === 'product' && link.target_product_id) {
      return `/product/${link.target_product_id}`;
    }
    return link.url || '#';
  };

  return (
      <div className="specs-header">
        <div className="specs-product-nav">
          <h1>{productName}</h1>
          <div className="specs-nav-links">
            {/* Dynamic nav links from database */}
            {navLinks.map((link) => {
              const label = t(link.label_vi, link.label_en);
              const url = getNavLinkUrl(link);
              const isCta = link.button_style === 'cta';

              if (link.link_type === 'product') {
                return (
                  <Link
                    key={link.id}
                    to={url}
                    className={isCta ? 'nav-link cta' : 'nav-link'}
                  >
                    {label}
                  </Link>
                );
              }

              if (link.link_type === 'comparison') {
                return (
                  <a
                    key={link.id}
                    href="#"
                    className={isCta ? 'nav-link cta' : 'nav-link'}
                    onClick={(e) => { e.preventDefault(); handleComparisonLinkClick(link); }}
                  >
                    {label}
                  </a>
                );
              }

              return (
                <a
                  key={link.id}
                  href={url}
                  className={isCta ? 'nav-link cta' : 'nav-link'}
                  target={link.open_new_tab ? '_blank' : undefined}
                  rel={link.open_new_tab ? 'noopener noreferrer' : undefined}
                >
                  {label}
                </a>
              );
            })}
            {/* Built-in links */}
            {currentProduct?.show_compare_button !== false && !navLinks.some(l => l.link_type === 'comparison') && (
              <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); handleCompareClick(); }}>{t('So sánh', 'Compare')}</a>
            )}
            <Link
              to={`/product/${currentId}/specs`}
              className={isSpecsActive ? 'nav-link active' : 'nav-link'}
            >
              {t('Thông số', 'Specs')}
            </Link>
            <a href="#" className="nav-link">{t('Video', 'Video')}</a>
            <a href="#" className="nav-link">{t('Tải xuống', 'Downloads')}</a>
            <a href="#" className="nav-link">{t('FAQ', 'FAQ')}</a>
            <a href="#" className="nav-link">{t('Mua ngay', 'Buy Now')}</a>
            <a href="#" className="nav-link cta">{t('Liên hệ', 'Contact Us')}</a>
          </div>
        </div>
      </div>
  );
};

export default ProductHeader;
