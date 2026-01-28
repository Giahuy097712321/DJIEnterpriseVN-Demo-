import React, { useState, useRef } from "react";
import { FaImage } from "react-icons/fa";
import "./banner.css";

const AddBanner = () => {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    link: "",
    image: null
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "image") {
      const file = files[0];
      setFormData({ ...formData, image: file });

      if (file) {
        setPreview(URL.createObjectURL(file));
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Banner data:", formData);

    setFormData({ name: "", link: "", image: null });
    setPreview(null);
  };

  return (
    <form className="banner-form" onSubmit={handleSubmit}>
      <h3>Thêm Banner</h3>

      <div className="form-group">
        <label>Tên banner</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Nhập tên banner"
          required
        />
      </div>

      <div className="form-group">
        <label>Link liên kết Banner</label>
        <input
          type="text"
          name="link"
          value={formData.link}
          onChange={handleChange}
          placeholder="https://example.com"
          required
        />
      </div>

      {/* IMAGE UPLOAD */}
      <div className="form-group">
        <label>Ảnh banner</label>

        <div
          className="image-upload-box"
          onClick={() => fileRef.current.click()}
        >
          {preview ? (
            <img src={preview} alt="Preview" className="preview-img" />
          ) : (
            <>
              <FaImage size={40} />
              <span>Chọn ảnh banner</span>
            </>
          )}
        </div>

        <input
          type="file"
          name="image"
          accept="image/*"
          ref={fileRef}
          onChange={handleChange}
          hidden
          required
        />
      </div>

      <button type="submit" className="btn-primary">
        Lưu banner
      </button>
    </form>
  );
};

export default AddBanner;
