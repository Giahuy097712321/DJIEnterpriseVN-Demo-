import { useState, useEffect, useRef } from "react";
import { FaImage, FaLink, FaPlus, FaTag, FaExternalLinkAlt, FaChevronDown } from "react-icons/fa";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom"; // Hook chuyển trang
import "react-toastify/dist/ReactToastify.css";

import "./addIndustries.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// --- HÀM TẠO SLUG CHUẨN (FIX LỖI 404) ---
const generateSlug = (str) => {
  if (!str) return "";
  str = str.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Bỏ dấu tiếng Việt
    .replace(/[đĐ]/g, "d")
    .replace(/([^0-9a-z-\s])/g, "") // Xóa ký tự đặc biệt
    .replace(/(\s+)/g, "-")         // Thay khoảng trắng bằng dấu gạch ngang
    .replace(/^-+/g, "")            // Xóa gạch ngang đầu
    .replace(/-+$/g, "");           // Xóa gạch ngang cuối
  return str;
};

// --- COMPONENT SELECT (Giữ nguyên) ---
const ParentSelector = ({ options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt => opt.name.toLowerCase().includes(search.toLowerCase()));
  const selectedLabel = options.find(opt => opt.id == value)?.name || "-- Mặc định (Ngành Nghề - ID:1) --";

  return (
    <div className="custom-select-container" ref={wrapperRef}>
      <div className="custom-select-trigger form-input" onClick={() => setIsOpen(!isOpen)}>
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {selectedLabel.replace(/--/g, "")}
        </span>
        <FaChevronDown className="arrow-down" />
      </div>
      {isOpen && (
        <div className="custom-select-options">
          <div className="custom-select-search">
            <input autoFocus type="text" placeholder="Tìm kiếm..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className={`custom-option ${value === "" ? "selected" : ""}`} onClick={() => { onChange(""); setIsOpen(false); }}>
            -- Mặc định (Ngành Nghề - ID:1) --
          </div>
          {filteredOptions.length > 0 ? filteredOptions.map(opt => (
            <div key={opt.id} className={`custom-option ${value === opt.id ? "selected" : ""}`} onClick={() => { onChange(opt.id); setIsOpen(false); }} style={{ paddingLeft: `${opt.level * 20 + 12}px` }}>
              {opt.level > 0 && <span style={{ color: "#ccc", marginRight: 5 }}>└─</span>}
              {opt.name}
            </div>
          )) : <div style={{ padding: 10, textAlign: "center", color: "#999" }}>Không tìm thấy</div>}
        </div>
      )}
    </div>
  );
};

// --- HÀM LÀM PHẲNG DỮ LIỆU (CÓ SLUG ĐỂ REDIRECT) ---
const flattenIndustries = (nodes, level = 0, result = [], inheritedParentId = null) => {
  if (!Array.isArray(nodes)) return result;
  nodes.forEach(node => {
    const displayName = node.name || node.title || node.label || "Không tên";
    // Tự động gán parentId nếu API thiếu
    const effectiveParentId = node.parentId || inheritedParentId;
    
    result.push({
      id: node.id,
      name: displayName,
      level: level,
      slug: node.slug,         // Lưu slug để tìm đường về
      parentId: effectiveParentId 
    });
    const children = node.content || node.items || node.children || [];
    if (children.length > 0) flattenIndustries(children, level + 1, result, node.id);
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
  const navigate = useNavigate();

  // Load danh sách cha để chọn
  useEffect(() => {
    fetch(`${API_URL}/api/industries`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          const flatList = flattenIndustries(res.data);
          setParentsList(flatList);
        }
      })
      .catch(() => toast.error("Lỗi tải danh mục"));
  }, []);

  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);
    // Tự động tạo slug chuẩn khi nhập tên
    const newSlug = generateSlug(val);
    setSlug(newSlug);
    // Tự động tạo footer link
    if (!footerLink) setFooterLink(`/industries/${newSlug}`);
  };

  // --- LOGIC TÌM TRANG CHỦ (ROOT SLUG) ĐỂ CHUYỂN HƯỚNG ---
  const findRootSlug = (currentId) => {
    if (!currentId || currentId == 1) return null;
    const currentItem = parentsList.find(p => p.id === parseInt(currentId));
    
    if (!currentItem) return null;

    // Nếu cha là 1 (Gốc) -> Item này là Level 2 -> Lấy slug của nó
    if (currentItem.parentId == 1 || !currentItem.parentId) {
        return currentItem.slug;
    }
    // Nếu sâu hơn, đệ quy tìm lên trên
    return findRootSlug(currentItem.parentId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Đảm bảo slug luôn có giá trị hợp lệ
    const finalSlug = slug ? generateSlug(slug) : generateSlug(name);

    const payload = {
      name: name.trim(),
      parentId: parentId === "" ? null : parseInt(parentId),
      slug: finalSlug,
      description: description.trim(),
      image: imageUrl.trim(),
      heroImage: heroImageUrl.trim(),
      footerLabel: footerLabel.trim() || `Tìm hiểu thêm về các giải pháp ${name} >`,
      footerLink: footerLink.trim() || `/industries/${finalSlug}`,
    };

    try {
      const res = await fetch(`${API_URL}/api/industries/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Thêm thành công! Đang chuyển đến trang chi tiết...");
        
        // --- CHUYỂN HƯỚNG THÔNG MINH ---
        setTimeout(() => {
          let targetSlug = "";

          // 1. Nếu tạo trang chính (Level 2) -> Đến trang chính đó
          if (parentId === "" || parentId == 1) {
            targetSlug = finalSlug;
          } 
          // 2. Nếu tạo mục con -> Tìm slug của cha (Level 2) để quay về
          else {
            const rootSlug = findRootSlug(parentId);
            targetSlug = rootSlug || finalSlug; 
          }

          if (targetSlug) {
            console.log("Redirecting to:", `/industries/${targetSlug}`);
            navigate(`/industries/${targetSlug}`);
          }
        }, 1500);

        // Reset form
        setName(""); setSlug(""); setDescription("");
        setImageUrl(""); setHeroImageUrl(""); setParentId("");
        setFooterLabel(""); setFooterLink("");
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
          <div className="form-group flex-1">
            <label className="form-label">Thuộc mục cha</label>
            <ParentSelector 
                options={parentsList}
                value={parentId}
                onChange={(val) => setParentId(val)}
            />
          </div>
          <div className="form-group flex-1">
            <label className="form-label">Tên lĩnh vực <span style={{ color: "red" }}>*</span></label>
            <input type="text" placeholder="Ví dụ: Năng lượng sạch" value={name} onChange={handleNameChange} required className="form-input" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label"><FaLink /> Đường dẫn (Slug URL)</label>
          <input 
            type="text" 
            value={slug} 
            onChange={(e) => setSlug(e.target.value)} 
            className="form-input slug"
            placeholder="duong-dan-tu-dong"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Mô tả chi tiết</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="form-input" placeholder="Nhập mô tả..." />
        </div>

        <div className="form-row">
          <div className="form-group flex-1">
            <label className="form-label"><FaImage /> Link Ảnh Thumbnail</label>
            <input type="text" placeholder="https://..." value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="form-input" />
          </div>
          <div className="form-group flex-1">
            <label className="form-label"><FaImage /> Link Ảnh Bìa (Hero)</label>
            <input type="text" placeholder="https://..." value={heroImageUrl} onChange={(e) => setHeroImageUrl(e.target.value)} className="form-input" />
          </div>
        </div>

        <div className="form-row footer-section">
          <div className="form-group flex-1">
            <label className="form-label"><FaTag /> Nhãn Footer</label>
            <input type="text" value={footerLabel} onChange={(e) => setFooterLabel(e.target.value)} className="form-input" placeholder={`Tự động...`} />
          </div>
          <div className="form-group flex-1">
            <label className="form-label"><FaExternalLinkAlt /> Link Footer</label>
            <input type="text" value={footerLink} onChange={(e) => setFooterLink(e.target.value)} className="form-input" placeholder={`Tự động...`} />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-submit">
          {loading ? "Đang xử lý..." : <><FaPlus style={{ marginRight: "5px" }} /> Thêm Dữ Liệu</>}
        </button>
      </form>
    </div>
  );
};

export default AddIndustries;