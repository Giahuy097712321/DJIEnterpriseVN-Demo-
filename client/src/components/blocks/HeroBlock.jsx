import React from 'react';

const HeroBlock = ({ data }) => {
  const { title, subtitle, bgImage, buttonText } = data;

  return (
    <div style={{
      position: 'relative',
      height: '500px',
      backgroundImage: `url(${bgImage || 'https://via.placeholder.com/1920x600?text=Hero+Banner'})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#fff',
      textAlign: 'center'
    }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)' }}></div>
      <div style={{ position: 'relative', zIndex: 2, maxWidth: '800px', padding: '20px' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '15px', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
          {title || "Tiêu đề sản phẩm"}
        </h1>
        <p style={{ fontSize: '1.25rem', marginBottom: '30px', opacity: 0.9 }}>
          {subtitle || "Mô tả ngắn gọn về sản phẩm này"}
        </p>
        {buttonText && (
          <button style={{
            padding: '12px 30px', fontSize: '16px', fontWeight: 'bold',
            color: '#fff', background: '#0070f0', border: 'none', borderRadius: '4px', cursor: 'pointer'
          }}>
            {buttonText}
          </button>
        )}
      </div>
    </div>
  );
};

export default HeroBlock;