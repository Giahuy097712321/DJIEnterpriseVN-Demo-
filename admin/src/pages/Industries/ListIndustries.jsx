import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { FaEdit, FaTrash, FaPlus, FaSyncAlt, FaSearch, FaChevronDown } from "react-icons/fa";
import "./ListIndustries.css";

const API_URL = "http://localhost:5000";

// --- HÀM TẠO SLUG ---
const toSlug = (str) => {
  if (!str) return "";
  str = str.toLowerCase();
  str = str.replace(/(à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ)/g, 'a');
  str = str.replace(/(è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ)/g, 'e');
  str = str.replace(/(ì|í|ị|ỉ|ĩ)/g, 'i');
  str = str.replace(/(ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ)/g, 'o');
  str = str.replace(/(ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ)/g, 'u');
  str = str.replace(/(ỳ|ý|ỵ|ỷ|ỹ)/g, 'y');
  str = str.replace(/(đ)/g, 'd');
  str = str.replace(/([^0-9a-z-\s])/g, '');
  str = str.replace(/(\s+)/g, '-');
  str = str.replace(/^-+/g, '');
  str = str.replace(/-+$/g, '');
  return str;
};

// --- COMPONENT: SELECT CHA CÓ TÌM KIẾM (XỊN XÒ) ---
const ParentSelector = ({ options, value, onChange, disabledId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  // Lọc options theo từ khóa tìm kiếm
  const filteredOptions = options.filter(opt => 
    opt.name.toLowerCase().includes(search.toLowerCase())
  );

  // Tìm tên của item đang chọn để hiển thị
  const selectedLabel = options.find(opt => opt.id == value)?.name || "-- Là mục gốc (Level 1) --";

  return (
    <div className="custom-select-container" ref={wrapperRef}>
      {/* Nút bấm mở dropdown */}
      <div className="custom-select-trigger" onClick={() => setIsOpen(!isOpen)}>
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {selectedLabel.replace(/--/g, '')} {/* Xóa dấu gạch khi hiển thị ở ô chọn */}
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
            onClick={() => { onChange(""); setIsOpen(false); }}
          >
            -- Là mục gốc (Level 1) --
          </div>

          {/* Các Option từ dữ liệu */}
          {filteredOptions.length > 0 ? filteredOptions.map(opt => {
             const isDisabled = opt.id === disabledId;
             return (
                <div 
                    key={opt.id} 
                    className={`custom-option ${value === opt.id ? "selected" : ""} ${isDisabled ? "disabled" : ""}`}
                    onClick={() => {
                        if (!isDisabled) {
                            onChange(opt.id);
                            setIsOpen(false);
                        }
                    }}
                    style={{ paddingLeft: `${(opt.level * 20) + 12}px` }} // Thụt đầu dòng bằng padding
                >
                    {/* Hiển thị icon folder cho đẹp */}
                    {opt.level > 0 && <span style={{color: '#ccc', marginRight: 5}}>└─</span>}
                    {opt.name.replace(/-- /g, '')} {/* Xóa dấu gạch trong data gốc */}
                </div>
             );
          }) : (
            <div style={{padding: 10, textAlign:'center', color:'#999'}}>Không tìm thấy</div>
          )}
        </div>
      )}
    </div>
  );
};

// --- COMPONENT ĐỆ QUY: INDUSTRY NODE (Giữ nguyên) ---
const IndustryNode = ({ node, level, onEdit, onDelete }) => {
  const [isOpen, setIsOpen] = useState(level === 0);
  const children = node.content || node.items || node.children || [];
  const hasChildren = children.length > 0;
  const displayName = node.name || node.title || node.label || "Không tên";
  
  let displayPath = node.slug || "";
  if (!displayPath && node.footerLink) {
    displayPath = typeof node.footerLink === "string" ? node.footerLink : node.footerLink.path;
  }
  const nodeClass = level === 0 ? "level-0" : "level-other";
  const expandedClass = isOpen ? "expanded" : "";

  return (
    <div className={`tree-node ${nodeClass} ${expandedClass}`}>
      <div 
        className="node-content" 
        onClick={(e) => { if (hasChildren) { e.stopPropagation(); setIsOpen(!isOpen); } }}
      >
        <div className="node-left">
          <span className="drag-handle">{level === 0 ? "☰" : "⠿"}</span>
          <span className="node-name">{displayName}</span>
          {hasChildren && <span className="node-count">({children.length})</span>}
        </div>
        <div className="node-right">
          {displayPath && <span className="node-slug">{displayPath}</span>}
          <div className="ind-actions" onClick={(e) => e.stopPropagation()}> 
            <button className="btn-sm btn-edit" onClick={() => onEdit(node)} title="Sửa"><FaEdit size={14} /></button>
            <button className="btn-sm btn-delete" onClick={() => onDelete(node.id)} title="Xóa"><FaTrash size={14} /></button>
          </div>
          <div className={`toggle-icon ${isOpen ? 'expanded' : ''} ${!hasChildren ? 'hidden' : ''}`}>▼</div>
        </div>
      </div>
      {isOpen && hasChildren && (
        <div className="node-children">
          {children.map((child) => (
            <IndustryNode key={child.id || Math.random()} node={child} level={level + 1} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
};

// --- COMPONENT CHÍNH ---
export default function ListIndustries() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: "", name: "", slug: "", parentId: "", description: "",
    image: "", heroImage: "", footerLabel: "", footerLink: ""
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/industries`);
      const result = await res.json();
      if (result.success && result.data) setData(result.data);
    } catch (err) {
      toast.error("Lỗi kết nối server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleNameChange = (e) => {
    const newName = e.target.value;
    if (!isEditing || formData.slug === "") {
        setFormData(prev => ({ ...prev, name: newName, slug: toSlug(newName) }));
    } else {
        setFormData(prev => ({ ...prev, name: newName }));
    }
  };

  const handleReset = () => {
    setIsEditing(false);
    setFormData({ id: "", name: "", slug: "", parentId: "", description: "", image: "", heroImage: "", footerLabel: "", footerLink: "" });
  };

  const handleEditClick = (item) => {
    setIsEditing(true);
    setFormData({
      id: item.id,
      name: item.name || item.title || item.label,
      slug: item.slug || "",
      parentId: item.parentId || "", 
      description: item.description || "",
      image: item.image || "",
      heroImage: item.heroImage || "",
      footerLabel: item.footerLabel || "",
      footerLink: typeof item.footerLink === 'string' ? item.footerLink : item.footerLink?.path || ""
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalSlug = formData.slug || toSlug(formData.name);
    const payload = { ...formData, slug: finalSlug };
    const url = isEditing 
        ? `${API_URL}/api/industries/update/${formData.id}`
        : `${API_URL}/api/industries/create`;
    
    try {
        const res = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (result.success) {
            toast.success(isEditing ? "Cập nhật thành công!" : "Tạo mới thành công!");
            handleReset(); 
            fetchData();   
        } else {
            toast.error(result.message || "Có lỗi xảy ra");
        }
    } catch (err) {
        toast.error("Lỗi kết nối server");
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Bạn có chắc chắn muốn xóa?")) return;
    try {
        const res = await fetch(`${API_URL}/api/industries/delete/${id}`, { method: "DELETE" });
        const result = await res.json();
        if(result.success) { toast.success("Đã xóa!"); fetchData(); }
        else { toast.error(result.message || "Xóa thất bại"); }
    } catch (err) { toast.error("Lỗi xóa dữ liệu"); }
  };

  // Helper Flatten Select (Cập nhật để lưu level)
  const flattenForSelect = (nodes, level = 0, result = []) => {
    nodes.forEach(node => {
        // Lưu cả level vào đây để component Select dùng
        result.push({ id: node.id, name: node.name || node.title, level: level });
        const children = node.content || node.items || node.children || [];
        if (children.length > 0) flattenForSelect(children, level + 1, result);
    });
    return result;
  };
  const selectOptions = flattenForSelect(data);

  return (
    <div className="ind-container">
      {/* FORM */}
      <div className="ind-panel-form">
        <div className="form-title">
            {isEditing ? `Sửa #${formData.id}` : "Thêm Lĩnh Vực Mới"}
            {isEditing && <button className="btn-secondary" onClick={handleReset}>Hủy</button>}
        </div>
        
        <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label className="form-label">Tên lĩnh vực <span style={{color:'red'}}>*</span></label>
                <input 
                    className="form-control" 
                    required
                    value={formData.name}
                    onChange={handleNameChange}
                    placeholder="Ví dụ: Nông Nghiệp"
                />
            </div>

            <div className="form-group">
                <label className="form-label">
                    Đường dẫn (Slug)
                    <span 
                        style={{fontSize:11, color:'#0050b8', marginLeft: 8, cursor:'pointer'}}
                        onClick={() => setFormData({...formData, slug: toSlug(formData.name)})}
                        title="Tạo lại slug từ tên"
                    >
                        <FaSyncAlt style={{verticalAlign:'middle'}}/> Auto
                    </span>
                </label>
                <input 
                    className="form-control" 
                    value={formData.slug}
                    onChange={e => setFormData({...formData, slug: e.target.value})}
                />
            </div>

            {/* --- THAY THẾ SELECT CŨ BẰNG PARENT SELECTOR MỚI --- */}
            <div className="form-group">
                <label className="form-label">Thuộc mục cha</label>
                <ParentSelector 
                    options={selectOptions}
                    value={formData.parentId}
                    onChange={(val) => setFormData({...formData, parentId: val})}
                    disabledId={isEditing ? formData.id : null} // Không cho chọn chính nó
                />
            </div>

            <div className="form-group">
                <label className="form-label">Mô tả</label>
                <textarea className="form-control" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>
            <div className="form-group">
                <label className="form-label">Link Ảnh Thumbnail</label>
                <input className="form-control" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} />
            </div>
            <div className="form-group">
                <label className="form-label">Link Ảnh Bìa (Hero)</label>
                <input className="form-control" value={formData.heroImage} onChange={e => setFormData({...formData, heroImage: e.target.value})} />
            </div>

            <button type="submit" className="btn-primary">
                {isEditing ? "Lưu Thay Đổi" : <><FaPlus style={{ marginRight: "5px", marginBottom: "-2px" }} /> Tạo Mới</>}
            </button>
        </form>
      </div>

      {/* LIST */}
      <div className="ind-panel-list">
        {loading ? <div style={{textAlign:'center', marginTop:50, color:'#888'}}>Đang tải...</div> : 
           (data.length === 0 ? <div style={{textAlign:'center', padding:20}}>Chưa có dữ liệu</div> : 
           data.map(rootNode => <IndustryNode key={rootNode.id} node={rootNode} level={0} onEdit={handleEditClick} onDelete={handleDelete} />))
        }
      </div>
    </div>
  );
}