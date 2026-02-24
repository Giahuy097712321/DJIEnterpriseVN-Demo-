import React, { useState, useRef } from "react";
import { FaTrash, FaCloudUploadAlt, FaPlus, FaImage } from "react-icons/fa";
import "./IndexBlock.css";

const getYTId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};
const getType = (url) => {
  if (!url) return "none";
  if (url.match(/\.(mp4|webm|ogg|mov)($|\?)/i) || url.startsWith("data:video"))
    return "video";
  if (url.match(/(youtube\.com|youtu\.be)/i)) return "youtube";
  return "image";
};

const IndexBlock = ({ section, index, onUpdate, onDelete, allSections }) => {
  const fileInputRef = useRef(null);
  const [uploadIndex, setUploadIndex] = useState(null);

  const items = section.items || [];
  const availableGroups = allSections.filter((s) => s.type === "group");

  const addItem = () => {
    const newItems = [...items];
    newItems.push({
      id: Date.now(),
      title: "Tên mục lục mới",
      image: "",
      targetId: "",
      width: "3", // Mặc định 50%
    });
    onUpdate(index, "items", newItems);
  };

  const updateItem = (itemIndex, field, val) => {
    const newItems = [...items];
    newItems[itemIndex][field] = val;
    onUpdate(index, "items", newItems);
  };

  const removeItem = (itemIndex) => {
    const newItems = items.filter((_, i) => i !== itemIndex);
    onUpdate(index, "items", newItems);
  };

  const triggerUpload = (itemIndex) => {
    setUploadIndex(itemIndex);
    fileInputRef.current.click();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      updateItem(uploadIndex, "image", reader.result);
      e.target.value = null;
      setUploadIndex(null);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="pb-section-card index-block">
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileUpload}
        accept="image/*,video/*"
      />

      <div className="pb-card-header">
        <span className="pb-card-title">
          KHỐI #{index + 1}: MỤC LỤC ĐIỀU HƯỚNG (INDEX GRID)
        </span>
        <button onClick={() => onDelete(index)} className="pb-delete-btn">
          <FaTrash /> Xóa
        </button>
      </div>

      <div className="ib-items-grid">
        {items.map((item, i) => {
          const mType = getType(item.image);
          const yId = mType === "youtube" ? getYTId(item.image) : null;

          return (
            <div key={item.id} className="ib-item-card">
              <div className="ib-item-header">
                <strong>Thẻ #{i + 1}</strong>
                <button className="ib-remove-btn" onClick={() => removeItem(i)}>
                  <FaTrash size={12} /> Xóa
                </button>
              </div>

              <div className="ib-item-body">
                {/* Dòng 1: Tiêu đề */}
                <div className="ib-form-group">
                  <label className="ib-label">TIÊU ĐỀ THẺ</label>
                  <input
                    className="ib-input"
                    value={item.title}
                    onChange={(e) => updateItem(i, "title", e.target.value)}
                    placeholder="VD: Safe and Reliable Flight"
                  />
                </div>

                {/* Dòng 2: Nhóm & Độ rộng */}
                <div className="ib-row">
                  <div className="ib-col">
                    <label className="ib-label">CUỘN TỚI NHÓM NÀO?</label>
                    <select
                      className="ib-select"
                      value={item.targetId}
                      onChange={(e) =>
                        updateItem(i, "targetId", e.target.value)
                      }
                    >
                      <option value="">-- Chọn một nhóm --</option>
                      {availableGroups.map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="ib-col">
                    <label className="ib-label">ĐỘ RỘNG (GIAO DIỆN PC)</label>
                    <select
                      className="ib-select"
                      value={item.width || "3"}
                      onChange={(e) => updateItem(i, "width", e.target.value)}
                    >
                      <option value="6">100% (Tràn 1 hàng)</option>
                      <option value="4">66% (Hai phần ba ngang)</option>
                      <option value="3">50% (Một nửa ngang)</option>
                      <option value="2">33% (Một phần ba ngang)</option>
                    </select>
                  </div>
                </div>

                {/* Dòng 3: Upload Ảnh/Video */}
                <div className="ib-image-upload-area">
                  <div className="ib-thumb-preview">
                    {mType === "video" && <video src={item.image} />}
                    {mType === "youtube" && yId && (
                      <img
                        src={`https://img.youtube.com/vi/${yId}/hqdefault.jpg`}
                        alt=""
                      />
                    )}
                    {mType === "image" && item.image && (
                      <img src={item.image} alt="" />
                    )}
                    {mType === "none" && <FaImage color="#cbd5e1" size={24} />}
                  </div>
                  <div className="ib-upload-controls">
                    <button
                      className="ib-btn-upload"
                      onClick={() => triggerUpload(i)}
                    >
                      <FaCloudUploadAlt size={14} /> Tải file Media (Nền)
                    </button>
                    <input
                      className="ib-input-url"
                      value={item.image || ""}
                      onChange={(e) => updateItem(i, "image", e.target.value)}
                      placeholder="Hoặc dán link Video (mp4), YouTube, Ảnh..."
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <button onClick={addItem} className="ib-add-btn">
        <FaPlus /> Thêm Thẻ Mục Lục
      </button>
    </div>
  );
};

export default IndexBlock;
