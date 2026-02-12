import React, { useState } from 'react';

const ARFeaturesBlock = ({ data }) => {
  // Dữ liệu mặc định phòng khi data rỗng
  const tabs = data.tabs || [
    { id: 1, label: "Tab 1", desc: "Mô tả tab 1", src: "" }
  ];
  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id);

  const currentTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  return (
    <div style={{ background: '#000', color: '#fff', padding: '60px 20px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* MÀN HÌNH HIỂN THỊ */}
        <div style={{
          position: 'relative', aspectRatio: '16/9', background: '#111',
          marginBottom: '30px', border: '1px solid #333', borderRadius: '8px', overflow: 'hidden'
        }}>
          {currentTab.src ? (
            <img src={currentTab.src} alt={currentTab.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#555' }}>
              NO IMAGE / VIDEO
            </div>
          )}
          
          {/* Overlay giả lập UI Drone */}
          <div style={{ position: 'absolute', top: 20, left: 20, color: '#0f0', fontFamily: 'monospace', fontSize: '12px' }}>
            System Ready...
          </div>
        </div>

        {/* DANH SÁCH TAB */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', borderBottom: '1px solid #333', marginBottom: '20px' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              style={{
                background: 'none', border: 'none',
                padding: '10px 0', fontSize: '16px', cursor: 'pointer',
                color: activeTabId === tab.id ? '#fff' : '#666',
                borderBottom: activeTabId === tab.id ? '2px solid #fff' : '2px solid transparent',
                transition: 'all 0.3s'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* MÔ TẢ */}
        <div style={{ textAlign: 'center', color: '#ccc', maxWidth: '700px', margin: '0 auto', lineHeight: '1.6' }}>
          {currentTab.desc}
        </div>
      </div>
    </div>
  );
};

export default ARFeaturesBlock;