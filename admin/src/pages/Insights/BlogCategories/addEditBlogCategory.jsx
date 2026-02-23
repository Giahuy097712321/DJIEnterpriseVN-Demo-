import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaSave,
  FaTimes,
  FaTags,
  FaListOl,
  FaSpinner,
} from "react-icons/fa";
import "../News/news-admin.css";

const API_URL = import.meta.env.VITE_API_URL;

const AddEditBlogCategory = ({ isEdit = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    nameEn: "",
    nameVi: "",
    order: 0,
  });

  // Fetch category if editing
  useEffect(() => {
    if (isEdit && id) {
      const fetchCategory = async () => {
        try {
          const res = await fetch(`${API_URL}/api/blog-categories/${id}`);
          const data = await res.json();

          if (data.success && data.data) {
            const cat = data.data;
            setFormData({
              nameEn: cat.nameEn || "",
              nameVi: cat.nameVi || "",
              order: cat.order || 0,
            });
          } else {
            toast.error("Không tìm thấy danh mục");
            navigate("/blog-categories");
          }
        } catch (err) {
          toast.error("Lỗi khi tải danh mục");
          console.error(err);
          navigate("/blog-categories");
        } finally {
          setLoading(false);
        }
      };

      fetchCategory();
    } else {
      setLoading(false);
    }
  }, [id, isEdit, navigate]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === "number" ? parseInt(value) || 0 : value,
    });
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nameEn || !formData.nameVi) {
      toast.error("Vui lòng điền tên danh mục (EN & VI)");
      return;
    }

    setSubmitting(true);

    try {
      const url = isEdit
        ? `${API_URL}/api/blog-categories/admin/${id}`
        : `${API_URL}/api/blog-categories/admin`;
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
        isEdit
          ? "Cập nhật danh mục thành công"
          : "Tạo danh mục thành công"
      );
      navigate("/blog-categories");
    } catch (err) {
      toast.error(err.message || "Lỗi khi lưu danh mục");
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
    <div className="news-form-container" style={{ maxWidth: 700 }}>
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap" style={{ gap: 15 }}>
        <h2 className="mb-0">
          <FaTags className="mr-2" />
          {isEdit ? "Chỉnh Sửa Danh Mục Blog" : "Thêm Danh Mục Blog Mới"}
        </h2>
        <Link to="/blog-categories" className="btn btn-outline-secondary">
          <FaArrowLeft className="mr-1" /> Quay lại
        </Link>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card mb-3">
          <div className="card-header bg-dark text-white">
            <FaTags className="mr-2" /> Thông Tin Danh Mục
          </div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="nameEn" className="font-weight-bold">
                Tên danh mục (English) <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                id="nameEn"
                name="nameEn"
                value={formData.nameEn}
                onChange={handleChange}
                placeholder="e.g., Industry Blog"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="nameVi" className="font-weight-bold">
                Tên danh mục (Vietnamese) <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                id="nameVi"
                name="nameVi"
                value={formData.nameVi}
                onChange={handleChange}
                placeholder="VD: Blog Ngành"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="order" className="font-weight-bold">
                <FaListOl className="mr-1" /> Thứ tự hiển thị
              </label>
              <input
                type="number"
                className="form-control"
                id="order"
                name="order"
                value={formData.order}
                onChange={handleChange}
                min="0"
                style={{ maxWidth: 200 }}
              />
              <small className="text-muted">
                Số nhỏ hơn sẽ hiển thị trước
              </small>
            </div>
          </div>
        </div>

        {/* ============ ACTIONS ============ */}
        <div className="d-flex justify-content-end" style={{ gap: 10 }}>
          <Link to="/blog-categories" className="btn btn-outline-secondary">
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

export default AddEditBlogCategory;
