import React from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import "../listCategories.css";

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
  },
  {
    id: 3,
    name: "An ninh mạng",
    slug: "an-ninh-mang",
    parentName: "An ninh công cộng"
  }
];

const ListCategoriesLevel2 = () => {
  return (
    <div className="category-list">
      <h3>Danh Sách Danh Mục Cấp 2</h3>

      <table className="category-table">
        <thead>
          <tr>
            <th>Tên danh mục</th>
            <th>Slug</th>
            <th>Danh mục cha (Cấp 1)</th>
            <th style={{ width: 120, textAlign: "center" }}>Tuỳ chỉnh</th>
          </tr>
        </thead>

        <tbody>
          {mockLevel2Categories.map(item => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>{item.slug}</td>
              <td>{item.parentName}</td>
              <td className="actions">
                <button className="icon-btn edit" title="Sửa">
                  <FiEdit />
                </button>
                <button className="icon-btn delete" title="Xoá">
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

export default ListCategoriesLevel2;
