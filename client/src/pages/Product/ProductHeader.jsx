import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useComparison } from '../../context/ComparisonContext';

const ProductHeader = () => {
  const { id, productId } = useParams();
  const currentId = id || productId;
  const navigate = useNavigate();
  const location = useLocation();
  const [productName, setProductName] = useState('Loading...');
  const [currentProduct, setCurrentProduct] = useState(null);
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const { startNewComparison } = useComparison();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const url = `${API_BASE_URL}/api/products/items/${currentId}`;
        console.log('Fetching product from:', url);
        
        const response = await fetch(url);
        console.log('Response status:', response.status);
        
        if (response.ok) {
          const product = await response.json();
          console.log('Product data:', product);
          setProductName(product.name);
          setCurrentProduct(product);
        } else {
          console.error('API error:', response.status, response.statusText);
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

  const isSpecsActive = (() => {
    try {
      // active only when the pathname contains the current product's specs route
      return location.pathname.includes(`/product/${currentId}/specs`) || location.pathname.endsWith('/specs');
    } catch (e) {
      return false;
    }
  })();

  const handleCompareClick = () => {
    if (currentProduct) {
      startNewComparison(currentProduct);
      navigate('/comparison');
    }
  };

  return (
    <div className="specs-header">
      <div className="specs-product-nav">
        <h1>{productName}</h1>
        <div className="specs-nav-links">
          <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); handleCompareClick(); }}>Compare</a>
          <Link
            to={`/product/${currentId}/specs`}
            className={isSpecsActive ? 'nav-link active' : 'nav-link'}
          >
            Specs
          </Link>
          <a href="#" className="nav-link">Video</a>
          <a href="#" className="nav-link">Downloads</a>
          <a href="#" className="nav-link">FAQ</a>
          <a href="#" className="nav-link">Buy Now</a>
          <a href="#" className="nav-link cta">Contact Us</a>
        </div>
      </div>
    </div>
  );
};

export default ProductHeader;
