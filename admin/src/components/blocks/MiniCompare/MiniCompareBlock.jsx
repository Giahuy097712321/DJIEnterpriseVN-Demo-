import React, { useState, useRef } from "react";
import { FaTrash, FaCloudUploadAlt, FaPlus, FaImage } from "react-icons/fa";
import "./MiniCompareBlock.css";

const MiniCompareBlock = ({ section, index, onUpdate, onDelete }) => {
  const fileInputRef = useRef(null);
  const [uploadColIdx, setUploadColIdx] = useState(null);

  const columns = section.columns || [];

  const handleAddColumn = () => {
    const newCol = {
      id: Date.now(),
      title: "TÊN PHIÊN BẢN",
      titleColor: "#ffffff",
      image: "",
      specs: [{ id: Date.now() + 1, name: "Thông số 1", value: "Chi tiết..." }]
    };
    onUpdate(index, "columns", [...columns, newCol]);
  };

  const handleRemoveColumn = (colIdx) => {
    const newCols = columns.filter((_, i) => i !== colIdx);
    onUpdate(index, "columns", newCols);
  };

  const handleUpdateColumn = (colIdx, field, value) => {
    const newCols = [...columns];
    newCols[colIdx][field] = value;
    onUpdate(index, "columns", newCols);
  };

  // Các hàm cho Specs bên trong Column
  const handleAddSpec = (colIdx) => {
    const newCols = [...columns];
    newCols[colIdx].specs.push({ id: Date.now(), name: "Thông số mới", value: "Chi tiết..." });
    onUpdate(index, "columns", newCols);
  };

  const handleUpdateSpec = (colIdx, specIdx, field, value) => {
    const newCols = [...columns];
    newCols[colIdx].specs[specIdx][field] = value;
    onUpdate(index, "columns", newCols);
  };

  const handleRemoveSpec = (colIdx, specIdx) => {
    const newCols = [...columns];
    newCols[colIdx].specs = newCols[colIdx].specs.filter((_, i) => i !== specIdx);
    onUpdate(index, "columns", newCols);
  };

  // Upload ảnh
  const triggerUpload = (colIdx) => {
    setUploadColIdx(colIdx);
    fileInputRef.current.click();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      handleUpdateColumn(uploadColIdx, "image", reader.result);
      e.target.value = null;
      setUploadColIdx(null);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="pb-section-card feature-block">
      <input type="file" ref={fileInputRef} style={{ display: "none" }} onChange={handleFileUpload} accept="image/*" />

      <div className="pb-card-header" style={{ marginBottom: "20px" }}>
        <span className="pb-card-title">KHỐI #{index + 1}: MINI COMPARE (BẢNG SO SÁNH)</span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn"><FaTrash /> Xóa</button>
      </div>

      {/* --- CÀI ĐẶT CHUNG TÔNG NỀN --- */}
      <div className="fb-external-content" style={{ marginBottom: '30px', padding: '15px' }}>
        <label className="pb-label" style={{ color: '#0050b8' }}>MÀU NỀN CỦA TOÀN BỘ KHỐI (BACKGROUND)</label>
        <input
          className="pb-input"
          style={{ fontSize: '12px', margin: 0, color: '#333' }}
          value={section.bgColor || ""}
          onChange={(e) => onUpdate(index, "bgColor", e.target.value)}
          placeholder="Nhập mã HEX (VD: #000000) hoặc Gradient (VD: linear-gradient(180deg, #111, #000))"
        />
        <span style={{fontSize: '10px', color: '#64748b', marginTop: '5px', display: 'block'}}>
          * Bỏ trống hệ thống sẽ dùng màu đen mặc định.
        </span>
      </div>

      <div className="mc-columns-grid" style={{ gridTemplateColumns: `repeat(${columns.length || 1}, 1fr)` }}>
        {columns.map((col, cIdx) => (
          <div key={col.id} className="mc-column-card">
            <div className="mc-col-header">
              <strong style={{color: '#0050b8'}}>Cột so sánh #{cIdx + 1}</strong>
              <button onClick={() => handleRemoveColumn(cIdx)} className="fb-remove-btn"><FaTrash /></button>
            </div>

            {/* Ảnh đại diện */}
            <div className="mc-image-upload" onClick={() => triggerUpload(cIdx)}>
              {col.image ? <img src={col.image} alt="" /> : <div className="mc-empty-img"><FaImage size={24}/><span>Tải ảnh Drone</span></div>}
            </div>
            <input className="pb-input" style={{fontSize:'11px', marginBottom: '15px'}} value={col.image || ""} onChange={(e) => handleUpdateColumn(cIdx, "image", e.target.value)} placeholder="Hoặc dán link ảnh..." />

            {/* Tiêu đề & Màu sắc */}
            <label className="pb-label">TIÊU ĐỀ (TÊN PHIÊN BẢN)</label>
            <input className="pb-input" style={{ fontWeight: 'bold' }} value={col.title} onChange={(e) => handleUpdateColumn(cIdx, "title", e.target.value)} placeholder="VD: DJI MATRICE 4T..." />
            
            <label className="pb-label">MÀU CHỮ TIÊU ĐỀ (HỖ TRỢ GRADIENT)</label>
            <input className="pb-input" style={{ fontSize: '11px', color: '#e59934' }} value={col.titleColor} onChange={(e) => handleUpdateColumn(cIdx, "titleColor", e.target.value)} placeholder="VD: #ffffff hoặc linear-gradient(...)" />

            <hr style={{margin: '20px 0', borderTop: '1px dashed #cbd5e1'}} />

            {/* Danh sách thông số */}
            <label className="pb-label">DANH SÁCH THÔNG SỐ</label>
            <div className="mc-specs-list">
              {col.specs?.map((spec, sIdx) => (
                <div key={spec.id} className="mc-spec-item">
                  <div style={{display: 'flex', gap: '10px'}}>
                    <input className="pb-input" style={{ flex: 1, fontWeight: 'bold', margin: 0, padding: '6px' }} value={spec.name} onChange={(e) => handleUpdateSpec(cIdx, sIdx, "name", e.target.value)} placeholder="Tên thông số (VD: Camera)..." />
                    <button className="fb-remove-btn" onClick={() => handleRemoveSpec(cIdx, sIdx)}><FaTrash size={12}/></button>
                  </div>
                  <textarea className="pb-textarea" style={{ fontSize: '11px', margin: 0, padding: '6px', marginTop: '5px' }} rows="2" value={spec.value} onChange={(e) => handleUpdateSpec(cIdx, sIdx, "value", e.target.value)} placeholder="Chi tiết thông số..." />
                </div>
              ))}
            </div>
            <button className="fb-add-item-mini" onClick={() => handleAddSpec(cIdx)} style={{ minHeight: '40px', padding: '10px', marginTop: '10px' }}><FaPlus size={12}/> Thêm thông số</button>

          </div>
        ))}
      </div>
      
      {columns.length < 4 && (
        <button className="pb-upload-btn-block" onClick={handleAddColumn} style={{ marginTop: "20px", background: '#10b981' }}>
          <FaPlus /> Thêm Cột So Sánh Mới
        </button>
      )}
    </div>
  );
};

export default MiniCompareBlock;