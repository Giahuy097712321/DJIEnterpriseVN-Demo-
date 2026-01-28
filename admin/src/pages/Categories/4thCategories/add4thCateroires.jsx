import React, { useState } from "react";
import "./4thCateroires.css"; 

const mockParentCategoriesLv3 = [
  { id: 1, name: "Nhận thức tình huống" },
  { id: 2, name: "Ứng phó ban đầu" },
  { id: 3, name: "Phân tích dữ liệu" }
];

const AddCategoryLevel4 = () => {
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

    console.log("Submit category level 4:", formData);

    setFormData({
      name: "",
      slug: "",
      parentId: ""
    });
  };

  return (
    <form className="category-form" onSubmit={handleSubmit}>
      <h3>Thêm Danh Mục Cấp 4</h3>

      <div className="form-group">
        <label>Tên danh mục</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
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
          required
        />
      </div>

      <div className="form-group">
        <label>Danh mục cha (Cấp 3)</label>
        <select
          name="parentId"
          value={formData.parentId}
          onChange={handleChange}
          required
        >
          <option value="">-- Chọn danh mục --</option>
          {mockParentCategoriesLv3.map(item => (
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

export default AddCategoryLevel4;
