import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaArrowLeft, FaSave, FaTrash, FaArrowUp, FaArrowDown, FaPlus, FaLayerGroup } from "react-icons/fa";

// Import các Blocks
import HeroBlock from "../../components/blocks/HeroBlock";
import ARFeaturesBlock from "../../components/blocks/ARFeaturesBlock";

const API_URL = import.meta.env.VITE_API_URL;

// Cấu hình các loại Block có thể thêm
const BLOCK_TYPES = {
  HERO: {
    label: "Hero Banner",
    defaultData: {
      title: "Tiêu đề mới",
      subtitle: "Mô tả ngắn gọn sản phẩm",
      bgImage: "https://via.placeholder.com/1920x600",
      buttonText: "Xem ngay"
    }
  },
  AR_FEATURES: {
    label: "AR Features (DJI Style)",
    defaultData: {
      tabs: [
        { id: 1, label: "Power Line", desc: "Mô tả tính năng 1...", src: "https://via.placeholder.com/800x450" },
        { id: 2, label: "Map View", desc: "Mô tả tính năng 2...", src: "https://via.placeholder.com/800x450" },
      ]
    }
  }
};

const BLOCK_COMPONENTS = {
  HERO: HeroBlock,
  AR_FEATURES: ARFeaturesBlock
};

export default function ProductBuilder() {
  const { productId } = useParams();
  const navigate = useNavigate();
  
  const [blocks, setBlocks] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(null); // ID của block đang được chọn để sửa
  const [loading, setLoading] = useState(false);

  // 1. Load dữ liệu layout cũ
  useEffect(() => {
    fetch(`${API_URL}/api/product-manager/layout/${productId}`)
      .then(res => res.json())
      .then(res => {
        if (res.success) setBlocks(res.data || []);
      })
      .catch(err => toast.error("Lỗi tải layout"));
  }, [productId]);

  // 2. Thêm Block mới
  const addBlock = (type) => {
    const newBlock = {
      id: Date.now(),
      type,
      data: { ...BLOCK_TYPES[type].defaultData } // Clone dữ liệu mẫu
    };
    setBlocks([...blocks, newBlock]);
    setSelectedBlockId(newBlock.id); // Tự động chọn block mới để sửa ngay
    
    // Scroll xuống cuối
    setTimeout(() => {
        const canvas = document.getElementById("canvas-area");
        if(canvas) canvas.scrollTop = canvas.scrollHeight;
    }, 100);
  };

  // 3. Cập nhật dữ liệu cho Block đang sửa
  const updateBlockData = (id, newData) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, data: newData } : b));
  };

  // 4. Xóa Block
  const deleteBlock = (id) => {
    if (window.confirm("Bạn chắc chắn muốn xóa block này?")) {
      setBlocks(blocks.filter(b => b.id !== id));
      if (selectedBlockId === id) setSelectedBlockId(null);
    }
  };

  // 5. Di chuyển Block lên/xuống
  const moveBlock = (index, direction) => {
    const newBlocks = [...blocks];
    if (direction === 'up' && index > 0) {
      [newBlocks[index], newBlocks[index - 1]] = [newBlocks[index - 1], newBlocks[index]];
    } else if (direction === 'down' && index < newBlocks.length - 1) {
      [newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]];
    }
    setBlocks(newBlocks);
  };

  // 6. Lưu tất cả xuống Server
  const saveLayout = async () => {
    setLoading(true);
    try {
      await fetch(`${API_URL}/api/product-manager/layout/${productId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ layout_data: blocks })
      });
      toast.success("Đã lưu giao diện thành công!");
    } catch (err) {
      toast.error("Lỗi khi lưu");
    } finally {
      setLoading(false);
    }
  };

  // --- RENDER FORM CHỈNH SỬA (CỘT PHẢI) ---
  const renderPropertiesPanel = () => {
    const selectedBlock = blocks.find(b => b.id === selectedBlockId);
    if (!selectedBlock) return <div style={{padding: 20, color: '#888'}}>Chọn một block để chỉnh sửa</div>;

    const handleChange = (field, value) => {
      updateBlockData(selectedBlock.id, { ...selectedBlock.data, [field]: value });
    };

    return (
      <div style={{ padding: '20px' }}>
        <h4 style={{borderBottom:'1px solid #ddd', paddingBottom:10, marginBottom:20}}>
            Chỉnh sửa: {BLOCK_TYPES[selectedBlock.type]?.label}
        </h4>

        {/* FORM CHO HERO BLOCK */}
        {selectedBlock.type === 'HERO' && (
          <div className="form-stack">
            <label>Tiêu đề chính</label>
            <input 
                value={selectedBlock.data.title} 
                onChange={(e) => handleChange('title', e.target.value)} 
                className="prop-input"
            />
            
            <label>Mô tả phụ</label>
            <textarea 
                value={selectedBlock.data.subtitle} 
                onChange={(e) => handleChange('subtitle', e.target.value)} 
                className="prop-input" rows={3}
            />

            <label>Link Ảnh nền</label>
            <input 
                value={selectedBlock.data.bgImage} 
                onChange={(e) => handleChange('bgImage', e.target.value)} 
                className="prop-input"
            />

            <label>Nút bấm (Text)</label>
            <input 
                value={selectedBlock.data.buttonText} 
                onChange={(e) => handleChange('buttonText', e.target.value)} 
                className="prop-input"
            />
          </div>
        )}

        {/* FORM CHO AR FEATURES (Phức tạp hơn) */}
        {selectedBlock.type === 'AR_FEATURES' && (
            <div className="form-stack">
                <p style={{fontSize:12, color:'#666', marginBottom:10}}>
                    Chỉnh sửa các tab tính năng. (Lưu ý: Demo chỉ sửa text cơ bản)
                </p>
                {selectedBlock.data.tabs.map((tab, idx) => (
                    <div key={tab.id} style={{background:'#f9f9f9', padding:10, marginBottom:10, borderRadius:4, border:'1px solid #eee'}}>
                        <div style={{fontWeight:'bold', marginBottom:5}}>Tab {idx + 1}</div>
                        <input 
                            placeholder="Tên Tab"
                            value={tab.label}
                            onChange={(e) => {
                                const newTabs = [...selectedBlock.data.tabs];
                                newTabs[idx].label = e.target.value;
                                handleChange('tabs', newTabs);
                            }}
                            className="prop-input-sm"
                        />
                        <input 
                            placeholder="Link Ảnh/Video"
                            value={tab.src}
                            onChange={(e) => {
                                const newTabs = [...selectedBlock.data.tabs];
                                newTabs[idx].src = e.target.value;
                                handleChange('tabs', newTabs);
                            }}
                            className="prop-input-sm"
                        />
                        <textarea 
                             placeholder="Mô tả"
                             value={tab.desc}
                             onChange={(e) => {
                                 const newTabs = [...selectedBlock.data.tabs];
                                 newTabs[idx].desc = e.target.value;
                                 handleChange('tabs', newTabs);
                             }}
                             className="prop-input-sm" rows={2}
                        />
                    </div>
                ))}
                <button 
                    onClick={() => {
                        const newTabs = [...selectedBlock.data.tabs, { id: Date.now(), label: "New Tab", desc: "", src: "" }];
                        handleChange('tabs', newTabs);
                    }}
                    style={{width:'100%', padding:5, cursor:'pointer'}}
                >
                    + Thêm Tab
                </button>
            </div>
        )}

        <button onClick={() => deleteBlock(selectedBlock.id)} style={{marginTop: 30, background: '#fee2e2', color:'#ef4444', border:'none', padding: '10px', width:'100%', borderRadius:4, cursor:'pointer'}}>
            <FaTrash/> Xóa Block này
        </button>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', height: '100vh', flexDirection: 'column' }}>
      
      {/* HEADER TOOLBAR */}
      <div style={{ height: '60px', background: '#fff', borderBottom: '1px solid #ddd', display: 'flex', alignItems: 'center', padding: '0 20px', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => navigate('/admin/products')} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18 }}><FaArrowLeft /></button>
          <h3 style={{ margin: 0 }}>Product Builder: <span style={{color:'#666', fontSize:14}}>#{productId}</span></h3>
        </div>
        <button onClick={saveLayout} disabled={loading} style={{ background: '#0050b8', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          <FaSave /> {loading ? "Đang lưu..." : "Lưu Trang"}
        </button>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* 1. LEFT: TOOLBOX (250px) */}
        <div style={{ width: '250px', background: '#f8f9fa', borderRight: '1px solid #ddd', padding: '20px', overflowY: 'auto' }}>
          <h4 style={{ textTransform: 'uppercase', fontSize: 12, color: '#888', marginBottom: 15 }}>Thư viện Blocks</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {Object.keys(BLOCK_TYPES).map(type => (
              <button 
                key={type} 
                onClick={() => addBlock(type)}
                style={{ 
                    padding: '15px', background: '#fff', border: '1px solid #e2e8f0', 
                    borderRadius: '8px', cursor: 'pointer', textAlign: 'left',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)', transition: 'transform 0.1s'
                }}
              >
                <div style={{display:'flex', alignItems:'center', gap: 10, fontWeight: 'bold', color:'#333'}}>
                    <FaPlus size={12}/> {BLOCK_TYPES[type].label}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 2. CENTER: CANVAS (Flex 1) */}
        <div id="canvas-area" style={{ flex: 1, background: '#e5e5e5', overflowY: 'auto', padding: '40px' }} onClick={() => setSelectedBlockId(null)}>
          <div style={{ maxWidth: '1200px', minHeight: '800px', margin: '0 auto', background: '#fff', boxShadow: '0 0 20px rgba(0,0,0,0.1)', position: 'relative' }}>
            
            {blocks.length === 0 && (
                <div style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'400px', color:'#999'}}>
                    <FaLayerGroup size={40} style={{marginBottom:10, opacity:0.5}}/>
                    <p>Trang trắng. Chọn block bên trái để thêm vào.</p>
                </div>
            )}

            {blocks.map((block, index) => {
              const Component = BLOCK_COMPONENTS[block.type];
              const isSelected = selectedBlockId === block.id;

              return (
                <div 
                    key={block.id} 
                    onClick={(e) => { e.stopPropagation(); setSelectedBlockId(block.id); }}
                    style={{ 
                        position: 'relative', 
                        border: isSelected ? '2px solid #0050b8' : '2px solid transparent',
                        cursor: 'pointer' 
                    }}
                >
                  {/* Action Bar (Only Show when Selected or Hover) */}
                  {isSelected && (
                    <div style={{ position: 'absolute', right: 0, top: -30, background: '#0050b8', display: 'flex', borderRadius: '4px 4px 0 0', overflow: 'hidden', zIndex: 10 }}>
                        <button onClick={(e) => {e.stopPropagation(); moveBlock(index, 'up')}} style={{...actionBtnStyle}} title="Lên"><FaArrowUp/></button>
                        <button onClick={(e) => {e.stopPropagation(); moveBlock(index, 'down')}} style={{...actionBtnStyle}} title="Xuống"><FaArrowDown/></button>
                        <button onClick={(e) => {e.stopPropagation(); deleteBlock(block.id)}} style={{...actionBtnStyle, background:'#ef4444'}} title="Xóa"><FaTrash/></button>
                    </div>
                  )}
                  
                  {/* Render Nội dung Block */}
                  <div style={{pointerEvents: 'none'}}> {/* Tắt tương tác bên trong để dễ click chọn block */}
                    {Component ? <Component data={block.data} /> : <div>Unknown Block</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. RIGHT: PROPERTIES (300px) */}
        <div style={{ width: '300px', background: '#fff', borderLeft: '1px solid #ddd', overflowY: 'auto' }}>
            {renderPropertiesPanel()}
        </div>

      </div>

      {/* CSS Nhúng cho nhanh */}
      <style>{`
        .prop-input { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; margin-bottom: 15px; display: block; box-sizing: border-box; }
        .prop-input-sm { width: 100%; padding: 6px; border: 1px solid #ddd; border-radius: 4px; margin-bottom: 5px; box-sizing: border-box; font-size: 13px; }
        label { display: block; font-size: 12px; font-weight: bold; margin-bottom: 5px; color: #555; text-transform: uppercase; }
        .form-stack { display: flex; flexDirection: column; }
      `}</style>
    </div>
  );
}

const actionBtnStyle = {
    border: 'none', background: 'transparent', color: 'white', 
    padding: '6px 10px', cursor: 'pointer', fontSize: '12px'
};