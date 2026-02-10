import { useState, useEffect, useRef } from "react";
import {
  FaImage,
  FaLink,
  FaPlus,
  FaTag,
  FaExternalLinkAlt,
  FaChevronDown,
} from "react-icons/fa";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./addIndustries.css";

const API_URL = "http://localhost:5000";

// --- COMPONENT: SELECT CHA CÓ TÌM KIẾM (Copy từ ListIndustries sang) ---
const ParentSelector = ({ options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lọc options theo từ khóa tìm kiếm
  const filteredOptions = options.filter((opt) =>
    opt.name.toLowerCase().includes(search.toLowerCase()),
  );

  // Tìm tên của item đang chọn để hiển thị
  const selectedLabel =
    options.find((opt) => opt.id == value)?.name ||
    "-- Mặc định (Ngành Nghề - ID:1) --";

  return (
    <div className="custom-select-container" ref={wrapperRef}>
      {/* Nút bấm mở dropdown */}
      <div
        className="custom-select-trigger form-input"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span
          style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {selectedLabel.replace(/--/g, "")}
        </span>
        <FaChevronDown className="arrow-down" />
      </div>

      {/* Danh sách xổ xuống */}
      {isOpen && (
        <div className="custom-select-options">
          {/* Ô tìm kiếm */}
          <div className="custom-select-search">
            <input
              autoFocus
              type="text"
              placeholder="Tìm kiếm mục cha..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Option Mặc định (Root) */}
          <div
            className={`custom-option ${value === "" ? "selected" : ""}`}
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
          >
            -- Mặc định (Ngành Nghề - ID:1) --
          </div>

          {/* Các Option từ dữ liệu */}
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt) => (
              <div
                key={opt.id}
                className={`custom-option ${value === opt.id ? "selected" : ""}`}
                onClick={() => {
                  onChange(opt.id);
                  setIsOpen(false);
                }}
                style={{ paddingLeft: `${opt.level * 20 + 12}px` }}
              >
                {opt.level > 0 && (
                  <span style={{ color: "#ccc", marginRight: 5 }}>└─</span>
                )}
                {opt.name}
              </div>
            ))
          ) : (
            <div style={{ padding: 10, textAlign: "center", color: "#999" }}>
              Không tìm thấy
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// --- HÀM LÀM PHẲNG DỮ LIỆU (Cập nhật logic Level) ---
const flattenIndustries = (nodes, level = 0, result = []) => {
  if (!Array.isArray(nodes)) return result;

  nodes.forEach((node) => {
    const displayName = node.name || node.title || node.label || "Không tên";
    result.push({
      id: node.id,
      name: displayName, // Dùng 'name' thay vì 'displayName' cho đồng bộ ParentSelector
      level: level, // Lưu level để thụt đầu dòng
    });

    const children = node.content || node.items || node.children || [];
    if (children.length > 0) {
      flattenIndustries(children, level + 1, result);
    }
  });

  return result;
};

const AddIndustries = () => {
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [footerLabel, setFooterLabel] = useState("");
  const [footerLink, setFooterLink] = useState("");

  const [parentsList, setParentsList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/industries`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          // Gọi hàm flatten mới (có level)
          const flatList = flattenIndustries(res.data);
          setParentsList(flatList);
        }
      })
      .catch(() => toast.error("Lỗi khi tải dữ liệu lĩnh vực"));
  }, []);

  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/([^0-9a-z-\s])/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);
    const newSlug = generateSlug(val);
    setSlug(newSlug);
    if (!footerLink) {
      setFooterLink(`/industries/${newSlug}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name: name.trim(),
      parentId: parentId === "" ? null : parseInt(parentId),
      slug: slug.trim(),
      description: description.trim(),
      image: imageUrl.trim(),
      heroImage: heroImageUrl.trim(),
      footerLabel:
        footerLabel.trim() || `Tìm hiểu thêm về các giải pháp ${name} >`,
      footerLink: footerLink.trim() || `/industries/${slug}`,
    };

    try {
      const res = await fetch(`${API_URL}/api/industries/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Thêm lĩnh vực thành công");
        setName("");
        setSlug("");
        setDescription("");
        setImageUrl("");
        setHeroImageUrl("");
        setParentId("");
        setFooterLabel("");
        setFooterLink("");
      } else {
        toast.error(data.message || "Thêm thất bại");
      }
    } catch (error) {
      toast.error("Lỗi kết nối server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-industries-container">
      <h2 className="page-title">Thêm Mới Ngành Nghề / Ứng Dụng</h2>

      <form onSubmit={handleSubmit} className="add-ind-form">
        <div className="form-row">
          {/* 1. CHỌN CHA (DÙNG COMPONENT MỚI) */}
          <div className="form-group flex-1">
            <label className="form-label">Thuộc mục cha</label>
            <ParentSelector
              options={parentsList}
              value={parentId}
              onChange={(val) => setParentId(val)}
            />
          </div>

          {/* 2. TÊN */}
          <div className="form-group flex-1">
            <label className="form-label">
              Tên lĩnh vực <span style={{ color: "red" }}>*</span>
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Năng lượng sạch"
              value={name}
              onChange={handleNameChange}
              required
              className="form-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            <FaLink /> Đường dẫn (Slug URL)
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="form-input slug"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Mô tả chi tiết</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="form-input"
            placeholder="Nhập mô tả cho lĩnh vực..."
          />
        </div>

        <div className="form-row">
          <div className="form-group flex-1">
            <label className="form-label">
              <FaImage /> Link Ảnh Thumbnail
            </label>
            <input
              type="text"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="form-input"
            />
          </div>
          <div className="form-group flex-1">
            <label className="form-label">
              <FaImage /> Link Ảnh Bìa (Hero)
            </label>
            <input
              type="text"
              placeholder="https://..."
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              className="form-input"
            />
          </div>
        </div>

        <div className="form-row footer-section">
          <div className="form-group flex-1">
            <label className="form-label">
              <FaTag /> Nhãn Footer (Ví dụ: Tìm hiểu thêm...)
            </label>
            <input
              type="text"
              value={footerLabel}
              onChange={(e) => setFooterLabel(e.target.value)}
              className="form-input"
              placeholder={`Tự động: Tìm hiểu thêm về các giải pháp ${name}`}
            />
          </div>
          <div className="form-group flex-1">
            <label className="form-label">
              <FaExternalLinkAlt /> Link Footer (Đường dẫn trang)
            </label>
            <input
              type="text"
              value={footerLink}
              onChange={(e) => setFooterLink(e.target.value)}
              className="form-input"
              placeholder={`Tự động: /industries/${slug}`}
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-submit">
          {loading ? (
            "Đang xử lý..."
          ) : (
            <>
              <FaPlus style={{ marginRight: "5px" }} /> Thêm Dữ Liệu
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default AddIndustries;
