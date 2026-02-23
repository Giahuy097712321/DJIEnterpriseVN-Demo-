import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaRedo,
  FaSearch,
  FaTags,
} from "react-icons/fa";
import "../Insights/News/news-admin.css";
import ConfirmDeleteDialog from "@/components/ConfirmDeleteDialog";

const API_URL = import.meta.env.VITE_API_URL;

const LearningCenterCategoriesList = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // ================= FETCH =================
  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/api/learning-center-categories/admin/list`);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch categories");
      }

      setCategories(data.data || []);
    } catch (err) {
      toast.error("Failed to load learning center categories");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // ================= DELETE =================
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/learning-center-categories/admin/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Delete failed");
      }

      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("Xóa danh mục thành công");
    } catch (err) {
      toast.error("Lỗi khi xóa danh mục");
      console.error(err);
    } finally {
      setDeleteId(null);
    }
  };

  // ================= FILTER =================
  const filteredCategories = searchTerm
    ? categories.filter(
        (c) =>
          (c.nameEn || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (c.nameVi || "").toLowerCase().includes(searchTerm.toLowerCase())
      )
    : categories;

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
    <div className="news-admin-container">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap" style={{ gap: 15 }}>
        <h2 className="mb-0">
          <FaTags className="mr-2" /> Quản Lý Danh Mục Learning Center
        </h2>
        <Link to="/learning-center-categories/add" className="btn btn-primary">
          <FaPlus className="mr-1" /> Thêm Danh Mục
        </Link>
      </div>

      {/* SEARCH */}
      <div className="card mb-3">
        <div className="card-body">
          <div className="row align-items-end">
            <div className="col-md-8 mb-2">
              <label className="small font-weight-bold mb-1">
                <FaSearch className="mr-1" /> Tìm kiếm
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Tìm theo tên danh mục..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="col-md-4 mb-2">
              <button
                onClick={fetchCategories}
                className="btn btn-outline-secondary btn-sm btn-block"
              >
                <FaRedo className="mr-1" /> Làm mới
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="thead-dark">
              <tr>
                <th>ID</th>
                <th>Tên (VI)</th>
                <th>Tên (EN)</th>
                <th>Thứ tự</th>
                <th className="text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    Không tìm thấy danh mục nào
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="font-weight-bold text-primary">
                      {cat.id}
                    </td>
                    <td className="font-weight-bold">{cat.nameVi}</td>
                    <td className="font-weight-bold">{cat.nameEn}</td>
                    <td>
                      <span className="badge badge-secondary">{cat.order}</span>
                    </td>
                    <td className="text-center" style={{ whiteSpace: "nowrap" }}>
                      <Link
                        to={`/learning-center-categories/edit/${cat.id}`}
                        className="btn btn-sm btn-outline-primary mr-1"
                        title="Sửa"
                      >
                        <FaEdit />
                      </Link>
                      <button
                        onClick={() => setDeleteId(cat.id)}
                        className="btn btn-sm btn-outline-danger"
                        title="Xóa"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <ConfirmDeleteDialog
          message="Bạn có chắc muốn xóa danh mục này? Hành động này không thể hoàn tác."
          onConfirm={() => handleDelete(deleteId)}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
};

export default LearningCenterCategoriesList;
