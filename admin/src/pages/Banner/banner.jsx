import React, { useState, useRef } from "react";
import { FaImage } from "react-icons/fa";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Tutorial from "../../assets/tutorial.png";

import "./banner.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AddBanner = () => {
  const navigate = useNavigate();
  const bgRef = useRef(null);

  const [bgType, setBgType] = useState("upload");
  const [bgPreview, setBgPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    key: "",
    bannerLink: "",
    bgImage: "",
    primaryButtonText: "Xem Video",
    primaryButtonLink: "",
    secondaryButtonText: "Tìm hiểu thêm",
    secondaryButtonLink: "",
    order: 0,
    isActive: true
  });

  // ================= HANDLE CHANGE =================
  const handleChange = (e) => {
    const { name, value, files, type, checked } = e.target;

    // upload file
    if (files?.[0]) {
      const previewUrl = URL.createObjectURL(files[0]);
      setBgPreview(previewUrl);
      setFormData({ ...formData, bgImage: previewUrl });
      return;
    }

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });

    if (name === "bgImage") setBgPreview(value);
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/banners`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || "Thêm banner thất bại");
      }

      toast.success("Thêm banner thành công");

      // đợi toast hiện rồi chuyển trang
      setTimeout(() => {
        navigate("/banner");
      }, 1200);
    } catch (err) {
      toast.error("Lỗi" + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="banner-form" onSubmit={handleSubmit}>
      <h3>Thêm Banner ( Sau này chỉnh sửa cách chọn ảnh lại-  hiện tại chỉ thêm được bằng link )</h3>

      {/* NAME */}
      <div className="form-group">
        <label>Tên Banner</label>
        <input
          type="text"
          name="key"
          value={formData.key}
          onChange={handleChange}
          required
        />
      </div>

      {/* LINK */}
      <div className="form-group">
        <label>Link Liên Kết Banner</label>
        <input
          type="text"
          name="bannerLink"
          value={formData.bannerLink}
          onChange={handleChange}
        />
      </div>

      {/* IMAGE */}
      <div className="form-group">
        <label>Ảnh Banner</label>

        <label className="checkbox-inline">
          <input
            type="checkbox"
            checked={bgType === "link"}
            onChange={(e) => {
              const isLink = e.target.checked;
              setBgType(isLink ? "link" : "upload");
              setBgPreview(null);
              setFormData({ ...formData, bgImage: "" });
            }}
          />
          Dùng link ảnh
        </label>

        {bgType === "upload" ? (
          <>
            <div
              className="image-upload-box"
              onClick={() => bgRef.current.click()}
            >
              {bgPreview ? (
                <img src={bgPreview} className="preview-img" />
              ) : (
                <>
                  <FaImage size={36} />
                  <span>Chọn ảnh banner</span>
                </>
              )}
            </div>

            <input
              type="file"
              hidden
              ref={bgRef}
              name="bgImage"
              accept="image/*"
              onChange={handleChange}
            />
          </>
        ) : (
          <input
            type="text"
            name="bgImage"
            value={formData.bgImage}
            onChange={handleChange}
            placeholder="https://example.com/banner.jpg"
          />
        )}
      </div>

      {/* BUTTONS */}
      <div className="form-group">
        <label>Tên nút chính</label>
        <input
          type="text"
          name="primaryButtonText"
          value={formData.primaryButtonText}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label>Link nút chính</label>
        <input
          type="text"
          name="primaryButtonLink"
          value={formData.primaryButtonLink}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label>Tên nút phụ</label>
        <input
          type="text"
          name="secondaryButtonText"
          value={formData.secondaryButtonText}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label>Link nút phụ</label>
        <input
          type="text"
          name="secondaryButtonLink"
          value={formData.secondaryButtonLink}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label>Nút Chính(bên trái) - Nút Phụ (bên phải)</label>
        <img src={Tutorial} alt="banner" style={{ width: 400 }} />
      </div>


      {/* ORDER */}
      <div className="form-group">
        <label>Thứ tự hiển thị</label>
        <input
          type="number"
          name="order"
          value={formData.order}
          onChange={handleChange}
        />
      </div>

      {/* ACTIVE */}
      <div className="form-group">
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
        {loading ? "Đang lưu..." : "Lưu banner"}
      </button>
    </form>
  );
};

export default AddBanner;
