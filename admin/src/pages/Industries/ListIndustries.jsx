import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom"; 
import { toast } from "react-toastify";
import { FaEdit, FaTrash, FaSyncAlt, FaChevronDown, FaInfoCircle, FaFileAlt } from "react-icons/fa";
import "./ListIndustries.css";

const API_URL = "http://localhost:5000";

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

// --- COMPONENT ĐỆ QUY: INDUSTRY NODE (CÓ DEBUG) ---
const IndustryNode = ({ node, level, onEdit, onDelete }) => {
  const [isOpen, setIsOpen] = useState(level === 0);
  const children = node.content || node.items || node.children || [];
  const hasChildren = children.length > 0;
  const displayName = node.name || node.title || node.label || "Không tên";
  
  // Kiểm tra Slug
  const hasSlug = node.slug && node.slug.trim() !== "";

  // [DEBUG]: In ra màn hình để kiểm tra
  // Nếu level > 0 mà không thấy nút => Slug bị rỗng
  const debugInfo = `(Lvl:${level} | Slug:${node.slug || "RỖNG"})`;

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
          <span className="node-name">
            {displayName} 
            {/* Hiển thị thông tin Debug màu đỏ */}
            <span style={{fontSize: 10, color: 'red', marginLeft: 10}}>{debugInfo}</span>
          </span>
          {hasChildren && <span className="node-count">({children.length})</span>}
        </div>
        <div className="node-right">
          {hasSlug && <span className="node-slug">{node.slug}</span>}
          <div className="ind-actions" onClick={(e) => e.stopPropagation()}> 
            
            {/* ĐIỀU KIỆN HIỂN THỊ NÚT: Phải có Slug và Level > 0 */}
            {level > 0 && hasSlug ? (
                <Link 
                    to={`/industries/details/${node.slug}`} 
                    className="btn-sm" 
                    style={{
                        backgroundColor: '#17a2b8', 
                        color: 'white', 
                        marginRight: 5, 
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none'
                    }}
                    title="Biên tập chi tiết"
                    onClick={(e) => e.stopPropagation()} 
                >
                    <FaFileAlt size={14} />
                </Link>
            ) : (
                // Nếu không đủ điều kiện, hiện một dấu chấm than để biết
                level > 0 && <span title="Thiếu Slug" style={{marginRight:5, fontSize:10, color:'orange'}}>⚠️ Thiếu Slug</span>
            )}

            <button className="btn-sm btn-edit" onClick={() => onEdit(node)}><FaEdit size={14} /></button>
            <button className="btn-sm btn-delete" onClick={() => onDelete(node.id)}><FaTrash size={14} /></button>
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

  const handleEditClick = async (item) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsEditing(true);
    try {
        const res = await fetch(`${API_URL}/api/industries/${item.id}`);
        const result = await res.json();
        if (result.success && result.data) {
            const detail = result.data;
            setFormData({
                id: detail.id,
                name: detail.name,
                slug: detail.slug || "",
                parentId: detail.parentId || "", 
                description: detail.description || "",
                image: detail.image || "",
                heroImage: detail.heroImage || "",
                footerLabel: detail.footerLabel || "",
                footerLink: detail.footerLink || ""
            });
        } else {
            toast.error("Không tải được chi tiết nội dung");
        }
    } catch (err) {
        console.error(err);
        toast.error("Lỗi khi tải thông tin chi tiết");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      {isEditing ? (
        <div className="ind-panel-form">
          <div className="form-title">
              Chỉnh Sửa Lĩnh Vực: {formData.name}
              <button className="btn-secondary" onClick={handleReset} style={{float: 'right'}}>Hủy</button>
          </div>
          <form onSubmit={handleSubmit}>
              <div className="form-group">
                  <label className="form-label">Tên lĩnh vực</label>
                  <input className="form-control" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="form-group">
                  <label className="form-label">
                      Đường dẫn (Slug)
                      <span style={{fontSize:11, color:'#0050b8', marginLeft: 8, cursor:'pointer'}} onClick={() => setFormData({...formData, slug: toSlug(formData.name)})}>
                          <FaSyncAlt style={{verticalAlign:'middle'}}/> Làm mới
                      </span>
                  </label>
                  <input className="form-control" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} />
              </div>
              <div className="form-group">
                  <label className="form-label">Thuộc mục cha</label>
                  <ParentSelector options={selectOptions} value={formData.parentId} onChange={(val) => setFormData({...formData, parentId: val})} disabledId={formData.id} />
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
              <button type="submit" className="btn-primary">Cập Nhật Thay Đổi</button>
          </form>
        </div>
      ) : (
        <div className="ind-panel-form" style={{ textAlign: 'center', background: 'transparent', boxShadow: 'none' }}>
            <FaInfoCircle size={30} color="#adb5bd" style={{marginBottom: 10}} />
            <p style={{ color: '#888', fontSize: '14px' }}>Chọn biểu tượng <FaEdit size={12}/> để sửa cơ bản.<br/>Chọn biểu tượng <FaFileAlt size={12}/> để sửa nội dung chi tiết.</p>
        </div>
      )}
      <div className="ind-panel-list">
        {loading ? <div style={{textAlign:'center', marginTop:50, color:'#888'}}>Đang tải...</div> : 
           (data.length === 0 ? <div style={{textAlign:'center', padding:20}}>Chưa có dữ liệu</div> : 
           data.map(rootNode => <IndustryNode key={rootNode.id} node={rootNode} level={0} onEdit={handleEditClick} onDelete={handleDelete} />))
        }
      </div>
    </div>
  );
}