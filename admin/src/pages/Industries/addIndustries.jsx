import { useState, useEffect } from "react";
import { FaImage, FaLink } from "react-icons/fa";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./addIndustries.css";

const API_URL = "http://localhost:5000";

// --- HÀM LÀM PHẲNG CÂY DỮ LIỆU ---
const flattenIndustries = (nodes, prefix = "") => {
  let result = [];
  if (!Array.isArray(nodes)) return result;

  nodes.forEach(node => {
    // Ưu tiên các trường name, title, label
    const displayName = node.name || node.title || node.label || "Không tên";
    result.push({
      id: node.id,
      displayName: `${prefix}${displayName}`
    });

    // Tìm con (chấp nhận mọi key phổ biến)
    const children = node.content || node.items || node.children || [];
    if (children.length > 0) {
      const childrenResult = flattenIndustries(children, prefix + "-- ");
      result = [...result, ...childrenResult];
    }
  });

  return result;
};

const AddIndustries = () => {
  // --- STATE ---
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");

  const [parentsList, setParentsList] = useState([]);
  const [loading, setLoading] = useState(false);

  // --- GỌI API ---
  useEffect(() => {
    fetch(`${API_URL}/api/industries`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          const flatList = flattenIndustries(res.data);
          setParentsList(flatList);
        } else {
          toast.error("Không tải được danh sách lĩnh vực cha");
        }
      })
      .catch(() => toast.error("Lỗi khi tải dữ liệu lĩnh vực"));
  }, []);


  // --- HELPER ---
  const generateSlug = (text) => {
    return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\s+/g, "-");
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);
    setSlug(generateSlug(val));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name,
      parentId: parentId || null,
      slug,
      description,
      image: imageUrl,
      heroImage: heroImageUrl,
      footerLink: parentId ? `/industries/${slug}` : null,
    };

    try {
      const res = await fetch(`${API_URL}/api/industries/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Thêm lĩnh vực thành công");

        // reset form (hoặc redirect nếu bạn muốn)
        setName("");
        setSlug("");
        setDescription("");
        setImageUrl("");
        setHeroImageUrl("");
        setParentId("");

        // nếu muốn quay lại list
        // navigate("/industries");
      } else {
        toast.error(data.message || " Thêm thất bại");
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi kết nối server");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="add-industries-container">
      <h2 className="page-title">
        Thêm Mới Ngành Nghề / Ứng Dụng
      </h2>

      <form onSubmit={handleSubmit}>

        {/* 1. CHỌN CHA */}
        <div className="form-group">
          <label className="form-label">Thuộc mục cha</label>
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="form-input"
          >
            <option value="">-- Là mục gốc (Level 1) --</option>
            {parentsList.length > 0 ? (
              parentsList.map((item) => (
                <option key={item.id} value={item.id}>{item.displayName}</option>
              ))
            ) : (
              <option disabled>Đang tải dữ liệu...</option>
            )}
          </select>
        </div>

        {/* 2. TÊN */}
        <div className="form-group">
          <label className="form-label">Tên lĩnh vực</label>
          <input type="text" placeholder="Ví dụ: Điện gió" value={name} onChange={handleNameChange} required className="form-input" />
        </div>

        {/* 3. SLUG */}
        <div className="form-group">
          <label className="form-label">Slug (URL)</label>
          <input type="text" placeholder="Slug URL" value={slug} onChange={(e) => setSlug(e.target.value)} className="form-input slug" />
        </div>

        {/* 4. MÔ TẢ */}
        <div className="form-group">
          <label className="form-label">Mô tả</label>
          <textarea placeholder="Mô tả chi tiết..." rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="form-input" />
        </div>

        {/* 5. ẢNH */}
        <div className="form-group">
          <label className="form-label">Link Ảnh Thumbnail</label>
          <input type="text" placeholder="https://..." value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="form-input" />
          {imageUrl && <img src={imageUrl} alt="Preview" className="preview-img" />}
        </div>

        <div className="form-group">
          <label className="form-label">Link Ảnh Bìa (Hero)</label>
          <input type="text" placeholder="https://..." value={heroImageUrl} onChange={(e) => setHeroImageUrl(e.target.value)} className="form-input" />
        </div>

        <button type="submit" disabled={loading} className="btn-submit">
          {loading ? "Đang xử lý..." : "Thêm Dữ Liệu"}
        </button>
      </form>
    </div>
  );
};

export default AddIndustries;