import React, { useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import "./2ndCateroires.css";

const mockParentCategories = [
  { id: 1, name: "An ninh công cộng" },
  { id: 2, name: "Thực thi pháp luật" },
  { id: 3, name: "Quản lý đô thị" }
];

const mockLevel2Categories = [
  {
    id: 1,
    name: "Giám sát đô thị",
    slug: "giam-sat-do-thi",
    parentName: "An ninh công cộng"
  },
  {
    id: 2,
    name: "Điều tra hình sự",
    slug: "dieu-tra-hinh-su",
    parentName: "Thực thi pháp luật"
  }
];

const ListCategoriesLevel2 = () => {
  const [categories, setCategories] = useState(mockLevel2Categories);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    parentId: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const parent = mockParentCategories.find(
      (p) => p.id === Number(formData.parentId)
    );

    const newCategory = {
      id: Date.now(),
      name: formData.name,
      slug: formData.slug,
      parentName: parent?.name || ""
    };

    setCategories([...categories, newCategory]);

    setFormData({
      name: "",
      slug: "",
      parentId: ""
    });
  };

  return (
    <div className="category-wrapper">
      {/* ===== LIST ===== */}
      <div className="category-list">
        <h3>Danh Sách Danh Mục Cấp 2 (Chưa có API)</h3>

        <table className="category-table">
          <thead>
            <tr>
              <th>Tên danh mục</th>
              <th>Slug</th>
              <th>Danh mục cha</th>
              <th style={{ width: 120, textAlign: "center" }}>Tuỳ chỉnh</th>
            </tr>
          </thead>

          <tbody>
            {categories.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.slug}</td>
                <td>{item.parentName}</td>
                <td className="actions">
                  <button className="icon-btn edit">
                    <FiEdit />
                  </button>
                  <button
                    className="icon-btn delete"
                    onClick={() =>
                      setCategories(categories.filter((c) => c.id !== item.id))
                    }
                  >
                    <FiTrash2 />
                  </button>
                </td>
              </tr>
            ))}

            {categories.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>
                  Chưa có danh mục
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ===== FORM ===== */}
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
          Thêm danh mục
        </button>
      </form>
    </div>
  );
};

export default ListCategoriesLevel2;
