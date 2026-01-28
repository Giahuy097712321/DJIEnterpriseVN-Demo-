import React from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import "../listCategories.css";

const mockLevel3Categories = [
  {
    id: 1,
    name: "Nhận thức tình huống",
    slug: "nhan-thuc-tinh-huong",
    parentName: "Điều tra hình sự"
  },
  {
    id: 2,
    name: "Ứng phó ban đầu",
    slug: "ung-pho-ban-dau",
    parentName: "Điều tra hình sự"
  },
  {
    id: 3,
    name: "Phân tích dữ liệu",
    slug: "phan-tich-du-lieu",
    parentName: "Giám sát đô thị"
  }
];

const ListCategoriesLevel3 = () => {
  return (
    <div className="category-list">
      <h3>Danh Sách Danh Mục Cấp 3</h3>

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
          {mockLevel3Categories.map(item => (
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

export default ListCategoriesLevel3;
