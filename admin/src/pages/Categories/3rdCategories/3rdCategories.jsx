import React, { useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";

// ===== MOCK DATA =====
const mockLevel3Categories = [
  {
    id: 1,
    name: "Nhận thức tình huống",
    slug: "nhan-thuc-tinh-huong",
    parentName: "Điều tra hình sự",
  },
  {
    id: 2,
    name: "Ứng phó ban đầu",
    slug: "ung-pho-ban-dau",
    parentName: "Điều tra hình sự",
  },
  {
    id: 3,
    name: "Phân tích dữ liệu",
    slug: "phan-tich-du-lieu",
    parentName: "Giám sát đô thị",
  },
];

const mockParentCategoriesLv2 = [
  { id: 1, name: "Điều tra hình sự" },
  { id: 2, name: "Giám sát đô thị" },
  { id: 3, name: "An ninh mạng" },
];

const ListCategoriesLevel3 = () => {
  const [categories, setCategories] = useState(mockLevel3Categories);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    parentId: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const parent = mockParentCategoriesLv2.find(
      (p) => p.id === Number(formData.parentId)
    );

    const newItem = {
      id: Date.now(),
      name: formData.name,
      slug: formData.slug,
      parentName: parent?.name || "",
    };

    setCategories([...categories, newItem]);

    setFormData({
      name: "",
      slug: "",
      parentId: "",
    });
  };

  return (
    <div className="category-wrapper">
      {/* ===== LEFT: LIST ===== */}
      <div className="category-list">
        <h3>Danh Sách Danh Mục Cấp 3 (Chưa có API)</h3>

        <table className="category-table">
          <thead>
            <tr>
              <th>Tên danh mục</th>
              <th>Slug</th>
              <th>Danh mục cha (Cấp 2)</th>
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
                  <button className="icon-btn delete">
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

      {/* ===== RIGHT: FORM ===== */}
      <div className="category-form">
        <h3>Thêm Danh Mục Cấp 3</h3>

        <form onSubmit={handleSubmit}>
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
            <label>Danh mục cha (Cấp 2)</label>
            <select
              name="parentId"
              value={formData.parentId}
              onChange={handleChange}
              required
            >
              <option value="">-- Chọn danh mục --</option>
              {mockParentCategoriesLv2.map((item) => (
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
      </div>
    </div>
  );
};

export default ListCategoriesLevel3;
