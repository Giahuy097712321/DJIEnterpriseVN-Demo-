import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "./categories.css";
import ConfirmDeleteDialog from "../../components/ConfirmDeleteDialog";

const API_URL = import.meta.env.VITE_API_URL;

const NewsCategoriesList = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/api/news-categories/admin/list`);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Fetch categories failed");
      }

      setCategories(data.data || []);
    } catch (err) {
      toast.error("Không tải được danh sách danh mục");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Handle delete
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/news-categories/admin/${id}`, {
        method: "DELETE"
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Xóa thất bại");
      }

      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("Xóa danh mục thành công");
    } catch (err) {
      toast.error("Lỗi: " + err.message);
    }
  };

  // Filter categories
  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <p style={{ marginLeft: 250, paddingTop: 20 }}>Đang tải danh mục...</p>;
  }

  return (
    <>
      {deleteId && (
        <ConfirmDeleteDialog
          message="Are you sure you want to delete this news category? This action cannot be undone."
          onConfirm={() => {
            handleDelete(deleteId);
            setDeleteId(null);
          }}
          onCancel={() => setDeleteId(null)}
        />
      )}

      <div className="categories-container">
        <div className="categories-header">
          <h3>Quản Lý Danh Mục Tin Tức</h3>
          <Link to="/news-categories/add" className="btn-add-new">
            + Thêm Mới
          </Link>
        </div>

        <div className="categories-search">
          <input
            type="text"
            placeholder="Tìm kiếm danh mục..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="categories-grid">
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <div key={category.id} className="category-card">
                <div className="card-header">
                  <h4 className="card-title">{category.name}</h4>
                </div>
                
                <div className="card-content">
                  <p className="card-order">
                    <strong>Vị trí:</strong> {category.order}
                  </p>
                </div>

                <div className="card-actions">
                  <Link to={`/news?category=${category.name}`} className="btn-view">
                    Xem Tin Tức
                  </Link>
                  <Link to={`/news-categories/edit/${category.id}`} className="btn-edit">
                    Chỉnh Sửa
                  </Link>
                  <button
                    className="btn-delete"
                    onClick={() => setDeleteId(category.id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-categories">
              <p>Không có danh mục nào</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default NewsCategoriesList;
