import React from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import "../listCategories.css";

const mockLevel4Categories = [
  {
    id: 1,
    name: "AI phân tích video",
    slug: "ai-phan-tich-video",
    parentName: "Nhận thức tình huống"
  },
  {
    id: 2,
    name: "Phát hiện hành vi",
    slug: "phat-hien-hanh-vi",
    parentName: "Nhận thức tình huống"
  },
  {
    id: 3,
    name: "Phân tích khuôn mặt",
    slug: "phan-tich-khuon-mat",
    parentName: "Ứng phó ban đầu"
  }
];

const ListCategoriesLevel4 = () => {
  return (
    <div className="category-list">
      <h3>Danh Sách Danh Mục Cấp 4</h3>

      <table className="category-table">
        <thead>
          <tr>
            <th>Tên danh mục</th>
            <th>Slug</th>
            <th>Danh mục cha (Cấp 3)</th>
            <th style={{ width: 120, textAlign: "center" }}>Tuỳ chỉnh</th>
          </tr>
        </thead>

        <tbody>
          {mockLevel4Categories.map(item => (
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
        </tbody>
      </table>
    </div>
  );
};

export default ListCategoriesLevel4;
