import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaArrowLeft, FaSave } from "react-icons/fa";

const AddNews = ({ isEdit }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    content: "",
    image: "",
  });

  useEffect(() => {
    if (isEdit && id) {
      // TODO: Gọi API lấy chi tiết tin tức tại đây
      // fetch(...)
      setFormData({
        title: "Tin tức mẫu " + id,
        summary: "Tóm tắt tin tức...",
        content: "Nội dung chi tiết...",
        image: ""
      });
    }
  }, [isEdit, id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // TODO: Gọi API lưu tin tức tại đây
    setTimeout(() => {
      setLoading(false);
      toast.success(isEdit ? "Cập nhật thành công!" : "Thêm mới thành công!");
      navigate("/news");
    }, 1000);
  };

  return (
    <div style={{ padding: "20px", background: "#f5f7fb", minHeight: "calc(100vh - 60px)" }}>
      <div style={{ 
        background: "white", 
        padding: "20px", 
        borderRadius: "8px", 
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
        maxWidth: "800px",
        margin: "0 auto"
      }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: "20px", borderBottom: "1px solid #eee", paddingBottom: "15px" }}>
          <button 
            onClick={() => navigate("/news")} 
            style={{ 
              background: "none", 
              border: "none", 
              cursor: "pointer", 
              marginRight: "15px",
              color: "#666",
              display: "flex",
              alignItems: "center"
            }}
          >
            <FaArrowLeft size={18} />
          </button>
          <h2 style={{ margin: 0, fontSize: "1.5rem", color: "#333" }}>
            {isEdit ? "Chỉnh Sửa Tin Tức" : "Thêm Tin Tức Mới"}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>Tiêu đề bài viết</label>
            <input 
              type="text" 
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              style={{ width: "100%", padding: "10px", borderRadius: "4px", border: "1px solid #ddd" }}
              placeholder="Nhập tiêu đề..."
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>Hình ảnh (URL)</label>
            <input 
              type="text" 
              value={formData.image}
              onChange={(e) => setFormData({...formData, image: e.target.value})}
              style={{ width: "100%", padding: "10px", borderRadius: "4px", border: "1px solid #ddd" }}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>Tóm tắt ngắn</label>
            <textarea 
              rows="3"
              value={formData.summary}
              onChange={(e) => setFormData({...formData, summary: e.target.value})}
              style={{ width: "100%", padding: "10px", borderRadius: "4px", border: "1px solid #ddd", resize: "vertical" }}
              placeholder="Mô tả ngắn gọn về bài viết..."
            />
          </div>

          <div style={{ marginBottom: "30px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>Nội dung chi tiết</label>
            <textarea 
              rows="10"
              value={formData.content}
              onChange={(e) => setFormData({...formData, content: e.target.value})}
              style={{ width: "100%", padding: "10px", borderRadius: "4px", border: "1px solid #ddd", resize: "vertical" }}
              placeholder="Nội dung bài viết..."
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button 
              type="button" 
              onClick={() => navigate("/news")}
              style={{ 
                padding: "10px 20px", 
                marginRight: "10px", 
                background: "#f0f0f0", 
                border: "none", 
                borderRadius: "4px", 
                cursor: "pointer",
                color: "#333"
              }}
            >
              Hủy bỏ
            </button>
            <button 
              type="submit" 
              disabled={loading}
              style={{ 
                padding: "10px 25px", 
                background: "#0070f0", 
                color: "white", 
                border: "none", 
                borderRadius: "4px", 
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                fontWeight: "bold"
              }}
            >
              <FaSave style={{ marginRight: "8px" }} />
              {loading ? "Đang lưu..." : "Lưu Tin Tức"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddNews;