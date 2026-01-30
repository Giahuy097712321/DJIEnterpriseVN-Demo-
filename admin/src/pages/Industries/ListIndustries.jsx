import { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "./ListIndustries.css";

const API_URL = "http://localhost:5000";

/**
 * HÀM LÀM PHẲNG DỮ LIỆU CÂY → LIST
 */
const flattenForList = (nodes, level = 0) => {
  let result = [];
  if (!Array.isArray(nodes)) return result;

  nodes.forEach((node) => {
    const displayName = node.name || node.title || node.label || "Không tên";

    let displayPath = node.slug || "";
    if (!displayPath && node.footerLink) {
      displayPath =
        typeof node.footerLink === "string"
          ? node.footerLink
          : node.footerLink.path;
    }

    result.push({
      id: node.id,
      name: displayName,
      level,
      path: displayPath,
      image: node.image || "",
      original: node,
    });

    const children = node.content || node.items || node.children || [];
    if (children.length > 0) {
      result = [...result, ...flattenForList(children, level + 1)];
    }
  });

  return result;
};

const ListIndustries = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  /**
   * LOAD DATA
   */
  useEffect(() => {
    fetch(`${API_URL}/api/industries`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setData(flattenForList(res.data));
        } else {
          toast.error("Không tải được danh sách lĩnh vực");
        }
        setLoading(false);
      })
      .catch(() => {
        toast.error("Lỗi kết nối server");
        setLoading(false);
      });
  }, []);

  /**
   * DELETE HANDLER (DÙNG TOAST)
   */
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Bạn có chắc muốn xóa mục này?\nKhông thể xóa nếu còn danh mục con."
    );

    if (!confirmed) return;

    try {
      const res = await fetch(
        `${API_URL}/api/industries/delete/${id}`,
        {
          method: "DELETE",
        }
      );

      const result = await res.json();

      if (!result.success) {
        toast.error(result.message || "Xóa thất bại");
        return;
      }

      // Cập nhật UI không reload
      setData((prev) => prev.filter((item) => item.id !== id));

      toast.success("Xóa thành công");
    } catch (err) {
      toast.error("Lỗi server khi xóa");
    }
  };

  return (
    <div className="list-industries-container">
      <div className="list-header">
        <h2 className="list-title">Danh Sách Lĩnh Vực</h2>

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
                  <tr
                    key={item.id}
                    className={
                      item.level === 0
                        ? "row-level-0"
                        : "row-level-other"
                    }
                  >
                    {/* TÊN */}
                    <td>
                      <div
                        className="name-cell-content"
                        style={{ marginLeft: `${item.level * 30}px` }}
                      >
                        {item.level > 0 && (
                          <span className="tree-prefix">└──</span>
                        )}
                        <span
                          className={
                            item.level === 0
                              ? "font-bold"
                              : "font-normal"
                          }
                        >
                          {item.name}
                        </span>
                      </div>
                    </td>

                    {/* SLUG */}
                    <td>
                      <span className="slug-text">
                        {item.path || "---"}
                      </span>
                    </td>

                    {/* LEVEL */}
                    <td>
                      <span
                        className="level-badge"
                        style={{
                          backgroundColor:
                            item.level === 0
                              ? "#007bff"
                              : item.level === 1
                              ? "#17a2b8"
                              : "#6c757d",
                        }}
                      >
                        Level {item.level + 1}
                      </span>
                    </td>

                    {/* ACTION */}
                    <td className="action-cell">
                      <Link to={`/`}>
                        <button
                          title="Sửa"
                          className="btn-icon btn-edit"
                        >
                          <FaEdit size={18} />
                        </button>
                      </Link>

                      <button
                        title="Xóa"
                        className="btn-icon btn-delete"
                        onClick={() => handleDelete(item.id)}
                      >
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
