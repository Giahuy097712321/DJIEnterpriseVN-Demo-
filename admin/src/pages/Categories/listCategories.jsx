import React from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import "./listCategories.css";

const mockCategories = [
  { id: 1, name: "An ninh công cộng", level: 1, parent: "-" },
  { id: 2, name: "Thực thi pháp luật", level: 1, parent: "-" },
  { id: 3, name: "Giám sát đô thị", level: 2, parent: "An ninh công cộng" },
  { id: 4, name: "Điều tra hình sự", level: 2, parent: "Thực thi pháp luật" },
  { id: 5, name: "Nhận thức tình huống", level: 3, parent: "Điều tra hình sự" },
  { id: 6, name: "Ứng phó ban đầu", level: 3, parent: "Điều tra hình sự" },
  { id: 7, name: "AI phân tích video", level: 4, parent: "Nhận thức tình huống" }
];

const ListCategories = () => {
  return (
    <div className="category-list">
      <h3>Danh Sách Tất Cả Danh Mục</h3>

      <table className="category-table">
        <thead>
          <tr>
            <th>Tên danh mục</th>
            <th style={{ width: 90 }}>Level</th>
            <th>Danh mục cha</th>
          </tr>
        </thead>

        <tbody>
          {mockCategories.map(item => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td style={{ textAlign: "center" }}>
                <span className={`level-badge level-${item.level}`}>
                  LV {item.level}
                </span>
              </td>
              <td>{item.parent}</td>
              
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ListCategories;
