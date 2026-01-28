import React, { useState } from "react";
import "./1stCategories.css";

const Add1stCategories = () => {
  const [form, setForm] = useState({
    name: "",
    slug: "",
    order: 0,
    isActive: true
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Tên danh mục không được để trống");
      return;
    }

    // Giả lập dữ liệu gửi backend
    const payload = {
      name: form.name,
      slug: form.slug,
      order_index: form.order,
      level: 1,
      parent_id: null,
      is_active: form.isActive
    };

    console.log("DATA SUBMIT:", payload);

    // reset form
    setForm({
      name: "",
      slug: "",
      order: 0,
      isActive: true
    });
    setError("");
  };

  return (
    <form className="category-form" onSubmit={handleSubmit}>
      <h3>Thêm Danh Mục Chính ( Hiện Trên Thanh Nav )</h3>

      {error && <p className="error">{error}</p>}

      <div className="form-group">
        <label>Tên danh mục *</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Ví dụ: An ninh công cộng"
        />
      </div>

      <div className="form-group">
        <label>Slug</label>
        <input
          type="text"
          name="slug"
          value={form.slug}
          onChange={handleChange}
          placeholder="an-ninh-cong-cong"
        />
      </div>

      <div className="form-group">
        <label>Thứ tự hiển thị</label>
        <input
          type="number"
          name="order"
          value={form.order}
          onChange={handleChange}
        />
      </div>

      {/* hidden fixed values */}
      <input type="hidden" value="1" />
      <input type="hidden" value="null" />

      <button type="submit" className="btn-primary">
        Thêm danh mục
      </button>
    </form>
  );
};

export default Add1stCategories;
