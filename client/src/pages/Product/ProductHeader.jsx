import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ProductHeader = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div className="specs-header">
      <div className="specs-product-nav">
        <h1>DJI Matrice 400</h1>
        <div className="specs-nav-links">
          <a href="#" className="nav-link">Compare</a>
          <button 
            onClick={() => navigate(`/product/${id}/specs`)} 
            className="nav-link active"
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
