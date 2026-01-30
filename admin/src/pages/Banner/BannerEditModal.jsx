import React, { useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";
import "./banner-edit-modal.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const BannerEditModal = ({ open, onClose, banner, onUpdated }) => {
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (banner) setFormData({ ...banner });
  }, [banner]);

  if (!open || !formData) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(
        `${API_URL}/api/banners/${banner.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        }
      );

      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      onUpdated(data.data);
      onClose();
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>
          <FaTimes />
        </button>

        <h3>Chỉnh sửa Banner</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Key</label>
            <input
              type="text"
              name="key"
              value={formData.key}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Link Liên Kết Banner</label>
            <input
              type="text"
              name="bannerLink"
              value={formData.bannerLink || ""}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Ảnh Banner</label>
            <input
              type="text"
              name="bgImage"
              value={formData.bgImage}
              onChange={handleChange}
            />
            <img src={formData.bgImage} className="preview-img" />
          </div>

          <div className="form-group">
            <label>Tên Nút Chính</label>
            <input
              type="text"
              name="primaryButtonText"
              value={formData.primaryButtonText}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Link Liên Kết Nút Chính</label>
            <input
              type="text"
              name="primaryButtonLink"
              value={formData.primaryButtonLink || ""}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Tên Nút Phụ</label>
            <input
              type="text"
              name="secondaryButtonText"
              value={formData.secondaryButtonText}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Link Liên Kết Nút Phụ</label>
            <input
              type="text"
              name="secondaryButtonLink"
              value={formData.secondaryButtonLink || ""}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Thứ tự hiển thị</label>
            <input
              type="number"
              name="order"
              value={formData.order}
              onChange={handleChange}
            />
          </div>

          <div className="form-group checkbox">
            <label>
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              /> Hiển thị banner
            </label>
          </div>

          <button className="btn-primary" disabled={loading}>
            {loading ? "Đang lưu..." : "Cập nhật"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BannerEditModal;
