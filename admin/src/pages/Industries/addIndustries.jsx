import { useState, useEffect } from "react";
import { FaImage, FaLink } from "react-icons/fa";
import "./addIndustries.css";

const API_URL = "http://localhost:5000";

const AddIndustries = () => {
  // State form
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  
  // Dùng URL thay vì File để đơn giản hóa backend lúc này
  const [imageUrl, setImageUrl] = useState(""); 
  const [heroImageUrl, setHeroImageUrl] = useState("");

  // State danh sách cha (để select)
  const [parentsList, setParentsList] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Lấy danh sách ngành nghề khi vào trang để đổ vào ô Select
  useEffect(() => {
    fetch(`${API_URL}/api/industries`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          // Hàm làm phẳng cây dữ liệu để hiển thị trong Select option
          const flatten = (nodes, prefix = "") => {
            let options = [];
            nodes.forEach((node) => {
              options.push({ 
                id: node.id, 
                name: `${prefix}${node.name}`, // Thêm dấu -- để phân cấp
                originalName: node.name
              });
              if (node.content && node.content.length > 0) {
                 // Vì API trả về structure khác nhau ở level 2, 3, 4
                 // nên ta cần check kỹ. Nhưng API trả về "formattedMenu" cấu trúc hơi phức tạp.
                 // TỐT NHẤT: Ta nên gọi 1 API lấy raw list flat từ backend thì dễ hơn.
                 // Tuy nhiên, ta sẽ xử lý tạm logic hiển thị ở đây.
              }
              // [Lưu ý]: API /api/industries hiện tại trả về Tree.
              // Để đơn giản, phần đệ quy hiển thị option trong Select box
              // sẽ cần xử lý kỹ.
              if(node.children) { // Nếu API trả về raw tree
                  options = options.concat(flatten(node.children, prefix + "-- "));
              } 
              // Nếu API trả về formattedMenu (cấu trúc footerLink, content...)
              // Ta cần đệ quy dựa trên `content` -> `items`
              // Code dưới đây giả định bạn sửa lại API GET /api/industries trả về Tree chuẩn
              // Hoặc dùng API GET Raw (nếu có).
              // Ở đây mình dùng logic render đệ quy bên dưới JSX cho dễ hiểu.
            });
            return options;
          };
          
          // Với API hiện tại của bạn trả về formattedMenu (Tree), ta set thẳng vào state
          setParentsList(res.data);
        }
      })
      .catch((err) => console.error("Lỗi tải danh sách:", err));
  }, []);

  // Hàm hỗ trợ tạo slug tự động
  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/\s+/g, "-");
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);
    setSlug(generateSlug(val)); // Tự động điền slug
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name,
      parentId: parentId || null, // Nếu rỗng thì gửi null (tạo Root)
      slug,
      description,
      image: imageUrl,
      heroImage: heroImageUrl,
      // Tạo footerLink mặc định dựa trên slug
      footerLink: parentId ? `/industries/${slug}` : null
    };

    try {
      const res = await fetch(`${API_URL}/api/industries/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        alert("Thêm thành công!");
        // Reset form
        setName("");
        setSlug("");
        setDescription("");
        setImageUrl("");
        setHeroImageUrl("");
        // Reload lại danh sách cha (nếu cần)
      } else {
        alert("Lỗi: " + data.message);
      }
    } catch (error) {
      console.error("Lỗi submit:", error);
      alert("Có lỗi xảy ra khi kết nối server");
    } finally {
      setLoading(false);
    }
  };

  // Helper component để render options đệ quy
  const RenderOptions = ({ items, level = 0 }) => {
    return items.map((item) => {
        // Xác định children tùy theo cấu trúc API trả về
        // API của bạn: Level 2 dùng `content`, Level 3 dùng `items`
        let children = [];
        if (item.children) children = item.children; 
        else if (item.content) children = item.content; // Level 2 -> 3
        else if (item.items) children = item.items;     // Level 3 -> 4

        return (
            <div key={item.id}> 
               {/* React không cho phép render component con trong select option trực tiếp kiểu này
                   nhưng ta có thể dùng array flat. 
                   Tuy nhiên để code ngắn gọn, ta sẽ dùng hàm flattenOptions bên dưới.
               */}
            </div>
        )
    });
  };
  
  // Hàm làm phẳng dữ liệu tree để đưa vào Select Option
  const flattenOptions = (items, prefix = "") => {
    let result = [];
    items.forEach(item => {
        result.push(
            <option key={item.id} value={item.id}>
                {prefix} {item.name || item.title || item.label}
            </option>
        );
        
        // Tìm con để đệ quy
        let children = item.children || item.content || item.items || [];
        if (children.length > 0) {
            result = result.concat(flattenOptions(children, prefix + "-- "));
        }
    });
    return result;
  };

  return (
    <div className="main-content">
      <h2>Thêm Mới Ngành Nghề / Ứng Dụng</h2>

      <form onSubmit={handleSubmit}>
        
        {/* 1. CHỌN CHA */}
        <div className="form-group">
            <label>Thuộc mục cha (Để trống nếu là mục gốc)</label>
            <select value={parentId} onChange={(e) => setParentId(e.target.value)}>
            <option value="">-- Là mục gốc (Level 1) --</option>
            {/* Gọi hàm làm phẳng cây dữ liệu */}
            {flattenOptions(parentsList)}
            </select>
        </div>

        {/* 2. TÊN */}
        <input
          type="text"
          placeholder="Tên lĩnh vực (Ví dụ: Điện gió)"
          value={name}
          onChange={handleNameChange}
          required
        />

        {/* 3. SLUG */}
        <div style={{display: 'flex', gap: '10px'}}>
             <input
                type="text"
                placeholder="Slug (URL thân thiện)"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                style={{flex: 1}}
             />
             <button type="button" onClick={() => setSlug(generateSlug(name))} style={{width: 'auto'}}>
                Auto Slug
             </button>
        </div>

        {/* 4. MÔ TẢ */}
        <textarea
          placeholder="Mô tả chi tiết..."
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* 5. ẢNH (Dùng URL) */}
        <div className="url-input-group">
            <FaImage color="#666"/>
            <input 
                type="text" 
                placeholder="Link ảnh Thumbnail (Ví dụ: https://unsplash.com/...)"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
            />
        </div>
        {imageUrl && <img src={imageUrl} alt="Preview" className="preview-img-small" />}

        <div className="url-input-group" style={{marginTop: 10}}>
            <FaLink color="#666"/>
            <input 
                type="text" 
                placeholder="Link ảnh Bìa / Hero Image (Cho trang chi tiết)"
                value={heroImageUrl}
                onChange={(e) => setHeroImageUrl(e.target.value)}
            />
        </div>

        <button type="submit" disabled={loading} style={{marginTop: 20}}>
          {loading ? "Đang xử lý..." : "Thêm Dữ Liệu"}
        </button>
      </form>
    </div>
  );
};

export default AddIndustries;