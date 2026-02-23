import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaSave, FaArrowLeft, FaTags, FaListOl, FaTimes, FaSpinner } from "react-icons/fa";
import "../Insights/News/news-admin.css";

const API_URL = import.meta.env.VITE_API_URL;

const AddEditLearningCenterCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nameEn: "",
    nameVi: "",
    order: 0,
  });

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!id);

  // ================= FETCH (For Edit) =================
  useEffect(() => {
    if (!id) {
      setInitialLoading(false);
      return;
    }

    const fetchCategory = async () => {
      try {
        const res = await fetch(`${API_URL}/api/learning-center-categories/${id}`);
        const data = await res.json();

        if (!data.success) {
          throw new Error(data.message || "Failed to fetch category");
        }

        setFormData(data.data);
      } catch (err) {
        toast.error("Lỗi khi tải danh mục");
        console.error(err);
        navigate("/learning-center-categories");
      } finally {
        setInitialLoading(false);
      }
    };

    fetchCategory();
  }, [id, navigate]);

  // ================= HANDLE INPUT =================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "order" ? parseInt(value, 10) || 0 : value,
    }));
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nameVi.trim() || !formData.nameEn.trim()) {
      toast.error("Vui lòng điền tên danh mục (cả VI và EN)");
      return;
    }

    setLoading(true);

    try {
      const method = id ? "PUT" : "POST";
      const endpoint = id
        ? `${API_URL}/api/learning-center-categories/admin/${id}`
        : `${API_URL}/api/learning-center-categories/admin`;

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Submit failed");
      }

      toast.success(id ? "Cập nhật thành công" : "Thêm danh mục thành công");
      navigate("/learning-center-categories");
    } catch (err) {
      toast.error("Lỗi khi lưu danh mục");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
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
          {id ? "Chỉnh Sửa Danh Mục Learning Center" : "Thêm Danh Mục Learning Center Mới"}
        </h2>
        <Link to="/learning-center-categories" className="btn btn-outline-secondary">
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
                onChange={handleInputChange}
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
                onChange={handleInputChange}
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
                onChange={handleInputChange}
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
          <Link to="/learning-center-categories" className="btn btn-outline-secondary">
            <FaTimes className="mr-1" /> Hủy
          </Link>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <FaSpinner className="fa-spin mr-1" /> Đang lưu...
              </>
            ) : (
              <>
                <FaSave className="mr-1" /> {id ? "Cập nhật" : "Tạo mới"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEditLearningCenterCategory;
