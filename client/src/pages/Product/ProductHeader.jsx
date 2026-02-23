import React from 'react';

const ProductHeader = () => {
  return (
    <div className="specs-header">
      <div className="specs-product-nav">
        <h1>DJI Matrice 400</h1>
        <div className="specs-nav-links">
          <a href="#" className="nav-link">Compare</a>
          <a href="#" className="nav-link active">Specs</a>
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
