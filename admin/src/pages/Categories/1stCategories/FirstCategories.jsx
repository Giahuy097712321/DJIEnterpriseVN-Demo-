import React, { useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import "./1stCategories.css";

const FirstCategories = () => {
  const [categories, setCategories] = useState([
    {
      id: 1,
      name: "An ninh công cộng",
      slug: "an-ninh-cong-cong"
    },
    {
      id: 2,
      name: "Thực thi pháp luật",
      slug: "thuc-thi-phap-luat"
    }
  ]);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    order: 0,
    isActive: true
  });

  const [error, setError] = useState("");

  const handleDelete = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xoá?")) {
      setCategories(categories.filter(item => item.id !== id));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Tên danh mục không được để trống");
      return;
    }

    const newItem = {
      id: Date.now(),
      name: form.name,
      slug: form.slug || form.name.toLowerCase().replace(/\s+/g, "-")
    };

    setCategories([...categories, newItem]);
    setForm({ name: "", slug: "", order: 0, isActive: true });
    setError("");
  };

  return (
    <div className="category-wrapper">
      {/* LEFT */}
      <div className="category-list">
        <h3>Danh Sách Danh Mục Chính (Chưa có API)</h3>

        <table className="category-table">
          <thead>
            <tr>
              <th>Tên danh mục</th>
              <th>Slug</th>
              <th style={{ width: 120, textAlign: "center" }}>
                Tuỳ chỉnh
              </th>
            </tr>
          </thead>

          <tbody>
            {categories.length === 0 && (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>
                  Chưa có danh mục
                </td>
              </tr>
            )}

            {categories.map(item => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.slug}</td>
                <td className="actions">
                  <button className="icon-btn edit">
                    <FiEdit />
                  </button>
                  <button
                    className="icon-btn delete"
                    onClick={() => handleDelete(item.id)}
                  >
                    <FiTrash2 />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* RIGHT */}
      <div className="category-form">
        <h3>Thêm Danh Mục Chính</h3>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Tên danh mục *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="An ninh công cộng"
            />
          </div>

          <div className="form-group">
            <label>Slug</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) =>
                setForm({ ...form, slug: e.target.value })
              }
              placeholder="an-ninh-cong-cong"
            />
          </div>

          <div className="form-group">
            <label>Thứ tự ( demo )</label>
            <input
              type="number"
              value={form.order}
              onChange={(e) =>
                setForm({ ...form, order: e.target.value })
              }
            />
          </div>

          <button type="submit" className="btn-primary">
            Thêm Danh Mục
          </button>
        </form>
      </div>
    </div>
  );
};

export default FirstCategories;
