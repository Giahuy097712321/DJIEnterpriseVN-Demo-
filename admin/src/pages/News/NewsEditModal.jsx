import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton } from "@mui/material";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import "./news-edit-modal.css";

const API_URL = import.meta.env.VITE_API_URL;

// Cấu hình Toolbar cho ReactQuill
const modules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    ['link', 'image'],
    ['clean']
  ],
};

const formats = ['header', 'bold', 'italic', 'underline', 'strike', 'list', 'bullet', 'link', 'image'];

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

  // Image upload state
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showImageLibrary, setShowImageLibrary] = useState(false);
  const [libraryImages, setLibraryImages] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  const fileRef = useRef(null);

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
        console.error("Không tải được danh mục:", err);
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

  const handleContentChange = useCallback((value) => {
    setFormData((prev) => ({
      ...prev,
      content: value
    }));
  }, []);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const previewUrl = URL.createObjectURL(file);
      setFormData(prev => ({
        ...prev,
        image: previewUrl,
        // Note: In edit mode, we might need to handle file upload differently
      }));
      toast.success("Ảnh được chọn thành công");
    } catch (error) {
      toast.error("Lỗi khi tải ảnh: " + error.message);
    } finally {
      setUploadingImage(false);
    }
  }, []);

  const handleImageUrlChange = useCallback((url) => {
    setFormData(prev => ({
      ...prev,
      image: url
    }));
  }, []);

  const handleShowImageLibrary = useCallback(async () => {
    try {
      setLoadingLibrary(true);
      // Mock library images - replace with actual API call
      const mockImages = [
        { url: "https://via.placeholder.com/160x160?text=News1", name: "News 1" },
        { url: "https://via.placeholder.com/160x160?text=News2", name: "News 2" },
        { url: "https://via.placeholder.com/160x160?text=News3", name: "News 3" },
      ];
      setLibraryImages(mockImages);
    } catch (error) {
      setLibraryImages([]);
      console.error("Lỗi tải thư viện ảnh:", error);
      toast.error("Lỗi tải thư viện ảnh");
    } finally {
      setLoadingLibrary(false);
    }
    setShowImageLibrary(true);
  }, []);

  const handleSelectFromImageLibrary = useCallback((imageUrl) => {
    handleImageUrlChange(imageUrl);
    setShowImageLibrary(false);
    toast.success("Ảnh được chọn từ thư viện");
  }, [handleImageUrlChange]);

  const handleRemoveImage = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      image: ""
    }));
    toast.info("Ảnh đã được xóa");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate
    if (!formData.title.trim()) {
      toast.error("Tiêu đề không được để trống");
      return;
    }

    if (!formData.category) {
      toast.error("Vui lòng chọn danh mục");
      return;
    }

    if (!formData.content.trim()) {
      toast.error("Nội dung không được để trống");
      return;
    }

    if (!formData.image) {
      toast.error("Vui lòng chọn ảnh cho tin tức");
      return;
    }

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
              <label className="form-label">Nội Dung Chi Tiết *</label>
              <div className="quill-wrapper">
                <ReactQuill
                  theme="snow"
                  value={formData.content}
                  onChange={handleContentChange}
                  modules={modules}
                  formats={formats}
                  className="quill-editor-custom"
                  placeholder="Nhập nội dung tin tức chi tiết..."
                />
              </div>
            </div>

            {/* IMAGE SECTION */}
            <h3 className="section-title">Hình Ảnh Tin Tức</h3>

            <div className="mb-3">
              <label className="form-label">Chọn/Upload Hình Ảnh *</label>

              {/* Upload Status */}
              {uploadingImage && (
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ color: '#17a2b8' }}>Đang xử lý...</span>
                </div>
              )}

              {formData.image && (
                <div style={{ color: '#28a745', fontSize: '12px', marginBottom: '8px' }}>
                  ✓ Ảnh đã được chọn
                </div>
              )}

              {/* Upload Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="btn btn-primary btn-sm"
                  disabled={uploadingImage || loading}
                  style={{ width: '100%' }}
                >
                  Upload từ máy tính
                </button>
                <button
                  type="button"
                  onClick={handleShowImageLibrary}
                  className="btn btn-secondary btn-sm"
                  disabled={loading}
                  style={{ width: '100%' }}
                >
                  Chọn từ thư viện
                </button>
              </div>

              {/* URL Input */}
              <div style={{ marginBottom: '12px' }}>
                <input
                  type="text"
                  placeholder="Hoặc nhập URL ảnh"
                  value={formData.image}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                  className="form-control"
                  style={{ fontSize: '12px' }}
                />
              </div>

              {/* Image Preview */}
              {formData.image && (
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <img
                    src={formData.image}
                    alt="Preview"
                    style={{
                      width: '90px',
                      height: '60px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      border: '2px solid #ddd'
                    }}
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/150x100?text=Invalid";
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="btn btn-danger btn-sm"
                    style={{
                      position: 'absolute',
                      top: '-8px',
                      right: '-8px',
                      padding: '2px 6px',
                      fontSize: '10px'
                    }}
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Hidden File Input */}
              <input
                type="file"
                ref={fileRef}
                onChange={handleImageChange}
                accept="image/*"
                style={{ display: 'none' }}
              />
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

      {/* IMAGE LIBRARY MODAL */}
      {showImageLibrary && (
        <div
          className="modal-overlay"
          onClick={() => setShowImageLibrary(false)}
        >
          <div
            className="modal-content"
            style={{ width: '450px', maxHeight: '80vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Chọn từ thư viện ảnh</h3>
              <button
                className="modal-close"
                onClick={() => setShowImageLibrary(false)}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ padding: '20px' }}>
              {loadingLibrary ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  Đang tải thư viện...
                </div>
              ) : libraryImages.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '40px',
                    color: '#666'
                  }}
                >
                  Chưa có ảnh nào trong thư viện
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
                    gap: '12px',
                    maxHeight: '400px',
                    overflowY: 'auto'
                  }}
                >
                  {libraryImages.map((image, index) => (
                    <div
                      key={index}
                      style={{
                        position: 'relative',
                        cursor: 'pointer',
                        border: '2px solid #ddd',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        aspectRatio: '1',
                        transition: 'border-color 0.2s'
                      }}
                      onClick={() => handleSelectFromImageLibrary(image.url)}
                      onMouseOver={(e) =>
                        (e.currentTarget.style.borderColor = '#0050b8')
                      }
                      onMouseOut={(e) =>
                        (e.currentTarget.style.borderColor = '#ddd')
                      }
                    >
                      <img
                        src={image.url}
                        alt={`Library image ${index + 1}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: 'rgba(0, 80, 184, 0.8)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '16px',
                          fontWeight: 'bold'
                        }}
                      >
                        ✓
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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
          <ReactQuill
            value={formData.content}
            onChange={handleContentChange}
            modules={modules}
            formats={formats}
            style={{
              height: '400px',
              marginBottom: '50px'
            }}
            placeholder="Nhập nội dung tin tức chi tiết..."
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
