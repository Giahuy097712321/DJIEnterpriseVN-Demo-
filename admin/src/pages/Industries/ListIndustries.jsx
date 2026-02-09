import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaPlus } from "react-icons/fa"; // Chỉ cần icon Plus cho nút thêm
import "./ListIndustries.css";

const API_URL = "http://localhost:5000";

const IndustryNode = ({ node, level, onDelete }) => {
  // Level 0 mặc định đóng, các level khác cũng đóng
  const [isOpen, setIsOpen] = useState(false);

  const children = node.content || node.items || node.children || [];
  const hasChildren = children.length > 0;

  const displayName = node.name || node.title || node.label || "Không tên";
  let displayPath = node.slug || "";
  if (!displayPath && node.footerLink) {
    displayPath =
      typeof node.footerLink === "string"
        ? node.footerLink
        : node.footerLink.path;
  }

  // Xác định class để CSS style riêng cho Cha (Level 0) và Con
  const nodeClass = level === 0 ? "level-0" : "level-other";
  // Nếu đang mở thì thêm class expanded
  const expandedClass = isOpen ? "expanded" : "";

  return (
    <div className={`tree-node ${nodeClass} ${expandedClass}`}>
      {/* HEADER / CONTENT CỦA DÒNG */}
      <div
        className="node-content"
        onClick={() => hasChildren && setIsOpen(!isOpen)}
        style={{
          paddingLeft: level > 1 ? `${(level - 1) * 20 + 16}px` : undefined,
        }} // Thụt đầu dòng cho cháu chắt
      >
        <div className="node-left">
          {/* ICON DRAG HANDLE GIỐNG TRANG MẪU */}
          <span className="drag-handle">{level === 0 ? "☰" : "⠿"}</span>

          {/* TÊN */}
          <span className="node-name">{displayName}</span>

          {/* SỐ LƯỢNG CON (CHỈ HIỆN Ở CHA) */}
          {hasChildren && level === 0 && (
            <span className="node-count">({children.length})</span>
          )}
        </div>

        <div className="node-right">
          {/* SLUG */}
          {displayPath && <span className="node-slug">{displayPath}</span>}

          {/* ACTIONS */}
          <div className="actions" onClick={(e) => e.stopPropagation()}>
            <button className="action-btn btn-edit">Sửa</button>
            <button
              className="action-btn btn-delete"
              onClick={() => onDelete(node.id)}
            >
              Xóa
            </button>
          </div>

          {/* MŨI TÊN TOGGLE (CHỈ HIỆN NẾU CÓ CON) */}
          <div
            className={`toggle-icon ${isOpen ? "expanded" : ""} ${!hasChildren ? "hidden" : ""}`}
          >
            ▼
          </div>
        </div>
      </div>

      {/* DANH SÁCH CON (DROPDOWN) */}
      {isOpen && hasChildren && (
        <div className="node-children">
          {children.map((child) => (
            <IndustryNode
              key={child.id || Math.random()}
              node={child}
              level={level + 1}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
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
          setData(res.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi:", err);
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
    <div className="list-container">
      {/* Header riêng biệt giống panel-form bên trang mẫu */}
      <div className="list-header">
        <h2>Danh sách Lĩnh Vực</h2>
        <Link to="/industries/add" className="btn-add">
          <FaPlus /> Thêm mới
        </Link>
      </div>

      {/* Danh sách cuộn */}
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

