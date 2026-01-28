import React, { useState } from "react";
import "./2ndCateroires.css";

const mockParentCategories = [
  { id: 1, name: "An ninh công cộng" },
  { id: 2, name: "Thực thi pháp luật" },
  { id: 3, name: "Quản lý đô thị" }
];

const AddCategoryLevel2 = () => {
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    parentId: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Submit category level 2:", formData);

    // reset form
    setFormData({
      name: "",
      slug: "",
      parentId: ""
    });
  };

  return (
    <form className="category-form" onSubmit={handleSubmit}>
      <h3>Thêm Danh Mục Cấp 2</h3>

      <div className="form-group">
        <label>Tên danh mục</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Nhập tên danh mục"
          required
        />
      </div>

      <div className="form-group">
        <label>Slug</label>
        <input
          type="text"
          name="slug"
          value={formData.slug}
          onChange={handleChange}
          placeholder="vi-du-slug"
          required
        />
      </div>

      <div className="form-group">
        <label>Danh mục cha (Cấp 1)</label>
        <select
          name="parentId"
          value={formData.parentId}
          onChange={handleChange}
          required
        >
          <option value="">-- Chọn danh mục --</option>
          {mockParentCategories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className="btn-primary">
        Thêm Danh Mục
      </button>
    </form>
  );
};

export default AddCategoryLevel2;
