import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./categories.css";

const API_URL = import.meta.env.VITE_API_URL;

const NewsCategory = ({ isEdit = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    order: 0
  });

  // Fetch category data if editing
  useEffect(() => {
    if (isEdit && id) {
      const fetchCategory = async () => {
        try {
          const res = await fetch(`${API_URL}/api/news-categories/${id}`);
          const data = await res.json();

          if (!data.success) {
            throw new Error(data.message || "Fetch category failed");
          }

          setFormData(data.data);
        } catch (err) {
          toast.error("Không tải được danh mục");
          navigate("/news-categories");
        } finally {
          setLoading(false);
        }
      };

      fetchCategory();
    }
  }, [id, isEdit, navigate]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : (type === "number" ? parseInt(value) : value)
    }));
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || formData.name.trim() === "") {
      toast.error("Tên danh mục là bắt buộc");
      return;
    }

    setSubmitting(true);

    try {
      const method = isEdit ? "PUT" : "POST";
      const endpoint = isEdit
        ? `${API_URL}/api/news-categories/admin/${id}`
        : `${API_URL}/api/news-categories/admin`;

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Lỗi lưu danh mục");
      }

      toast.success(data.message || "Lưu danh mục thành công");
      navigate("/news-categories");
    } catch (err) {
      toast.error("Lỗi: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p style={{ marginLeft: 250, paddingTop: 20 }}>Đang tải...</p>;
  }

  return (
    <div className="category-form-container">
      <div className="form-header">
        <h3>{isEdit ? "Chỉnh Sửa Danh Mục" : "Thêm Danh Mục Mới"}</h3>
      </div>

      <form onSubmit={handleSubmit} className="category-form">
        <div className="form-group">
          <label htmlFor="name">Tên Danh Mục *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Nhập tên danh mục"
            required
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label htmlFor="order">Vị Trí Hiển Thị</label>
          <input
            type="number"
            id="order"
            name="order"
            value={formData.order}
            onChange={handleChange}
            min="0"
            className="form-control"
          />
          <small>Số nhỏ hơn sẽ hiển thị trước</small>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? "Đang lưu..." : "Lưu Danh Mục"}
          </button>
          <button
            type="button"
            className="btn-cancel"
            onClick={() => navigate("/news-categories")}
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewsCategory;
