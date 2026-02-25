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
  FaPlayCircle,
  FaTh, // ICON MỚI CHO MAIN HERO
  FaTable, // ICON CHO MINI COMPARE
} from "react-icons/fa";

// Import các Block con
import ZigZagBlock from "../../components/blocks/ZigZag/ZigZagBlock";
import TabFeatureBlock from "../../components/blocks/TabFeature/TabFeatureBlock";
import FeatureBlock from "../../components/blocks/FeatureBlock/FeatureBlock";
import AccessoryBlock from "../../components/blocks/AccessoryBlock/AccessoryBlock";
import MainHeroBlock from "../../components/blocks/MainHeroBlock/MainHeroBlock";
import IndexBlock from "../../components/blocks/IndexBlock/IndexBlock";
import GridFeatureBlock from "../../components/blocks/GridFeature/GridFeatureBlock";
import MiniCompareBlock from "../../components/blocks/MiniCompare/MiniCompareBlock";
import TitleBlock from "../../components/blocks/TitleBlock/TitleBlock";

import "./ProductBuilder.css";
import "../../components/blocks/TabFeature/TabFeatureBlock.css";
import "../../components/blocks/FeatureBlock/FeatureBlock.css";
import "../../components/blocks/ZigZag/ZigZagBlock.css";
import "../../components/blocks/MiniCompare/MiniCompareBlock.css";

const API_URL = "http://localhost:5000";

// --- HÀM HELPER ĐỂ ĐỒNG BỘ ICON ---
const getBlockIcon = (type, isExpanded = false) => {
  switch (type) {
    case "group":
      return isExpanded ? (
        <FaFolderOpen color="#f39c12" size={15} />
      ) : (
        <FaFolder color="#f39c12" size={15} />
      );
    case "zigzag":
      return <FaList color="#3498db" size={13} />;
    case "tab_feature":
      return <FaHeading color="#2ecc71" size={13} />;
    case "hero_feature":
      return <FaThLarge color="#e67e22" size={13} />;
    case "accessory_block":
      return <FaLayerGroup color="#9b59b6" size={13} />;
    case "main_hero":
      return <FaPlayCircle color="#e74c3c" size={13} />;
    case "index_block":
      return <FaTh color="#34495e" size={13} />;
    case "mini_compare":
      return <FaTable color="#8e44ad" size={13} />;
    case "title_block":
      return <FaHeading color="#f1c40f" size={13} />;
    default:
      return <FaFileAlt color="#95a5a6" size={13} />;
  }
};

export default function ProductBuilder() {
  const { productId } = useParams();
  const navigate = useNavigate();

  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [expandedGroups, setExpandedGroups] = useState({});
  const [editingNodeId, setEditingNodeId] = useState(null);
  const sectionRefs = useRef({});
  const fileInputRef = useRef(null);
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);
  
  // 1. Thêm State quản lý ngôn ngữ
  const [currentLang, setCurrentLang] = useState("vi"); // 'vi' hoặc 'en'

  // 2. Hàm kiểm tra xem có block nào bị thiếu ngôn ngữ không
  const checkMissingTranslations = () => {
    let missingViId = null;
    let missingEnId = null;

    sections.forEach(sec => {
      // 1. Kiểm tra các trường cấp cao nhất
      let hasVi = !!(sec.title_vi || sec.description_vi || sec.mainTitle_vi || sec.headerTitle_vi || sec.headerDesc_vi || sec.subtitle_vi || sec.subTitle_vi || sec.buttonText_vi);
      let hasEn = !!(sec.title_en || sec.description_en || sec.mainTitle_en || sec.headerTitle_en || sec.headerDesc_en || sec.subtitle_en || sec.subTitle_en || sec.buttonText_en);

      // 2. Kiểm tra các danh sách con (Items) - Dùng cho GridFeature, Index, Accessory, HeroFeature
      if (sec.items && Array.isArray(sec.items)) {
        sec.items.forEach(item => {
          if (item.title_vi || item.description_vi || item.buttonText_vi) hasVi = true;
          if (item.title_en || item.description_en || item.buttonText_en) hasEn = true;
        });
      }

      // 3. Kiểm tra Tabs (TabFeature)
      if (sec.tabs && Array.isArray(sec.tabs)) {
        sec.tabs.forEach(tab => {
          if (tab.label_vi || tab.description_vi) hasVi = true;
          if (tab.label_en || tab.description_en) hasEn = true;
        });
      }
      
      // 4. Kiểm tra Cột & Thông số (MiniCompare)
      if (sec.columns && Array.isArray(sec.columns)) {
        sec.columns.forEach(col => {
            if (col.title_vi) hasVi = true;
            if (col.title_en) hasEn = true;
            if (col.specs && Array.isArray(col.specs)) {
                col.specs.forEach(spec => {
                    if (spec.name_vi || spec.value_vi) hasVi = true;
                    if (spec.name_en || spec.value_en) hasEn = true;
                });
            }
        });
      }

      // 5. Kiểm tra các mảng phụ của FeatureBlock
      if (sec.headerFeatures && Array.isArray(sec.headerFeatures)) {
         sec.headerFeatures.forEach(hf => {
            if (hf.title_vi || hf.description_vi) hasVi = true;
            if (hf.title_en || hf.description_en) hasEn = true;
         });
      }
      if (sec.extraImages && Array.isArray(sec.extraImages)) {
         sec.extraImages.forEach(img => {
            if (img.title_vi || img.description_vi) hasVi = true;
            if (img.title_en || img.description_en) hasEn = true;
         });
      }
      if (sec.relatedProducts && Array.isArray(sec.relatedProducts)) {
         sec.relatedProducts.forEach(prod => {
            if (prod.title_vi || prod.description_vi) hasVi = true;
            if (prod.title_en || prod.description_en) hasEn = true;
         });
      }

      if (!missingViId && hasEn && !hasVi) missingViId = sec.id;
      if (!missingEnId && hasVi && !hasEn) missingEnId = sec.id;
    });

    return { missingViId, missingEnId };
  };
  const { missingViId, missingEnId } = checkMissingTranslations();

  const [uploadContext, setUploadContext] = useState({
    sectionIndex: null,
    tabIndex: null,
  });

  useEffect(() => {
    if (!productId) return;
    fetch(`${API_URL}/api/product-manager/layout/${productId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          const data = Array.isArray(res.data) ? res.data : [];
          setSections(data);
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
      element.classList.add("highlight-section");
      setTimeout(() => element.classList.remove("highlight-section"), 1500);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleGroup = (groupId, e) => {
    e.stopPropagation();
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  // THAY THẾ HÀM handleCreateGroup CŨ BẰNG HÀM NÀY
  const handleGroupAction = (targetGroupId) => {
    if (selectedIds.length < 1)
      return toast.warning("Chọn ít nhất 1 khối để thao tác");

    if (targetGroupId === "NEW") {
      // 1. TẠO NHÓM MỚI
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
      
      const updatedSections = sections.map((sec) =>
        selectedIds.includes(sec.id) ? { ...sec, parent_id: groupId } : sec,
      );
      
      setSections([newGroup, ...updatedSections]);
      setSelectedIds([]);
      setExpandedGroups((prev) => ({ ...prev, [groupId]: true }));
      toast.success("Đã tạo nhóm mới thành công!");
    } else {
      // 2. THÊM VÀO NHÓM ĐÃ CÓ
      const updatedSections = sections.map((sec) =>
        selectedIds.includes(sec.id) ? { ...sec, parent_id: Number(targetGroupId) } : sec,
      );
      setSections(updatedSections);
      setSelectedIds([]);
      setExpandedGroups((prev) => ({ ...prev, [targetGroupId]: true }));
      toast.success("Đã thêm vào nhóm!");
    }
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

  const handleDragStart = (e, item) => {
    e.stopPropagation(); // QUAN TRỌNG: Chặn sự kiện nổi lên cha
    dragItem.current = item;
    e.dataTransfer.effectAllowed = "move";
    const node = e.target.closest(".pb-sidebar-node");
    if (node) node.classList.add("dragging");
  };

  const handleDragEnter = (e, targetItem) => {
    e.preventDefault();
    e.stopPropagation(); // QUAN TRỌNG: Chặn sự kiện nổi lên cha

    const source = dragItem.current;
    if (!source || source.id === targetItem.id) return;
    
    // CHỈ CHO PHÉP SWAP NẾU CÙNG CHA (CÙNG CẤP)
    if (source.parent_id !== targetItem.parent_id) return;

    const sourceIndex = sections.findIndex((s) => s.id === source.id);
    const targetIndex = sections.findIndex((s) => s.id === targetItem.id);

    if (sourceIndex !== -1 && targetIndex !== -1) {
      // LIVE SWAP: Cập nhật state ngay lập tức
      const newSections = [...sections];
      const [removed] = newSections.splice(sourceIndex, 1);
      newSections.splice(targetIndex, 0, removed);
      setSections(newSections);
    }
  };

  const handleDragEnd = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const nodes = document.querySelectorAll(".pb-sidebar-node");
    nodes.forEach((node) => node.classList.remove("dragging"));
    dragItem.current = null;
    dragOverItem.current = null;
  };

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
          { id: Date.now() + 1, label: "Tab 1", description: "", image: "" },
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
            description: "Mô tả ngắn",
            position: "center",
            color: "#ffffff",
          },
        ],
      };
    } else if (type === "accessory_block") {
      newSection = {
        id: newId,
        type: "accessory_block",
        title: "",
        titleColor: "#e59934",
        parent_id: null,
        items: [
          {
            id: Date.now() + 3,
            title: "Accessory 1",
            description: "Mô tả...",
            image: "",
            buttonText: "Buy Now",
            buttonLink: "#",
          },
        ],
      };
    } else if (type === "main_hero") {
      newSection = {
        id: newId,
        type: "main_hero",
        title: "Main Hero Banner",
        parent_id: null,
        subtitle: "",
        mainTitle: "",
        description: "",
        buttonText: "Watch Video ►",
        buttonLink: "#",
        image: "",
      };
    } else if (type === "index_block") {
      newSection = {
        id: newId,
        type: "index_block",
        title: "Mục lục điều hướng",
        parent_id: null,
        items: [
          { id: Date.now() + 1, title: "Tính năng 1", image: "", targetId: "" },
          { id: Date.now() + 2, title: "Tính năng 2", image: "", targetId: "" },
          { id: Date.now() + 3, title: "Tính năng 3", image: "", targetId: "" },
          { id: Date.now() + 4, title: "Tính năng 4", image: "", targetId: "" },
          { id: Date.now() + 5, title: "Tính năng 5", image: "", targetId: "" },
        ],
      };
    } else if (type === "grid_feature") {
      newSection = {
        id: newId,
        type: "grid_feature",
        title: "Robust Video Transmission",
        parent_id: null,
        items: [
          { id: Date.now() + 1, title: "Tính năng 1", description: "Mô tả 1", image: "" },
          { id: Date.now() + 2, title: "Tính năng 2", description: "Mô tả 2", image: "" },
        ],
      };
    } else if (type === "mini_compare") {
      newSection = {
        id: newId,
        type: "mini_compare",
        title: "Mini Compare",
        parent_id: null,
        columns: [
          {
            id: Date.now() + 1,
            title: "Version A",
            titleColor: "#ffffff",
            image: "",
            specs: [{ id: Date.now() + 2, name: "Flight Time", value: "45 mins" }]
          },
          {
            id: Date.now() + 3,
            title: "Version B",
            titleColor: "#ffffff",
            image: "",
            specs: [{ id: Date.now() + 4, name: "Flight Time", value: "55 mins" }]
          }
        ]
      };
    } else if (type === "title_block") {
      newSection = {
        id: newId,
        type: "title_block",
        mainTitle: "",
        mainTitleColor: "#8fa0ba", // Màu xám xanh như DJI
        subTitle: "",
        subTitleColor: "#ffffff",
        marginTop: 80,
        marginBottom: 40,
        textAlign: "center",
        parent_id: null,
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
        setSections(
          sections
            .map((s) =>
              s.parent_id === target.id ? { ...s, parent_id: null } : s,
            )
            .filter((_, i) => i !== index),
        );
      } else {
        delete sectionRefs.current[target.id];
        setSections(sections.filter((_, i) => i !== index));
      }
    }
  };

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

  const renderSidebarItem = (sec) => {
    const isSelected = selectedIds.includes(sec.id);
    const isGroup = sec.type === "group";
    const isExpanded = expandedGroups[sec.id];
    const children = isGroup
      ? sections.filter((child) => child.parent_id === sec.id)
      : [];

    // HÀM XỬ LÝ ĐỔI TÊN NỘI BỘ
    const handleTitleDoubleClick = (e) => {
      e.stopPropagation();
      setEditingNodeId(sec.id);
    };

    const handleTitleBlur = (e) => {
      setEditingNodeId(null);
      const index = sections.findIndex((s) => s.id === sec.id);
      updateSection(index, "adminTitle", e.target.value);
    };

    const handleTitleKeyDown = (e) => {
      if (e.key === "Enter") handleTitleBlur(e);
    };

    // Tên hiển thị ưu tiên: adminTitle (mới) -> title (cũ) -> Tên mặc định
    const displayTitle = sec.adminTitle || sec.title || (isGroup ? "Nhóm mới" : "Không tiêu đề");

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
          <div className="pb-drag-handle" title="Kéo để sắp xếp">
            <FaGripVertical />
          </div>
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
          <div className="pb-node-info">
            <div className="pb-node-icon">
              {getBlockIcon(isGroup ? "group" : sec.type, isExpanded)}
            </div>
            
            {/* THAY ĐỔI Ở ĐÂY: CHO PHÉP DOUBLE CLICK ĐỂ SỬA TÊN */}
            {editingNodeId === sec.id ? (
              <input
                autoFocus
                defaultValue={displayTitle}
                onBlur={handleTitleBlur}
                onKeyDown={handleTitleKeyDown}
                onClick={(e) => e.stopPropagation()}
                className="pb-sidebar-rename-input"
              />
            ) : (
              <span
                className="pb-node-title-text"
                onDoubleClick={handleTitleDoubleClick}
                title="Click đúp để đổi tên"
              >
                {displayTitle}
              </span>
            )}
          </div>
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

        {isGroup && isExpanded && (
          <div className="pb-group-children-list">
            {children.length === 0 && (
              <div className="pb-empty-group">Trống</div>
            )}
            {children.map((child) => renderSidebarItem(child))} {/* Đệ quy chính nó để child cũng sửa được tên */}
          </div>
        )}
      </div>
    );
  };

  // --- HÀM RENDER KHỐI (ĐÃ FIX SCROLL) ---
  const renderEditorBlock = (section) => {
    const index = sections.findIndex((s) => s.id === section.id);
    const commonProps = {
      section,
      index,
      onUpdate: updateSection,
      onDelete: removeSection,
      onUpload: triggerFileUpload,
      allSections: sections,
      currentLang, // 4. Truyền currentLang xuống block
    };

    let blockContent;
    if (section.type === "tab_feature") {
      blockContent = (
        <TabFeatureBlock
          {...commonProps}
          onAddTab={addTab}
          onUpdateTab={updateTab}
          onRemoveTab={removeTab}
        />
      );
    } else if (section.type === "hero_feature") {
      blockContent = <FeatureBlock {...commonProps} />;
    } else if (section.type === "accessory_block") {
      blockContent = <AccessoryBlock {...commonProps} />;
    } else if (section.type === "main_hero") {
      blockContent = <MainHeroBlock {...commonProps} />;
    } else if (section.type === "index_block") {
      blockContent = <IndexBlock {...commonProps} />;
    } else if (section.type === "grid_feature") {
      blockContent = <GridFeatureBlock {...commonProps} />;
    } else if (section.type === "mini_compare") {
      blockContent = <MiniCompareBlock {...commonProps} />;
    } else if (section.type === "title_block") {
      blockContent = <TitleBlock {...commonProps} />;
    } else {
      blockContent = <ZigZagBlock {...commonProps} />;
    }

    // Tích hợp ref vào wrapper div để hàm scroll có thể tìm thấy thẻ con
    return (
      <div
        key={section.id}
        ref={(el) => (sectionRefs.current[section.id] = el)}
        className="pb-block-wrapper"
      >
        {blockContent}
      </div>
    );
  };

  return (
    <div className="pb-container">
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileUpload}
      />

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
        <div className="pb-sidebar">
          <div className="pb-sidebar-toolbar">
            {/* 3. Bộ chuyển đổi ngôn ngữ */}
            <div className="language-switcher-container" style={{ display: 'flex', background: '#f1f5f9', padding: '5px', borderRadius: '8px', marginBottom: '20px' }}>
              <button 
                onClick={() => {
                  setCurrentLang("vi");
                  if (missingViId) scrollToSection(missingViId);
                }}
                style={{ flex: 1, padding: '8px', border: 'none', borderRadius: '6px', background: currentLang === 'vi' ? '#ffffff' : 'transparent', boxShadow: currentLang === 'vi' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none', fontWeight: currentLang === 'vi' ? 'bold' : 'normal', color: currentLang === 'vi' ? '#0050b8' : '#64748b', position: 'relative', cursor: 'pointer' }}
              >
                Tiếng Việt (VI)
                {missingViId && currentLang !== 'vi' && <span className="lang-warning-dot" style={{ position: 'absolute', top: '5px', right: '5px', width: '6px', height: '6px', borderRadius: '50%', background: '#ef4444' }} title="Bấm để đến block thiếu dịch"></span>}
              </button>
              
              <button 
                onClick={() => {
                  setCurrentLang("en");
                  if (missingEnId) scrollToSection(missingEnId);
                }}
                style={{ flex: 1, padding: '8px', border: 'none', borderRadius: '6px', background: currentLang === 'en' ? '#ffffff' : 'transparent', boxShadow: currentLang === 'en' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none', fontWeight: currentLang === 'en' ? 'bold' : 'normal', color: currentLang === 'en' ? '#0050b8' : '#64748b', position: 'relative', cursor: 'pointer' }}
              >
                English (EN)
                {missingEnId && currentLang !== 'en' && <span className="lang-warning-dot" style={{ position: 'absolute', top: '5px', right: '5px', width: '6px', height: '6px', borderRadius: '50%', background: '#ef4444' }} title="Click to jump to missing translation"></span>}
              </button>
            </div>

            <div
              className="pb-btn-group-mini"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                justifyContent: "space-between",
              }}
            >
              <button
                onClick={() => addSection("main_hero")}
                className="pb-tool-btn"
                style={{ flex: "1 0 30%" }}
              >
                <FaPlayCircle /> Hero
              </button>
              <button
                onClick={() => addSection("zigzag")}
                className="pb-tool-btn"
                style={{ flex: "1 0 30%" }}
              >
                <FaList /> Zigzag
              </button>
              <button
                onClick={() => addSection("index_block")}
                className="pb-tool-btn"
                style={{ flex: "1 0 30%" }}
              >
                <FaTh /> Index
              </button>
              <button
                onClick={() => addSection("tab_feature")}
                className="pb-tool-btn"
                style={{ flex: "1 0 30%" }}
              >
                <FaHeading /> Tab
              </button>
              <button
                onClick={() => addSection("hero_feature")}
                className="pb-tool-btn"
                style={{ flex: "1 0 45%" }}
              >
                <FaThLarge /> Feature
              </button>
              <button
                onClick={() => addSection("accessory_block")}
                className="pb-tool-btn"
                style={{ flex: "1 0 45%" }}
              >
                <FaLayerGroup /> Accessory
              </button>
              <button
                onClick={() => addSection("grid_feature")}
                className="pb-tool-btn"
                style={{ flex: "1 0 45%" }}
              >
                <FaThLarge /> Grid Feature
              </button>
              <button
                onClick={() => addSection("mini_compare")}
                className="pb-tool-btn"
                style={{ flex: "1 0 45%" }}
              >
                <FaTable /> Mini Compare
              </button>
              <button
                onClick={() => addSection("title_block")}
                className="pb-tool-btn"
                style={{ flex: "1 0 45%" }}
              >
                <FaHeading /> Header Title
              </button>
            </div>
            {selectedIds.length > 0 && (
              <div style={{ marginTop: "10px" }}>
                <select
                  className="pb-tool-btn highlight"
                  style={{
                    width: "100%",
                    appearance: "none",
                    textAlign: "center",
                  }}
                  onChange={(e) => {
                    if (e.target.value !== "") {
                      handleGroupAction(e.target.value);
                      e.target.value = ""; // Reset sau khi chọn
                    }
                  }}
                  defaultValue=""
                >
                  <option value="" disabled>
                    📁 Thao tác Nhóm ({selectedIds.length})...
                  </option>
                  <option value="NEW" style={{ fontWeight: "bold", color: "#00886a" }}>
                    ➕ Tạo nhóm mới
                  </option>
                  {/* Liệt kê các nhóm đang có */}
                  {sections.filter((s) => s.type === "group").map((g) => (
                    <option key={g.id} value={g.id}>
                      ↳ Gộp vào: {g.adminTitle || g.title || "Nhóm không tên"}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="pb-sidebar-list">
            {sections
              .filter((sec) => !sec.parent_id)
              .map((sec) => renderSidebarItem(sec))}
          </div>
        </div>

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
