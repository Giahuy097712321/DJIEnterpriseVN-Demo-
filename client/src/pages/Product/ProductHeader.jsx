import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ProductHeader = () => {
  const { id, productId } = useParams();
  const currentId = id || productId;
  const navigate = useNavigate();
  const [productName, setProductName] = useState('Loading...');
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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

  return (
    <div className="specs-header">
      <div className="specs-product-nav">
        <h1>{productName}</h1>
        <div className="specs-nav-links">
          <a href="#" className="nav-link">Compare</a>
          <button 
            onClick={() => navigate(`/product/${currentId}/specs`)} 
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'inherit' }}
          >
            Specs
          </button>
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
