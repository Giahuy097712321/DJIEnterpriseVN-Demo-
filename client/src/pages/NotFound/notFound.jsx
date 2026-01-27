import React from 'react';
import { Link } from 'react-router-dom';
import './notfound.css';

const NotFound = () => {
  return (
    <div className="notfound-wrapper">
      <h1 className="notfound-code">404</h1>
      <h2 className="notfound-title">Page Not Found</h2>
      <p className="notfound-desc">
        Trang bạn tìm không tồn tại hoặc đã bị di chuyển.
      </p>

      <Link to="/" className="notfound-btn">
        Quay về trang chủ
      </Link>
    </div>
  );
};

export default NotFound;
