import React, { useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import "./1stCategories.css";

const FirstListCategories = () => {
  // Mock data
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

  const handleEdit = (item) => {
    console.log("EDIT:", item);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xoá?")) {
      setCategories(categories.filter(item => item.id !== id));
    }
  };

  return (
    <div className="category-list">
      <h3>Danh Sách Danh Mục Chính</h3>

      <table className="category-table">
        <thead>
          <tr>
            <th>Tên danh mục</th>
            <th>Slug</th>
            <th style={{ width: "120px", textAlign: "center" }}>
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
                <button
                  className="icon-btn edit"
                  onClick={() => handleEdit(item)}
                  title="Sửa"
                >
                  <FiEdit />
                </button>

                <button
                  className="icon-btn delete"
                  onClick={() => handleDelete(item.id)}
                  title="Xoá"
                >
                  <FiTrash2 />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FirstListCategories;
