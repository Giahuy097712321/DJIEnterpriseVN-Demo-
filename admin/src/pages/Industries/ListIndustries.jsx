import { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import { Link } from "react-router-dom";
import "./ListIndustries.css";

const API_URL = "http://localhost:5000";

// --- HÀM LÀM PHẲNG DỮ LIỆU CHO BẢNG ---
// Hàm này giúp biến cây thư mục (Cha -> Con -> Cháu) thành danh sách dọc để hiển thị Table
const flattenForList = (nodes, level = 0) => {
  let result = [];
  if (!Array.isArray(nodes)) return result;

  nodes.forEach(node => {
    // 1. Chuẩn hóa tên (vì API trả về nhiều tên khác nhau: name, title, label)
    const displayName = node.name || node.title || node.label || "Không tên";
    
    // 2. Chuẩn hóa đường dẫn (slug hoặc footerLink)
    let displayPath = node.slug || "";
    if (!displayPath && node.footerLink) {
        displayPath = typeof node.footerLink === 'string' ? node.footerLink : node.footerLink.path;
    }

    // 3. Thêm vào danh sách kết quả
    result.push({
      id: node.id,
      name: displayName,
      level: level, // Lưu lại cấp độ để thụt lề
      path: displayPath,
      image: node.image || "",
      original: node // Giữ lại data gốc nếu cần dùng
    });

    // 4. Tìm con (chấp nhận mọi key: content, items, children)
    const children = node.content || node.items || node.children || [];
    
    // 5. Đệ quy
    if (children.length > 0) {
      result = [...result, ...flattenForList(children, level + 1)];
    }
  });

  return result;
};

const ListIndustries = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/industries`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          // Xử lý dữ liệu ngay khi lấy về
          const flatList = flattenForList(res.data);
          setData(flatList);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi tải danh sách:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="list-industries-container">
      <div className="list-header">
        <h2 className="list-title">Danh Sách Lĩnh Vực</h2>
        
        {/* Nút thêm mới */}
        <Link to="/industries/add" className="btn-add-link">
            <button className="btn-add">
                <FaPlus /> Thêm Mới
            </button>
        </Link>
      </div>

      {loading ? (
        <p>Đang tải dữ liệu...</p>
      ) : (
        <div className="table-responsive">
            <table className="data-table">
            <thead>
                <tr>
                <th>Tên Lĩnh Vực / Nhóm / Ứng Dụng</th>
                <th>Đường dẫn (Slug)</th>
                <th>Cấp độ</th>
                <th style={{ textAlign: "center" }}>Hành động</th>
                </tr>
            </thead>
            <tbody>
                {data.length > 0 ? (
                data.map((item) => (
                    <tr key={item.id} className={item.level === 0 ? "row-level-0" : "row-level-other"}>
                    
                    {/* CỘT TÊN (Có thụt đầu dòng) */}
                    <td>
                        <div className="name-cell-content" style={{ marginLeft: `${item.level * 30}px` }}>
                            {item.level > 0 && <span className="tree-prefix">└──</span>}
                            <span className={item.level === 0 ? "font-bold" : "font-normal"}>
                                {item.name}
                            </span>
                        </div>
                    </td>

                    {/* CỘT ĐƯỜNG DẪN */}
                    <td>
                        <span className="slug-text">
                            {item.path || "---"}
                        </span>
                    </td>

                    {/* CỘT CẤP ĐỘ */}
                    <td>
                        <span style={{
                            backgroundColor: item.level === 0 ? "#007bff" : item.level === 1 ? "#17a2b8" : "#6c757d"
                        }} className="level-badge">
                            Level {item.level + 1}
                        </span>
                    </td>

                    {/* CỘT HÀNH ĐỘNG */}
                    <td className="action-cell">
                        <button title="Sửa" className="btn-icon btn-edit">
                            <FaEdit size={18} />
                        </button>
                        <button title="Xóa" className="btn-icon btn-delete">
                            <FaTrash size={18} />
                        </button>
                    </td>
                    </tr>
                ))
                ) : (
                <tr>
                    <td colSpan="4" className="empty-state">
                        Chưa có dữ liệu. Hãy bấm "Thêm Mới" để bắt đầu.
                    </td>
                </tr>
                )}
            </tbody>
            </table>
        </div>
      )}
    </div>
  );
};

export default ListIndustries;