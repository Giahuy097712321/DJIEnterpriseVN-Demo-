import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton } from "@mui/material";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import "./news-edit-modal.css";

const API_URL = import.meta.env.VITE_API_URL;

const NewsEditModal = ({ news, onClose, onSuccess }) => {
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: news.title || "",
    description: news.description || "",
    content: news.content || "",
    image: news.image || "",
    category: news.category || "",
    publishDate: news.publishDate ? news.publishDate.split("T")[0] : "",
    isFeatured: news.isFeatured || false,
    isActive: news.isActive !== false
  });

  const [loading, setLoading] = useState(false);
  const [contentDialogOpen, setContentDialogOpen] = useState(false);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/news-categories`);
        const data = await res.json();
        if (data.success) {
          setCategories(data.data || []);
        }
      } catch (err) {
        toast.error("Không tải được danh mục");
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleContentChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      content: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/news/admin/${news.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Cập nhật thất bại");
      }

      toast.success("Cập nhật tin tức thành công");
      onSuccess();
    } catch (err) {
      toast.error("Lỗi: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h5 className="modal-title">Chỉnh Sửa Tin Tức</h5>
          <button
            type="button"
            className="btn-close"
            onClick={onClose}
          ></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* TITLE */}
            <div className="mb-3">
              <label className="form-label">Tiêu Đề *</label>
              <input
                type="text"
                className="form-control"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* DESCRIPTION */}
            <div className="mb-3">
              <label className="form-label">Mô Tả Ngắn</label>
              <textarea
                className="form-control"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="2"
              />
            </div>

            {/* CONTENT */}
            <div className="mb-3">
              <label className="form-label">Nội Dung (Hỗ trợ HTML)</label>
              <div className="helper-text">
                <small>Sử dụng HTML tags: &lt;h2&gt;, &lt;h3&gt;, &lt;p&gt;, &lt;strong&gt;, &lt;img&gt;, &lt;ul&gt;, &lt;li&gt;, v.v...</small>
              </div>
              <div className="content-input-wrapper">
                <textarea
                  className="form-control"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder={'Ví dụ:\n<h2>Tiêu đề chính</h2>\n<p>Nội dung đoạn...</p>\n<img src="..." />\n<h3>Tiêu đề phụ</h3>\n<p>Nội dung tiếp theo...</p>'}
                  rows="6"
                  style={{ fontFamily: "monospace", fontSize: "13px" }}
                />
                <IconButton
                  onClick={() => setContentDialogOpen(true)}
                  size="small"
                  style={{
                    position: 'absolute',
                    top: '35px',
                    right: '10px',
                    background: '#f5f5f5',
                    border: '1px solid #ddd'
                  }}
                  title="Phóng to để nhập"
                >
                  <ZoomInIcon fontSize="small" />
                </IconButton>
              </div>
            </div>

            {/* IMAGE */}
            <div className="mb-3">
              <label className="form-label">URL Hình Ảnh</label>
              <input
                type="text"
                className="form-control"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://..."
              />
              {formData.image && (
                <img
                  src={formData.image}
                  alt="preview"
                  style={{ maxWidth: "100%", maxHeight: 150, marginTop: 10 }}
                />
              )}
            </div>

            {/* CATEGORY */}
            <div className="mb-3">
              <label className="form-label">Danh Mục</label>
              {categoriesLoading ? (
                <p style={{ fontSize: 13, color: '#666' }}>Đang tải danh mục...</p>
              ) : categories.length > 0 ? (
                <select
                  className="form-select"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              ) : (
                <p style={{ fontSize: 13, color: '#d32f2f' }}>
                  Chưa có danh mục nào
                </p>
              )}
            </div>

            {/* PUBLISH DATE */}
            <div className="mb-3">
              <label className="form-label">Ngày Xuất Bản</label>
              <input
                type="date"
                className="form-control"
                name="publishDate"
                value={formData.publishDate}
                onChange={handleChange}
              />
            </div>

            {/* FEATURED */}
            <div className="mb-3 form-check">
              <input
                type="checkbox"
                className="form-check-input"
                name="isFeatured"
                id="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="isFeatured">
                Hiển thị nổi bật
              </label>
            </div>

            {/* ACTIVE */}
            <div className="mb-3 form-check">
              <input
                type="checkbox"
                className="form-check-input"
                name="isActive"
                id="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="isActive">
                Kích hoạt
              </label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Đóng
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || categoriesLoading}>
              {loading ? "Đang lưu..." : "Lưu Thay Đổi"}
            </button>
          </div>
        </form>
      </div>

      {/* CONTENT EXPAND DIALOG */}
      <Dialog
        open={contentDialogOpen}
        onClose={() => setContentDialogOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            height: '80vh',
            maxHeight: '80vh'
          }
        }}
      >
        <DialogTitle>
          Chỉnh Sửa Nội Dung (Hỗ trợ HTML)
          <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
            Sử dụng HTML tags: &lt;h2&gt;, &lt;h3&gt;, &lt;p&gt;, &lt;strong&gt;, &lt;img&gt;, &lt;ul&gt;, &lt;li&gt;, v.v...
          </div>
        </DialogTitle>
        <DialogContent>
          <textarea
            value={formData.content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder={'Ví dụ:\n<h2>Tiêu đề chính</h2>\n<p>Nội dung đoạn...</p>\n<img src="..." />\n<h3>Tiêu đề phụ</h3>\n<p>Nội dung tiếp theo...</p>'}
            style={{
              width: '100%',
              height: '400px',
              padding: '15px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontFamily: 'monospace',
              fontSize: '14px',
              resize: 'vertical',
              outline: 'none'
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setContentDialogOpen(false)} color="primary">
            Đóng
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default NewsEditModal;
