import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSyncAlt,
  FaSearch,
  FaFilter,
  FaStar,
  FaCheckCircle,
  FaTimesCircle,
  FaChevronLeft,
  FaChevronRight,
  FaNewspaper,
} from "react-icons/fa";
import "./news-admin.css";
import ConfirmDeleteDialog from "../../components/ConfirmDeleteDialog";

const API_URL = import.meta.env.VITE_API_URL;

const NewsList = () => {
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const itemsPerPage = 10;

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
        console.error("Failed to fetch categories");
      }
    };
    fetchCategories();
  }, []);

  // ================= FETCH =================
  const fetchNews = async () => {
    try {
      let url = `${API_URL}/api/news/admin/list?limit=1000`;
      if (categoryFilter) url += `&category=${categoryFilter}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch news");
      }

      setNews(data.data || []);
      setCurrentPage(1);
    } catch (err) {
      toast.error("Failed to load news");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [categoryFilter]);

  // ================= DELETE =================
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/news/admin/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Delete failed");
      }

      setNews((prev) => prev.filter((n) => n.id !== id));
      toast.success("News deleted successfully");
    } catch (err) {
      toast.error("Failed to delete news");
      console.error(err);
    } finally {
      setDeleteId(null);
    }
  };

  // ================= FILTER & PAGINATION =================
  let filteredNews = news;

  if (searchTerm) {
    filteredNews = filteredNews.filter(
      (n) =>
        (n.titleEn || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (n.titleVi || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (n.descriptionEn || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (n.descriptionVi || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  if (statusFilter === "active") {
    filteredNews = filteredNews.filter((n) => n.isActive);
  } else if (statusFilter === "inactive") {
    filteredNews = filteredNews.filter((n) => !n.isActive);
  } else if (statusFilter === "featured") {
    filteredNews = filteredNews.filter((n) => n.isFeatured);
  }

  const totalPages = Math.ceil(filteredNews.length / itemsPerPage);
  const paginatedNews = filteredNews.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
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
    <div className="news-admin-container">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap" style={{ gap: 15 }}>
        <h2 className="mb-0">
          <FaNewspaper className="mr-2" /> Quản Lý Tin Tức
        </h2>
        <Link to="/news/add" className="btn btn-primary">
          <FaPlus className="mr-1" /> Thêm Tin Tức
        </Link>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="card mb-3">
        <div className="card-body">
          <div className="row align-items-end">
            <div className="col-md-4 mb-2">
              <label className="small font-weight-bold mb-1">
                <FaSearch className="mr-1" /> Tìm kiếm
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Tìm theo tiêu đề hoặc mô tả..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <div className="col-md-3 mb-2">
              <label className="small font-weight-bold mb-1">
                <FaFilter className="mr-1" /> Danh mục
              </label>
              <select
                className="form-control form-control-sm"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.nameVi}>
                    {cat.nameVi} / {cat.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3 mb-2">
              <label className="small font-weight-bold mb-1">
                <FaFilter className="mr-1" /> Trạng thái
              </label>
              <select
                className="form-control form-control-sm"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">Tất cả</option>
                <option value="active">Đang hiển thị</option>
                <option value="inactive">Đã ẩn</option>
                <option value="featured">Nổi bật</option>
              </select>
            </div>

            <div className="col-md-2 mb-2">
              <button
                onClick={fetchNews}
                className="btn btn-outline-secondary btn-sm btn-block"
              >
                <FaSyncAlt className="mr-1" /> Làm mới
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* NEWS TABLE */}
      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="thead-dark">
              <tr>
                <th>ID</th>
                <th>Ảnh</th>
                <th>Tiêu đề (VI)</th>
                <th>Tiêu đề (EN)</th>
                <th>Danh mục</th>
                <th>Ngày đăng</th>
                <th>Trạng thái</th>
                <th>Nổi bật</th>
                <th className="text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {paginatedNews.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center text-muted py-4">
                    Không tìm thấy tin tức nào
                  </td>
                </tr>
              ) : (
                paginatedNews.map((item) => (
                  <tr key={item.id}>
                    <td className="font-weight-bold text-primary">
                      {item.id}
                    </td>
                    <td>
                      <img
                        src={item.image || "https://via.placeholder.com/60x40"}
                        alt={item.titleVi || item.titleEn}
                        className="img-thumbnail"
                        style={{ width: 60, height: 40, objectFit: "cover" }}
                      />
                    </td>
                    <td style={{ maxWidth: 200 }}>
                      <div className="font-weight-bold text-truncate">
                        {item.titleVi}
                      </div>
                      <small className="text-muted text-truncate d-block">
                        {item.descriptionVi?.substring(0, 50)}...
                      </small>
                    </td>
                    <td style={{ maxWidth: 200 }}>
                      <div className="font-weight-bold text-truncate">
                        {item.titleEn}
                      </div>
                      <small className="text-muted text-truncate d-block">
                        {item.descriptionEn?.substring(0, 50)}...
                      </small>
                    </td>
                    <td>
                      <span className="badge badge-info">{item.category}</span>
                    </td>
                    <td className="text-muted small">
                      {item.publishDate
                        ? formatDate(item.publishDate)
                        : formatDate(item.createdAt)}
                    </td>
                    <td>
                      {item.isActive ? (
                        <span className="badge badge-success">
                          <FaCheckCircle className="mr-1" /> Hiển thị
                        </span>
                      ) : (
                        <span className="badge badge-danger">
                          <FaTimesCircle className="mr-1" /> Ẩn
                        </span>
                      )}
                    </td>
                    <td>
                      {item.isFeatured ? (
                        <span className="badge badge-warning">
                          <FaStar className="mr-1" /> Nổi bật
                        </span>
                      ) : (
                        <span className="text-muted small">—</span>
                      )}
                    </td>
                    <td className="text-center" style={{ whiteSpace: "nowrap" }}>
                      <Link
                        to={`/news/edit/${item.id}`}
                        className="btn btn-sm btn-outline-primary mr-1"
                        title="Sửa"
                      >
                        <FaEdit />
                      </Link>
                      <button
                        onClick={() => setDeleteId(item.id)}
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

      {/* PAGINATION */}
      {totalPages > 1 && (
        <nav className="d-flex justify-content-center mt-3">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              >
                <FaChevronLeft />
              </button>
            </li>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <li
                key={page}
                className={`page-item ${currentPage === page ? "active" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              </li>
            ))}

            <li
              className={`page-item ${
                currentPage === totalPages ? "disabled" : ""
              }`}
            >
              <button
                className="page-link"
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
              >
                <FaChevronRight />
              </button>
            </li>
          </ul>
        </nav>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <ConfirmDeleteDialog
          message="Bạn có chắc muốn xóa tin tức này? Hành động này không thể hoàn tác."
          onConfirm={() => handleDelete(deleteId)}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
};

export default NewsList;
