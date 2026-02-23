import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  FaArrowLeft,
  FaSave,
  FaTimes,
  FaBlog,
  FaImage,
  FaCalendarAlt,
  FaListAlt,
  FaFileAlt,
  FaPen,
  FaCog,
  FaSpinner,
  FaUser,
} from "react-icons/fa";
import "../Insights/News/news-admin.css";

const API_URL = import.meta.env.VITE_API_URL;

// Cấu hình Toolbar cho ReactQuill
const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "image"],
    ["clean"],
  ],
};

const quillFormats = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "list",
  "bullet",
  "link",
  "image",
];

const AddEditLearningCenter = ({ isEdit = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [formData, setFormData] = useState({
    titleEn: "",
    titleVi: "",
    descriptionEn: "",
    descriptionVi: "",
    contentEn: "",
    contentVi: "",
    image: "",
    category: "",
    authorEn: "DJI Enterprise",
    authorVi: "DJI Enterprise",
    publishDate: new Date().toISOString().split("T")[0],
    isFeatured: false,
    isActive: true,
  });

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/learning-center-categories`);
        const data = await res.json();
        if (data.success) {
          setCategories(data.data || []);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // Fetch learningCenter if editing
  useEffect(() => {
    if (isEdit && id) {
      const fetchLearningCenter = async () => {
        try {
          const res = await fetch(`${API_URL}/api/learning-centers/admin/detail/${id}`);
          const data = await res.json();

          if (data.success && data.data) {
            const learningCenter = data.data;
            setFormData({
              titleEn: learningCenter.titleEn || "",
              titleVi: learningCenter.titleVi || "",
              descriptionEn: learningCenter.descriptionEn || "",
              descriptionVi: learningCenter.descriptionVi || "",
              contentEn: learningCenter.contentEn || "",
              contentVi: learningCenter.contentVi || "",
              image: learningCenter.image || "",
              category: learningCenter.category || "",
              authorEn: learningCenter.authorEn || "DJI Enterprise",
              authorVi: learningCenter.authorVi || "DJI Enterprise",
              publishDate: learningCenter.publishDate
                ? learningCenter.publishDate.split("T")[0]
                : "",
              isFeatured: learningCenter.isFeatured || false,
              isActive: learningCenter.isActive !== undefined ? learningCenter.isActive : true,
            });
          } else {
            toast.error("Learning Center not found");
            navigate("/learning-centers");
          }
        } catch (err) {
          toast.error("Failed to load learningCenter");
          console.error(err);
          navigate("/learning-centers");
        } finally {
          setLoading(false);
        }
      };

      fetchLearningCenter();
    } else {
      setLoading(false);
    }
  }, [id, isEdit, navigate]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.titleEn || !formData.titleVi) {
      toast.error("Vui lòng điền tiêu đề (EN/VI)");
      return;
    }

    if (!formData.category) {
      toast.error("Vui lòng nhập danh mục");
      return;
    }

    setSubmitting(true);

    try {
      const url = isEdit
        ? `${API_URL}/api/learning-centers/admin/${id}`
        : `${API_URL}/api/learning-centers/admin`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Operation failed");
      }

      toast.success(
        isEdit ? "Cập nhật learning center thành công" : "Tạo learning center thành công"
      );
      navigate("/learning-centers");
    } catch (err) {
      toast.error(err.message || "Lỗi khi lưu learning center");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center p-5">
        <div className="spinner-border text-primary" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="news-form-container">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap" style={{ gap: 15 }}>
        <h2 className="mb-0">
          <FaBlog className="mr-2" />
          {isEdit ? "Chỉnh Sửa Learning Center" : "Thêm Learning Center Mới"}
        </h2>
        <Link to="/learning-centers" className="btn btn-outline-secondary">
          <FaArrowLeft className="mr-1" /> Quay lại
        </Link>
      </div>

      <form onSubmit={handleSubmit}>
        {/* ============ BASIC INFO ============ */}
        <div className="card mb-3">
          <div className="card-header bg-dark text-white">
            <FaListAlt className="mr-2" /> Thông Tin Cơ Bản
          </div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="titleEn" className="font-weight-bold">
                Tiêu đề (English) <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                id="titleEn"
                name="titleEn"
                value={formData.titleEn}
                onChange={handleChange}
                placeholder="e.g., Unlocking BVLOS at Scale"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="titleVi" className="font-weight-bold">
                Tiêu đề (Vietnamese) <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                id="titleVi"
                name="titleVi"
                value={formData.titleVi}
                onChange={handleChange}
                placeholder="VD: Mở Khóa BVLOS Quy Mô Lớn"
                required
              />
            </div>

            <div className="row">
              <div className="col-md-4">
                <div className="form-group">
                  <label htmlFor="category" className="font-weight-bold">
                    Danh mục <span className="text-danger">*</span>
                  </label>
                  <select
                    className="form-control"
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    disabled={categoriesLoading}
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.nameEn}>
                        {cat.nameVi}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="col-md-4">
                <div className="form-group">
                  <label htmlFor="publishDate" className="font-weight-bold">
                    <FaCalendarAlt className="mr-1" /> Ngày đăng
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    id="publishDate"
                    name="publishDate"
                    value={formData.publishDate}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="col-md-4">
                <div className="form-group">
                  <label htmlFor="image" className="font-weight-bold">
                    <FaImage className="mr-1" /> URL Ảnh
                  </label>
                  <input
                    type="url"
                    className="form-control"
                    id="image"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>
            </div>

            {formData.image && (
              <div className="mb-3">
                <img
                  src={formData.image}
                  alt="Preview"
                  className="img-thumbnail"
                  style={{ maxWidth: 300, maxHeight: 200, objectFit: "cover" }}
                />
              </div>
            )}

            <div className="row">
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="authorEn" className="font-weight-bold">
                    <FaUser className="mr-1" /> Tác giả (English)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="authorEn"
                    name="authorEn"
                    value={formData.authorEn}
                    onChange={handleChange}
                    placeholder="DJI Enterprise"
                  />
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="authorVi" className="font-weight-bold">
                    <FaUser className="mr-1" /> Tác giả (Vietnamese)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="authorVi"
                    name="authorVi"
                    value={formData.authorVi}
                    onChange={handleChange}
                    placeholder="DJI Enterprise"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============ DESCRIPTION ============ */}
        <div className="card mb-3">
          <div className="card-header bg-dark text-white">
            <FaPen className="mr-2" /> Mô Tả
          </div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="descriptionEn" className="font-weight-bold">
                Mô tả (English)
              </label>
              <textarea
                className="form-control"
                id="descriptionEn"
                name="descriptionEn"
                value={formData.descriptionEn}
                onChange={handleChange}
                placeholder="Brief description in English"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label htmlFor="descriptionVi" className="font-weight-bold">
                Mô tả (Vietnamese)
              </label>
              <textarea
                className="form-control"
                id="descriptionVi"
                name="descriptionVi"
                value={formData.descriptionVi}
                onChange={handleChange}
                placeholder="Mô tả ngắn bằng tiếng Việt"
                rows="3"
              />
            </div>
          </div>
        </div>

        {/* ============ CONTENT ============ */}
        <div className="card mb-3">
          <div className="card-header bg-dark text-white">
            <FaFileAlt className="mr-2" /> Nội Dung
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="font-weight-bold">Nội dung (English)</label>
              <ReactQuill
                theme="snow"
                value={formData.contentEn}
                onChange={(val) =>
                  setFormData((prev) => ({ ...prev, contentEn: val }))
                }
                modules={quillModules}
                formats={quillFormats}
                placeholder="Enter detailed content in English..."
              />
            </div>

            <div className="form-group mt-4">
              <label className="font-weight-bold">Nội dung (Vietnamese)</label>
              <ReactQuill
                theme="snow"
                value={formData.contentVi}
                onChange={(val) =>
                  setFormData((prev) => ({ ...prev, contentVi: val }))
                }
                modules={quillModules}
                formats={quillFormats}
                placeholder="Nhập nội dung chi tiết bằng tiếng Việt..."
              />
            </div>
          </div>
        </div>

        {/* ============ STATUS ============ */}
        <div className="card mb-4">
          <div className="card-header bg-dark text-white">
            <FaCog className="mr-2" /> Trạng Thái
          </div>
          <div className="card-body">
            <div className="d-flex flex-wrap" style={{ gap: 30 }}>
              <div className="custom-control custom-switch">
                <input
                  type="checkbox"
                  className="custom-control-input"
                  id="isActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                />
                <label className="custom-control-label" htmlFor="isActive">
                  Đang hiển thị
                </label>
              </div>

              <div className="custom-control custom-switch">
                <input
                  type="checkbox"
                  className="custom-control-input"
                  id="isFeatured"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                />
                <label className="custom-control-label" htmlFor="isFeatured">
                  Learning Center nổi bật
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* ============ ACTIONS ============ */}
        <div className="d-flex justify-content-end" style={{ gap: 10 }}>
          <Link to="/learning-centers" className="btn btn-outline-secondary">
            <FaTimes className="mr-1" /> Hủy
          </Link>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <FaSpinner className="fa-spin mr-1" /> Đang lưu...
              </>
            ) : (
              <>
                <FaSave className="mr-1" /> {isEdit ? "Cập nhật" : "Tạo mới"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEditLearningCenter;