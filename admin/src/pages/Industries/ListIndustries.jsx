import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { FaEdit, FaTrash, FaSyncAlt, FaChevronDown, FaInfoCircle } from "react-icons/fa";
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

// --- COMPONENT: SELECT CHA CÓ TÌM KIẾM ---
const ParentSelector = ({ options, value, onChange, disabledId }) => {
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
  }, [wrapperRef]);

  const filteredOptions = options.filter(opt => 
    opt.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedLabel = options.find(opt => opt.id == value)?.name || "-- Là mục gốc (Level 1) --";

  return (
    <div className="custom-select-container" ref={wrapperRef}>
      <div className="custom-select-trigger" onClick={() => setIsOpen(!isOpen)}>
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {selectedLabel.replace(/--/g, '')}
        </span>
        <FaChevronDown className="arrow-down" />
      </div>

      {isOpen && (
        <div className="custom-select-options">
          <div className="custom-select-search">
            <input 
                autoFocus
                type="text" 
                placeholder="Tìm kiếm mục cha..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div 
            className={`custom-option ${value === "" ? "selected" : ""}`}
            onClick={() => { onChange(""); setIsOpen(false); }}
          >
            -- Là mục gốc (Level 1) --
          </div>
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
                    style={{ paddingLeft: `${(opt.level * 20) + 12}px` }}
                >
                    {opt.level > 0 && <span style={{color: '#ccc', marginRight: 5}}>└─</span>}
                    {opt.name.replace(/-- /g, '')}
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

// --- COMPONENT ĐỆ QUY: INDUSTRY NODE ---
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
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Tự động cuộn lên Form sửa
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Luôn sử dụng API Update
    const url = `${API_URL}/api/industries/update/${formData.id}`;
    
    try {
        const res = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        });
        const result = await res.json();
        if (result.success) {
            toast.success("Cập nhật thành công!");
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
        if(result.success) { 
          toast.success("Đã xóa!"); 
          if(formData.id === id) handleReset();
          fetchData(); 
        }
        else { toast.error(result.message || "Xóa thất bại"); }
    } catch (err) { toast.error("Lỗi xóa dữ liệu"); }
  };

  const flattenForSelect = (nodes, level = 0, result = []) => {
    nodes.forEach(node => {
        result.push({ id: node.id, name: node.name || node.title, level: level });
        const children = node.content || node.items || node.children || [];
        if (children.length > 0) flattenForSelect(children, level + 1, result);
    });
    return result;
  };
  const selectOptions = flattenForSelect(data);

  return (
    <div className="ind-container">
      {/* FORM CHỈ HIỂN THỊ KHI ĐANG SỬA */}
      {isEditing ? (
        <div className="ind-panel-form">
          <div className="form-title">
              Chỉnh Sửa Lĩnh Vực: {formData.name}
              <button className="btn-secondary" onClick={handleReset} style={{float: 'right'}}>Hủy</button>
          </div>
          
          <form onSubmit={handleSubmit}>
              <div className="form-group">
                  <label className="form-label">Tên lĩnh vực</label>
                  <input 
                      className="form-control" 
                      required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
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
                          <FaSyncAlt style={{verticalAlign:'middle'}}/> Làm mới
                      </span>
                  </label>
                  <input 
                      className="form-control" 
                      value={formData.slug}
                      onChange={e => setFormData({...formData, slug: e.target.value})}
                  />
              </div>

              <div className="form-group">
                  <label className="form-label">Thuộc mục cha</label>
                  <ParentSelector 
                      options={selectOptions}
                      value={formData.parentId}
                      onChange={(val) => setFormData({...formData, parentId: val})}
                      disabledId={formData.id} 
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
                  Cập Nhật Thay Đổi
              </button>
          </form>
        </div>
      ) : (
        <div className="ind-panel-form" style={{ textAlign: 'center', background: 'transparent', boxShadow: 'none' }}>
            <FaInfoCircle size={30} color="#adb5bd" style={{marginBottom: 10}} />
            <p style={{ color: '#888', fontSize: '14px' }}>
                Chọn biểu tượng <FaEdit size={12}/> bên cạnh lĩnh vực <br/> trong danh sách để bắt đầu chỉnh sửa.
            </p>
        </div>
      )}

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