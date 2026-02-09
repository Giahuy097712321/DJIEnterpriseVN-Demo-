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
  const [showEdit, setShowEdit] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [parentOptions, setParentOptions] = useState([]);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);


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
  const handleUpdate = async () => {
    try {
      const res = await fetch(
        `${API_URL}/api/industries/update/${editingItem.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editingItem),
        }
      );

      const result = await res.json();

      if (!result.success) {
        toast.error(result.message || "Cập nhật thất bại");
        return;
      }

      // ✅ toast hiện được
      toast.success("Cập nhật thành công");

      // ✅ update UI ngay, KHÔNG reload
      setData((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? {
              ...item,
              name: editingItem.name,
              path: editingItem.slug,
            }
            : item
        )
      );

      setShowEdit(false);

    } catch {
      toast.error("Lỗi server");
    }
  };


  const handleEdit = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/industries/${id}`);
      const result = await res.json();

      if (!result.success) return toast.error("Không tải được dữ liệu");

      setEditingItem(result.data);
      setShowEdit(true);
    } catch {
      toast.error("Lỗi server");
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
                <th style={{ textAlign: "center" }}>Tùy chỉnh</th>
              </tr>
            </thead>
            <tbody>
              {data.length > 0 ? (
                data.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`${item.level === 0 ? "row-level-0" : "row-level-other"
                      } ${selectedId === item.id ? "row-selected" : ""}`}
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

                      <button
                        title="Sửa"
                        className="btn-icon btn-edit"
                        onClick={() => handleEdit(item.id)}
                      >
                        <FaEdit size={18} />
                      </button>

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
      {showEdit && editingItem && (
        <div className="modal-overlay">
          <div className="modal-box big">
            <h3>Chỉnh sửa lĩnh vực</h3>

            {/* NAME */}
            <input
              placeholder="Tên"
              value={editingItem.name || ""}
              onChange={(e) =>
                setEditingItem({ ...editingItem, name: e.target.value })
              }
            />

            {/* SLUG */}
            <input
              placeholder="Slug"
              value={editingItem.slug || ""}
              onChange={(e) =>
                setEditingItem({ ...editingItem, slug: e.target.value })
              }
            />

            {/* PARENT */}
            <select
              value={editingItem.parentId || ""}
              onChange={(e) =>
                setEditingItem({
                  ...editingItem,
                  parentId: Number(e.target.value),
                })
              }
            >
              <option value="">-- Không có cha --</option>
              {parentOptions
                .filter(p => p.id !== editingItem.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {"—".repeat(p.level - 1)} {p.name}
                  </option>
                ))}
            </select>

            {/* DESCRIPTION */}
            <textarea
              placeholder="Mô tả"
              value={editingItem.description || ""}
              onChange={(e) =>
                setEditingItem({
                  ...editingItem,
                  description: e.target.value,
                })
              }
            />

            {/* IMAGE */}
            <input
              placeholder="Link ảnh"
              value={editingItem.image || ""}
              onChange={(e) =>
                setEditingItem({ ...editingItem, image: e.target.value })
              }
            />

            {/* HERO IMAGE */}
            <input
              placeholder="Link ảnh Hero"
              value={editingItem.heroImage || ""}
              onChange={(e) =>
                setEditingItem({ ...editingItem, heroImage: e.target.value })
              }
            />

            {/* FOOTER LABEL */}
            <input
              placeholder="Tên link dưới "
              value={editingItem.footerLabel || ""}
              onChange={(e) =>
                setEditingItem({ ...editingItem, footerLabel: e.target.value })
              }
            />

            {/* FOOTER LINK */}
            <input
              placeholder="Đường dẫn link dưới"
              value={editingItem.footerLink || ""}
              onChange={(e) =>
                setEditingItem({ ...editingItem, footerLink: e.target.value })
              }
            />

            <div className="modal-actions">
              <button className="btn-remove" onClick={() => setShowEdit(false)}>Huỷ</button>
              <button className="btn-save" onClick={handleUpdate} >
                Lưu các thay đổi
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ListIndustries;
