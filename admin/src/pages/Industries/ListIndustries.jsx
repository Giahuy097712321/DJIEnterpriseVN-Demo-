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
          setData(res.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi:", err);
        setLoading(false);
      });
  }, []);

  const handleDelete = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa?")) {
      alert("Chức năng xóa ID: " + id);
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
        <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>
          Đang tải dữ liệu...
        </div>
      ) : (
        <div className="tree-wrapper">
          {data.length > 0 ? (
            data.map((rootNode) => (
              <IndustryNode
                key={rootNode.id}
                node={rootNode}
                level={0}
                onDelete={handleDelete}
              />
            ))
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "40px",
                color: "#888",
                background: "#fff",
                borderRadius: "8px",
              }}
            >
              Chưa có dữ liệu
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ListIndustries;

