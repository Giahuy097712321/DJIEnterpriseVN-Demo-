import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaSave, FaArrowLeft } from "react-icons/fa";
import "../Insights/News/news-admin.css";

const API_URL = import.meta.env.VITE_API_URL;

const AddEditLearningCenterCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nameVi: "",
    nameEn: "",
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
    <div className="news-admin-container">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">
          {id ? "Sửa Danh Mục Learning Center" : "Thêm Danh Mục Learning Center"}
        </h2>
        <button
          onClick={() => navigate("/learning-center-categories")}
          className="btn btn-outline-secondary"
        >
          <FaArrowLeft className="mr-1" /> Quay lại
        </button>
      </div>

      {/* FORM */}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {/* NAME VI */}
            <div className="form-group">
              <label className="font-weight-bold mb-2">
                Tên Danh Mục (VI) <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="nameVi"
                className="form-control"
                placeholder="Nhập tên danh mục Tiếng Việt"
                value={formData.nameVi}
                onChange={handleInputChange}
              />
            </div>

            {/* NAME EN */}
            <div className="form-group">
              <label className="font-weight-bold mb-2">
                Tên Danh Mục (EN) <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="nameEn"
                className="form-control"
                placeholder="Nhập tên danh mục Tiếng Anh"
                value={formData.nameEn}
                onChange={handleInputChange}
              />
            </div>

            {/* ORDER */}
            <div className="form-group">
              <label className="font-weight-bold mb-2">Thứ Tự</label>
              <input
                type="number"
                name="order"
                className="form-control"
                placeholder="0"
                value={formData.order}
                onChange={handleInputChange}
                min="0"
              />
            </div>

            {/* BUTTONS */}
            <div className="d-flex gap-2 pt-3">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
              >
                <FaSave className="mr-1" />
                {loading ? "Đang lưu..." : "Lưu"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/learning-center-categories")}
                className="btn btn-outline-secondary"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddEditLearningCenterCategory;
