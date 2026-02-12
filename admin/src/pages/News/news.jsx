import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import "./news-admin.css";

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

// Initial state
const initialNewsState = {
  titleEn: "",
  titleVi: "",
  descriptionEn: "",
  descriptionVi: "",
  contentEn: "",
  contentVi: "",
  imageFile: null,
  imageUrl: "",
  imagePreview: "",
  category: "",
  publishDate: new Date().toISOString().split("T")[0],
  isFeatured: false,
  isActive: true
};

const News = () => {
  const navigate = useNavigate();
  
  // === STATE ===
  const [formData, setFormData] = useState(initialNewsState);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [activeLang, setActiveLang] = useState("vi"); // Tab ngôn ngữ
  
  // Image upload state
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showImageLibrary, setShowImageLibrary] = useState(false);
  const [libraryImages, setLibraryImages] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  const fileRef = useRef(null);

  // === FETCH CATEGORIES ===
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/news-categories`);
        const data = await res.json();
        if (data.success) {
          setCategories(data.data || []);
          if (data.data && data.data.length > 0) {
            setFormData(prev => ({ ...prev, category: data.data[0].name }));
          }
        }
      } catch (err) {
        toast.error("Không tải được danh mục");
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // === HANDLERS ===
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }, []);

  const handleContentChange = useCallback((val) => {
    const field = activeLang === "vi" ? "contentVi" : "contentEn";
    setFormData(prev => ({ ...prev, [field]: val }));
  }, [activeLang]);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const previewUrl = URL.createObjectURL(file);
      setFormData(prev => ({
        ...prev,
        imageFile: file,
        imagePreview: previewUrl,
        imageUrl: "" // clear URL if uploading file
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
      imageUrl: url,
      imagePreview: url,
      imageFile: null // clear file if using URL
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
      imageFile: null,
      imageUrl: "",
      imagePreview: ""
    }));
    toast.info("Ảnh đã được xóa");
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    // Validate
    if (!formData.titleVi.trim() || !formData.titleEn.trim()) {
      toast.error("Tiêu đề tiếng Việt và tiếng Anh không được để trống");
      return;
    }

    if (!formData.category) {
      toast.error("Vui lòng chọn danh mục");
      return;
    }

    if (!formData.contentVi.trim() && !formData.contentEn.trim()) {
      toast.error("Nội dung không được để trống (ít nhất 1 ngôn ngữ)");
      return;
    }

    if (!formData.imagePreview && !formData.imageUrl) {
      toast.error("Vui lòng chọn ảnh cho tin tức");
      return;
    }

    setLoading(true);

    try {
      // Prepare JSON payload
      const submitData = {
        titleEn: formData.titleEn,
        titleVi: formData.titleVi,
        descriptionEn: formData.descriptionEn,
        descriptionVi: formData.descriptionVi,
        contentEn: formData.contentEn,
        contentVi: formData.contentVi,
        category: formData.category,
        publishDate: formData.publishDate,
        isFeatured: formData.isFeatured,
        isActive: formData.isActive,
        image: formData.imageUrl || formData.imagePreview
      };

      const res = await fetch(`${API_URL}/api/news/admin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData)
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Tạo tin tức thất bại");
      }

      toast.success("Tạo tin tức thành công");
      setFormData(initialNewsState);
      if (categories.length > 0) {
        setFormData(prev => ({ ...prev, category: categories[0].name }));
      }
      navigate("/news");
    } catch (err) {
      toast.error("Lỗi: " + err.message);
    } finally {
      setLoading(false);
    }
  }, [formData, categories, navigate]);

  return (
    <div className="news-add">
      <div className="news-add-container">
        <h2>Thêm Tin Tức Mới</h2>

        <form onSubmit={handleSubmit} className="news-form">
          <div className="row">
            {/* LEFT COLUMN */}
            <div className="col-md-8">
              {/* LANGUAGE TABS */}
              <div className="lang-tabs" style={{ display: 'flex', gap: '0', marginBottom: '20px', borderBottom: '2px solid #e0e0e0' }}>
                <button
                  type="button"
                  onClick={() => setActiveLang("vi")}
                  style={{
                    padding: '10px 24px',
                    border: 'none',
                    background: activeLang === "vi" ? '#0050b8' : 'transparent',
                    color: activeLang === "vi" ? '#fff' : '#333',
                    fontWeight: activeLang === "vi" ? '600' : '400',
                    cursor: 'pointer',
                    borderRadius: '6px 6px 0 0',
                    fontSize: '14px',
                    transition: 'all 0.2s'
                  }}
                >
                  🇻🇳 Tiếng Việt
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLang("en")}
                  style={{
                    padding: '10px 24px',
                    border: 'none',
                    background: activeLang === "en" ? '#0050b8' : 'transparent',
                    color: activeLang === "en" ? '#fff' : '#333',
                    fontWeight: activeLang === "en" ? '600' : '400',
                    cursor: 'pointer',
                    borderRadius: '6px 6px 0 0',
                    fontSize: '14px',
                    transition: 'all 0.2s'
                  }}
                >
                  🇺🇸 English
                </button>
              </div>

              {/* VIETNAMESE CONTENT */}
              <div style={{ display: activeLang === "vi" ? "block" : "none" }}>
                {/* TITLE VI */}
                <div className="mb-3">
                  <label className="form-label">Tiêu Đề (Tiếng Việt) *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="titleVi"
                    value={formData.titleVi}
                    onChange={handleChange}
                    placeholder="Nhập tiêu đề tin tức tiếng Việt"
                  />
                </div>

                {/* DESCRIPTION VI */}
                <div className="mb-3">
                  <label className="form-label">Mô Tả Ngắn (Tiếng Việt)</label>
                  <textarea
                    className="form-control"
                    name="descriptionVi"
                    value={formData.descriptionVi}
                    onChange={handleChange}
                    placeholder="Mô tả ngắn tiếng Việt"
                    rows="3"
                  />
                </div>

                {/* CONTENT VI */}
                <div className="mb-3">
                  <label className="form-label">Nội Dung Chi Tiết (Tiếng Việt) *</label>
                  <div className="quill-wrapper">
                    <ReactQuill
                      theme="snow"
                      value={formData.contentVi}
                      onChange={(val) => setFormData(prev => ({ ...prev, contentVi: val }))}
                      modules={modules}
                      formats={formats}
                      className="quill-editor-custom"
                      placeholder="Nhập nội dung tin tức tiếng Việt..."
                    />
                  </div>
                </div>
              </div>

              {/* ENGLISH CONTENT */}
              <div style={{ display: activeLang === "en" ? "block" : "none" }}>
                {/* TITLE EN */}
                <div className="mb-3">
                  <label className="form-label">Title (English) *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="titleEn"
                    value={formData.titleEn}
                    onChange={handleChange}
                    placeholder="Enter news title in English"
                  />
                </div>

                {/* DESCRIPTION EN */}
                <div className="mb-3">
                  <label className="form-label">Short Description (English)</label>
                  <textarea
                    className="form-control"
                    name="descriptionEn"
                    value={formData.descriptionEn}
                    onChange={handleChange}
                    placeholder="Short description in English"
                    rows="3"
                  />
                </div>

                {/* CONTENT EN */}
                <div className="mb-3">
                  <label className="form-label">Detailed Content (English) *</label>
                  <div className="quill-wrapper">
                    <ReactQuill
                      theme="snow"
                      value={formData.contentEn}
                      onChange={(val) => setFormData(prev => ({ ...prev, contentEn: val }))}
                      modules={modules}
                      formats={formats}
                      className="quill-editor-custom"
                      placeholder="Enter detailed news content in English..."
                    />
                  </div>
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

                {formData.imagePreview && (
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
                    value={formData.imageUrl}
                    onChange={(e) => handleImageUrlChange(e.target.value)}
                    className="form-control"
                    style={{ fontSize: '12px' }}
                  />
                </div>

                {/* Image Preview */}
                {formData.imagePreview && (
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img
                      src={formData.imagePreview}
                      alt="Preview"
                      style={{
                        width: '150px',
                        height: '100px',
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
            </div>

            {/* RIGHT COLUMN */}
            <div className="col-md-4">
              <div className="card">
                <div className="card-body">
                  {/* CATEGORY */}
                  <div className="mb-3">
                    <label className="form-label">Danh Mục *</label>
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
                        Chưa có danh mục nào. Vui lòng tạo danh mục trước.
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

                  {/* BUTTONS */}
                  <div className="d-grid gap-2 mt-4">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading || categoriesLoading}
                    >
                      {loading ? "Đang tạo..." : "Tạo Tin Tức"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => navigate("/news")}
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              </div>
            </div>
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
            style={{ width: '800px', maxHeight: '80vh' }}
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
                    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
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
    </div>
  );
};

export default News;
