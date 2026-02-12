import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import "./news-list.css";
import NewsEditModal from "./NewsEditModal";
import ConfirmDeleteDialog from "../../components/ConfirmDeleteDialog";

const API_URL = import.meta.env.VITE_API_URL;

const NewsList = () => {
  const [searchParams] = useSearchParams();
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editNews, setEditNews] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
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

  // Set category filter from URL params
  useEffect(() => {
    const category = searchParams.get('category');
    if (category) {
      setCategoryFilter(category);
    }
  }, [searchParams]);

  // ================= FETCH =================
  const fetchNews = async () => {
    try {
      let url = `${API_URL}/api/news/admin/list?limit=100`;
      if (searchTerm) url += `&search=${searchTerm}`;
      if (categoryFilter) url += `&category=${categoryFilter}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Fetch news failed");
      }

      setNews(data.data || []);
      setCurrentPage(1);
    } catch (err) {
      toast.error("Không tải được danh sách tin tức");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [categoryFilter]);

  // ================= SEARCH & FILTER =================
  const handleSearch = (value) => {
    setSearchTerm(value);
  };

  const handleFilter = (value) => {
    setCategoryFilter(value);
  };

  const handleApplyFilter = () => {
    fetchNews();
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/news/admin/${id}`, {
        method: "DELETE"
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Xóa thất bại");
      }

      setNews((prev) => prev.filter((n) => n.id !== id));
      toast.success("Xóa tin tức thành công");
    } catch (err) {
      toast.error("Lỗi: " + err.message);
    }
  };

  // ================= PAGINATION =================
  const totalPages = Math.ceil(news.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedNews = news.slice(startIndex, startIndex + itemsPerPage);

  // ================= LOADING =================
  if (loading) {
    return <p style={{ marginLeft: 250, paddingTop: 20 }}>Đang tải tin tức...</p>;
  }

  return (
    <>
      {editNews && (
        <NewsEditModal
          news={editNews}
          onClose={() => setEditNews(null)}
          onSuccess={() => {
            setEditNews(null);
            fetchNews();
          }}
        />
      )}

      {deleteId && (
        <ConfirmDeleteDialog
          message="Are you sure you want to delete this news item? This action cannot be undone."
          onConfirm={() => {
            handleDelete(deleteId);
            setDeleteId(null);
          }}
          onCancel={() => setDeleteId(null)}
        />
      )}

      <div className="news-list">
        <div className="news-header">
          <div>
            <h3 className="news-title">Quản Lý Tin Tức</h3>
            <p className="news-subtitle">{news.length} tin tức</p>
          </div>
          <Link to="/news/add" className="btn-add-new">
            + Thêm Tin Tức Mới
          </Link>
        </div>

        {/* FILTER & SEARCH */}
        <div className="filter-section">
          <div className="filter-col">
            <input
              type="text"
              placeholder="Tìm kiếm theo tiêu đề..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="filter-input"
            />
          </div>

          <div className="filter-col">
            <select
              value={categoryFilter}
              onChange={(e) => handleFilter(e.target.value)}
              className="filter-select"
            >
              <option value="">Tất cả danh mục</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <button onClick={handleApplyFilter} className="btn-apply">
            Áp Dụng
          </button>
        </div>

        {/* TABLE */}
        <div className="news-table-wrapper">
          <table className="news-table">
            <thead>
              <tr>
                <th>Ảnh</th>
                <th>Tiêu Đề</th>
                <th>Danh Mục</th>
                <th>Nổi Bật</th>
                <th>Hiển Thị</th>
                <th>Ngày Tạo</th>
                <th>Hành Động</th>
              </tr>
            </thead>
            <tbody>
              {paginatedNews.length > 0 ? (
                paginatedNews.map((item) => (
                  <tr key={item.id}>
                    <td className="col-image">
                      <img
                        src={item.image || "https://via.placeholder.com/60"}
                        alt={item.title}
                        className="news-image"
                      />
                    </td>
                    <td className="col-title">{item.title}</td>
                    <td className="col-category">
                      <span className="category-badge">
                        {item.category}
                      </span>
                    </td>
                    <td className="col-featured">
                      <span className={`status-badge ${item.isFeatured ? "featured" : "not-featured"}`}>
                        {item.isFeatured ? "Có" : "Không"}
                      </span>
                    </td>
                    <td className="col-active">
                      <span className={`status-badge ${item.isActive ? "active" : "inactive"}`}>
                        {item.isActive ? "Bật" : "Tắt"}
                      </span>
                    </td>
                    <td className="col-date">
                      {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="col-actions">
                      <button
                        className="btn-action btn-edit"
                        onClick={() => setEditNews(item)}
                        title="Chỉnh sửa"
                      >
                        Sửa
                      </button>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => setDeleteId(item.id)}
                        title="Xóa"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="tr-empty">
                  <td colSpan="7">Không có tin tức</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="pagination-wrapper">
            <button
              className="btn-paging"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              ← Trước
            </button>

            <div className="pagination-info">
              Trang {currentPage} / {totalPages}
            </div>

            <button
              className="btn-paging"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Tiếp →
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default NewsList;
