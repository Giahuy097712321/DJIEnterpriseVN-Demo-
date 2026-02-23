import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaSave,
  FaArrowLeft,
  FaLayerGroup,
  FaList,
  FaHeading,
  FaRegSquare,
  FaCheckSquare,
  FaFolderPlus,
  FaFolderOpen,
  FaFolder,
  FaGripVertical,
  FaTrash,
  FaFileAlt,
  FaChevronRight,
  FaChevronDown,
  FaThLarge,
} from "react-icons/fa";

// Import các Block con
import ZigZagBlock from "../../components/blocks/ZigZag/ZigZagBlock";
import TabFeatureBlock from "../../components/blocks/TabFeature/TabFeatureBlock";
import FeatureBlock from "../../components/blocks/FeatureBlock/FeatureBlock";
import AccessoryBlock from "../../components/blocks/AccessoryBlock/AccessoryBlock";

import "./ProductBuilder.css";
import "../../components/blocks/TabFeature/TabFeatureBlock.css";
import "../../components/blocks/FeatureBlock/FeatureBlock.css";
import "../../components/blocks/ZigZag/ZigZagBlock.css";

const API_URL = "http://localhost:5000";

// --- HÀM HELPER ĐỂ ĐỒNG BỘ ICON CHO CẢ NÚT BẤM VÀ DANH SÁCH ---
const getBlockIcon = (type, isExpanded = false) => {
  switch (type) {
    case "group":
      return isExpanded ? <FaFolderOpen color="#f39c12" size={15} /> : <FaFolder color="#f39c12" size={15} />;
    case "zigzag":
      return <FaList color="#3498db" size={13} />; // Xanh dương
    case "tab_feature":
      return <FaHeading color="#2ecc71" size={13} />; // Xanh lá
    case "hero_feature":
      return <FaThLarge color="#e67e22" size={13} />; // Cam
    case "accessory_block":
      return <FaLayerGroup color="#9b59b6" size={13} />; // Tím
    default:
      return <FaFileAlt color="#95a5a6" size={13} />; // Xám mặc định
  }
};

export default function ProductBuilder() {
  const { productId } = useParams();
  const navigate = useNavigate();

  // State dữ liệu
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]); // ID các item đang được chọn để tạo nhóm
  const [expandedGroups, setExpandedGroups] = useState({}); // Trạng thái đóng/mở của các nhóm

  // Refs
  const sectionRefs = useRef({});
  const fileInputRef = useRef(null);
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  // Context upload file (đang upload cho block nào)
  const [uploadContext, setUploadContext] = useState({
    sectionIndex: null,
    tabIndex: null,
  });

  // --- 1. DATA FETCHING ---
  useEffect(() => {
    if (!productId) return;
    fetch(`${API_URL}/api/product-manager/layout/${productId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          const data = Array.isArray(res.data) ? res.data : [];
          setSections(data);
          // Mặc định mở tất cả các nhóm khi mới vào
          const initialExpanded = {};
          data.forEach((s) => {
            if (s.type === "group") initialExpanded[s.id] = true;
          });
          setExpandedGroups(initialExpanded);
        }
      })
      .catch((err) => console.error("Lỗi tải layout:", err));
  }, [productId]);

  const scrollToSection = (id) => {
    const element = sectionRefs.current[id];
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      // Thêm class highlight để nháy sáng
      element.classList.add("highlight-section");
      setTimeout(() => element.classList.remove("highlight-section"), 1500);
    }
  };

  // --- 2. LOGIC GROUP & TOGGLE ---
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleGroup = (groupId, e) => {
    e.stopPropagation();
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleCreateGroup = () => {
    // CHO PHÉP TẠO NHÓM TỪ 1 KHỐI TRỞ LÊN
    if (selectedIds.length < 1)
      return toast.warning("Chọn ít nhất 1 khối để tạo nhóm");

    const groupTitle = prompt("Nhập tên nhóm:", "Nhóm mới");
    if (!groupTitle) return;

    const groupId = Date.now();
    const newGroup = {
      id: groupId,
      type: "group",
      title: groupTitle,
      parent_id: null,
      display_order: 0,
    };

    // Cập nhật parent_id cho các item được chọn
    const updatedSections = sections.map((sec) =>
      selectedIds.includes(sec.id) ? { ...sec, parent_id: groupId } : sec,
    );

    // Thêm nhóm mới vào đầu danh sách
    setSections([newGroup, ...updatedSections]);
    setSelectedIds([]);
    setExpandedGroups((prev) => ({ ...prev, [groupId]: true }));
    toast.success("Đã tạo nhóm thành công!");
  };

  const ungroup = (groupId) => {
    if (window.confirm("Hủy nhóm này? Các khối bên trong sẽ được giữ lại.")) {
      setSections(
        sections
          .map((sec) =>
            sec.parent_id === groupId ? { ...sec, parent_id: null } : sec,
          )
          .filter((sec) => sec.id !== groupId),
      );
    }
  };

  // --- 3. DRAG & DROP LOGIC (NÂNG CẤP) ---
  const handleDragStart = (e, item) => {
    dragItem.current = item;
    e.dataTransfer.effectAllowed = "move";
    // Thêm hiệu ứng mờ
    e.target.closest(".pb-sidebar-node").classList.add("dragging");
  };

  const handleDragEnter = (e, targetItem) => {
    e.preventDefault();
    dragOverItem.current = targetItem;
  };

  const handleDragEnd = (e) => {
    // Xóa hiệu ứng mờ
    const nodes = document.querySelectorAll(".pb-sidebar-node");
    nodes.forEach((node) => node.classList.remove("dragging"));

    const source = dragItem.current;
    const target = dragOverItem.current;

    // Reset refs
    dragItem.current = null;
    dragOverItem.current = null;

    if (!source || !target || source.id === target.id) return;

    // RULE: Chỉ cho phép sắp xếp nếu cùng cấp (cùng cha)
    // Ngăn chặn việc kéo con ra khỏi nhóm hoặc kéo từ ngoài vào trong nhóm
    if (source.parent_id !== target.parent_id) {
      return;
    }

    // Hoán đổi vị trí trong mảng
    const copySections = [...sections];
    const sourceIndex = copySections.findIndex((s) => s.id === source.id);
    const targetIndex = copySections.findIndex((s) => s.id === target.id);

    if (sourceIndex !== -1 && targetIndex !== -1) {
      const [removed] = copySections.splice(sourceIndex, 1);
      copySections.splice(targetIndex, 0, removed);
      setSections(copySections);
    }
  };

  // --- 4. CRUD & UPLOAD ---
  const addSection = (type) => {
    const newId = Date.now();
    let newSection;

    if (type === "tab_feature") {
      newSection = {
        id: newId,
        type: "tab_feature",
        title: "Tính năng nổi bật",
        parent_id: null,
        tabs: [
          {
            id: Date.now() + 1,
            label: "Tab 1",
            description: "",
            image: "",
          },
        ],
      };
    } else if (type === "hero_feature") {
      newSection = {
        id: newId,
        type: "hero_feature",
        title: "Banner thông số",
        image: "",
        parent_id: null,
        items: [
          {
            id: Date.now() + 2,
            title: "Tiêu đề lớn",
            description: "Mô tả ngắn gọn",
            position: "center",
            color: "#ffffff",
          },
        ],
      };
    } else if (type === "accessory_block") {
      // QUAN TRỌNG: Lưu mảng bằng tên 'items' để DB không bị lỗi mất dữ liệu
      newSection = {
        id: newId,
        type: "accessory_block",
        title: "Comprehensive Accessory Upgrades",
        parent_id: null,
        items: [
          {
            id: Date.now() + 3,
            title: "Accessory 1",
            description: "Mô tả chi tiết phụ kiện...",
            image: "",
            buttonText: "Buy Now",
            buttonLink: "#"
          }
        ],
      };
    } else {
      newSection = {
        id: newId,
        type: "zigzag",
        title: "",
        description: "",
        image: "",
        parent_id: null,
      };
    }
    setSections([...sections, newSection]);
    setTimeout(() => scrollToSection(newId), 100);
  };

  const updateSection = (index, field, value) => {
    const newSections = [...sections];
    newSections[index][field] = value;
    setSections(newSections);
  };

  const removeSection = (index) => {
    if (window.confirm("Xóa khối này?")) {
      const target = sections[index];
      if (target.type === "group") {
        const newSections = sections.map((s) =>
          s.parent_id === target.id ? { ...s, parent_id: null } : s,
        );
        setSections(newSections.filter((_, i) => i !== index));
      } else {
        delete sectionRefs.current[target.id];
        setSections(sections.filter((_, i) => i !== index));
      }
    }
  };

  // Tab Logic
  const addTab = (idx) => {
    const newSections = [...sections];
    newSections[idx].tabs.push({
      id: Date.now(),
      label: `Tab ${newSections[idx].tabs.length + 1}`,
      description: "",
      image: "",
    });
    setSections(newSections);
  };
  const updateTab = (sIdx, tIdx, field, val) => {
    const newSections = [...sections];
    newSections[sIdx].tabs[tIdx][field] = val;
    setSections(newSections);
  };
  const removeTab = (sIdx, tIdx) => {
    const newSections = [...sections];
    if (newSections[sIdx].tabs.length > 1) {
      newSections[sIdx].tabs.splice(tIdx, 1);
      setSections(newSections);
    }
  };

  // Upload Logic
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const { sectionIndex, tabIndex } = uploadContext;
      if (tabIndex !== null)
        updateTab(sectionIndex, tabIndex, "image", reader.result);
      else updateSection(sectionIndex, "image", reader.result);
      e.target.value = null;
      setUploadContext({ sectionIndex: null, tabIndex: null });
    };
    reader.readAsDataURL(file);
  };
  const triggerFileUpload = (sectionIndex, tabIndex = null) => {
    setUploadContext({ sectionIndex, tabIndex });
    fileInputRef.current.click();
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await fetch(`${API_URL}/api/product-manager/layout/${productId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ layout_data: sections }),
      });
      toast.success("Đã lưu thiết kế!");
    } catch {
      toast.error("Lỗi kết nối server");
    }
    setLoading(false);
  };

  // --- 5. RENDER HELPER ---

  // Render Item Sidebar (Đệ quy 2 cấp)
  const renderSidebarItem = (sec) => {
    const isSelected = selectedIds.includes(sec.id);
    const isGroup = sec.type === "group";
    const isExpanded = expandedGroups[sec.id];
    const children = isGroup
      ? sections.filter((child) => child.parent_id === sec.id)
      : [];

    return (
      <div
        key={sec.id}
        className={`pb-sidebar-node ${isGroup ? "is-group" : ""}`}
        draggable
        onDragStart={(e) => handleDragStart(e, sec)}
        onDragEnter={(e) => handleDragEnter(e, sec)}
        onDragEnd={handleDragEnd}
        onDragOver={(e) => e.preventDefault()}
      >
        <div
          className={`pb-item-row ${isSelected ? "selected" : ""}`}
          onClick={() => scrollToSection(sec.id)}
        >
          {/* Drag Handle */}
          <div className="pb-drag-handle" title="Kéo để sắp xếp">
            <FaGripVertical />
          </div>

          {/* Checkbox (Chỉ cho Root Items) */}
          {!sec.parent_id && (
            <div
              className="pb-checkbox"
              onClick={(e) => {
                e.stopPropagation();
                toggleSelect(sec.id);
              }}
            >
              {isSelected ? (
                <FaCheckSquare className="text-blue" />
              ) : (
                <FaRegSquare className="text-gray" />
              )}
            </div>
          )}

          {/* Toggle Icon (Chỉ cho Group) */}
          {isGroup && (
            <div
              className="pb-toggle-icon"
              onClick={(e) => toggleGroup(sec.id, e)}
            >
              {isExpanded ? (
                <FaChevronDown size={10} />
              ) : (
                <FaChevronRight size={10} />
              )}
            </div>
          )}

          {/* Icon & Title */}
          <div className="pb-node-info">
            <div className="pb-node-icon">
              {/* SỬ DỤNG HÀM HELPER ĐỂ LẤY ICON ĐỒNG BỘ */}
              {getBlockIcon(isGroup ? "group" : sec.type, isExpanded)}
            </div>
            <span className="pb-node-title-text">
              {sec.title || (isGroup ? "Nhóm mới" : "Không tiêu đề")}
            </span>
          </div>

          {/* Ungroup Button */}
          {isGroup && (
            <button
              className="pb-mini-btn"
              onClick={(e) => {
                e.stopPropagation();
                ungroup(sec.id);
              }}
              title="Hủy nhóm"
            >
              Rời
            </button>
          )}
        </div>

        {/* Render Children */}
        {isGroup && isExpanded && (
          <div className="pb-group-children-list">
            {children.length === 0 && (
              <div className="pb-empty-group">Trống</div>
            )}
            {children.map((child) => (
              <div
                key={child.id}
                className="pb-sidebar-node is-child"
                draggable
                onDragStart={(e) => handleDragStart(e, child)}
                onDragEnter={(e) => handleDragEnter(e, child)}
                onDragEnd={handleDragEnd}
                onDragOver={(e) => e.preventDefault()}
              >
                <div
                  className="pb-item-row child-row"
                  onClick={() => scrollToSection(child.id)}
                >
                  <div className="pb-drag-handle">
                    <FaGripVertical />
                  </div>
                  <div className="pb-node-info">
                    <div className="pb-node-icon">
                      {/* SỬ DỤNG HÀM HELPER CHO KHỐI CON */}
                      {getBlockIcon(child.type)}
                    </div>
                    <span className="pb-node-title-text small">
                      {child.title || "Không tiêu đề"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderEditorBlock = (section) => {
    const index = sections.findIndex((s) => s.id === section.id);
    const commonProps = {
      key: section.id,
      section,
      index,
      onUpdate: updateSection,
      onDelete: removeSection,
      onUpload: triggerFileUpload,
    };

    if (section.type === "tab_feature") {
      return (
        <TabFeatureBlock
          {...commonProps}
          onAddTab={addTab}
          onUpdateTab={updateTab}
          onRemoveTab={removeTab}
        />
      );
    }
    if (section.type === "hero_feature") {
      return <FeatureBlock {...commonProps} />;
    }
    if (section.type === "accessory_block") {
      return <AccessoryBlock {...commonProps} />;
    }
    return <ZigZagBlock {...commonProps} />;
  };

  return (
    <div className="pb-container">
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileUpload}
      />

      {/* HEADER */}
      <div className="pb-header">
        <div className="pb-header-left">
          <button onClick={() => navigate(-1)} className="pb-back-btn">
            <FaArrowLeft />
          </button>
          <h3 className="pb-title">Thiết kế SP #{productId}</h3>
        </div>
        <button onClick={handleSave} disabled={loading} className="pb-save-btn">
          <FaSave /> {loading ? "Đang lưu..." : "LƯU THAY ĐỔI"}
        </button>
      </div>

      <div className="pb-main-content">
        {/* SIDEBAR */}
        <div className="pb-sidebar">
          <div className="pb-sidebar-toolbar">
            
            {/* TOOLBAR VỚI FLEX-WRAP ĐỂ CÁC NÚT KHÔNG BỊ BÓP MÉO */}
            <div className="pb-btn-group-mini" style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between" }}>
              <button onClick={() => addSection("zigzag")} className="pb-tool-btn" style={{ flex: "1 0 45%" }}>
                <FaList /> Zigzag
              </button>
              <button onClick={() => addSection("tab_feature")} className="pb-tool-btn" style={{ flex: "1 0 45%" }}>
                <FaHeading /> Tab
              </button>
              <button onClick={() => addSection("hero_feature")} className="pb-tool-btn" style={{ flex: "1 0 45%" }}>
                <FaThLarge /> Feature
              </button>
              <button onClick={() => addSection("accessory_block")} className="pb-tool-btn" style={{ flex: "1 0 45%" }}>
                <FaLayerGroup /> Accessory
              </button>
            </div>

            {selectedIds.length > 0 && (
              <button
                onClick={handleCreateGroup}
                className="pb-tool-btn highlight"
                style={{ marginTop: "10px" }}
              >
                <FaFolderPlus /> Tạo Nhóm ({selectedIds.length})
              </button>
            )}
          </div>

          <div className="pb-sidebar-list">
            {sections
              .filter((sec) => !sec.parent_id)
              .map((sec) => renderSidebarItem(sec))}
          </div>
        </div>

        {/* EDITOR AREA */}
        <div className="pb-editor-area">
          <div className="pb-editor-container">
            {sections.length === 0 ? (
              <div className="pb-empty-state">
                <FaLayerGroup size={60} style={{ marginBottom: 20 }} />
                <h3>Bắt đầu thiết kế</h3>
              </div>
            ) : (
              sections
                .filter((sec) => !sec.parent_id)
                .map((section) => {
                  if (section.type === "group") {
                    const idx = sections.findIndex((s) => s.id === section.id);
                    return (
                      <div
                        key={section.id}
                        className="pb-group-container"
                        ref={(el) => (sectionRefs.current[section.id] = el)}
                      >
                        <div className="pb-group-header-editor">
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                            }}
                          >
                            <FaFolderOpen size={24} color="#0050b8" />
                            <input
                              className="pb-group-title-input"
                              value={section.title}
                              onChange={(e) =>
                                updateSection(idx, "title", e.target.value)
                              }
                              placeholder="Tên nhóm..."
                            />
                          </div>
                          <button
                            onClick={() => removeSection(idx)}
                            className="pb-delete-btn"
                          >
                            <FaTrash /> Xóa nhóm
                          </button>
                        </div>
                        <div className="pb-group-body">
                          {sections
                            .filter((child) => child.parent_id === section.id)
                            .map((child) => renderEditorBlock(child))}
                        </div>
                      </div>
                    );
                  }
                  return renderEditorBlock(section);
                })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}