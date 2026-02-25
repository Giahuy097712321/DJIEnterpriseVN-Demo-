import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "./events-admin.css";
import ConfirmDeleteDialog from "../../components/ConfirmDeleteDialog";

const API_URL = import.meta.env.VITE_API_URL;

const EventsList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const itemsPerPage = 10;

  // ================= FETCH =================
  const fetchEvents = async () => {
    try {
      let url = `${API_URL}/api/events?limit=1000&lang=vi`;
      if (typeFilter) url += `&eventType=${typeFilter}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch events");
      }

      let filteredEvents = data.data || [];

      // Filter by search term
      if (searchTerm) {
        filteredEvents = filteredEvents.filter(
          (e) =>
            e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.description?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      // Filter by status
      if (statusFilter === "active") {
        filteredEvents = filteredEvents.filter((e) => e.isActive);
      } else if (statusFilter === "inactive") {
        filteredEvents = filteredEvents.filter((e) => !e.isActive);
      } else if (statusFilter === "featured") {
        filteredEvents = filteredEvents.filter((e) => e.isFeatured);
      }

      setEvents(filteredEvents);
      setCurrentPage(1);
    } catch (err) {
      toast.error("Failed to load events");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [typeFilter, statusFilter]);

  // ================= SEARCH =================
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Filter on change
    let filteredEvents = events;
    if (value) {
      filteredEvents = filteredEvents.filter(
        (e) =>
          e.title.toLowerCase().includes(value.toLowerCase()) ||
          e.description?.toLowerCase().includes(value.toLowerCase())
      );
    }
    setCurrentPage(1);
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/events/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Delete failed");
      }

      setEvents((prev) => prev.filter((e) => e.id !== id));
      toast.success("Event deleted successfully");
    } catch (err) {
      toast.error("Failed to delete event");
      console.error(err);
    } finally {
      setDeleteId(null);
    }
  };

  // ================= PAGINATION =================
  const filteredEvents = searchTerm
    ? events.filter(
        (e) =>
          e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : events;

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const translateEventType = (type) => {
    if (!type) return "";
    if (type === "In-Person") return "Trực tiếp";
    if (type === "Virtual") return "Trực tuyến";
    if (type === "Hybrid") return "Kết hợp";
    return type;
  };

  if (loading) {
    return <div className="loading">Đang tải sự kiện...</div>;
  }

  return (
    <div className="events-admin-container">
      <div className="events-admin-header">
        <h1>Quản lý sự kiện</h1>
        <Link to="/events/add" className="btn-add">
          + Thêm sự kiện
        </Link>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="events-admin-controls">
        <div className="search-group">
          <input
            type="text"
            placeholder="Tìm theo tiêu đề hoặc mô tả..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Tất cả loại sự kiện</option>
            <option value="In-Person">Trực tiếp</option>
            <option value="Virtual">Trực tuyến</option>
            <option value="Hybrid">Kết hợp</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Không hoạt động</option>
            <option value="featured">Nổi bật</option>
          </select>

          <button onClick={fetchEvents} className="btn-refresh">
            Làm mới
          </button>
        </div>
      </div>

      {/* EVENTS TABLE */}
      <div className="events-table-wrapper">
        <table className="events-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tiêu đề</th>
              <th>Loại</th>
              <th>Ngày</th>
              <th>Địa điểm</th>
              <th>Ngành</th>
              <th>Khu vực</th>
              <th>Trạng thái</th>
              <th>Nổi bật</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {paginatedEvents.length === 0 ? (
              <tr>
                <td colSpan="10" className="no-data">
                  Không có sự kiện
                </td>
              </tr>
            ) : (
              paginatedEvents.map((event) => (
                <tr key={event.id}>
                  <td className="id-col">{event.id}</td>
                  <td className="title-col">
                    <div className="title-text">{event.title}</div>
                    <small>{event.description?.substring(0, 50)}...</small>
                  </td>
                  <td>
                    <span className={`badge badge-${event.eventType.toLowerCase()}`}>
                      {translateEventType(event.eventType)}
                    </span>
                  </td>
                  <td className="date-col">
                    {formatDate(event.startDate)}
                    {event.endDate && event.startDate !== event.endDate && (
                      <>
                        <br />
                        <small>đến {formatDate(event.endDate)}</small>
                      </>
                    )}
                  </td>
                  <td className="location-col">{event.location}</td>
                  <td className="industry-col">{event.industry}</td>
                  <td className="region-col">{event.region}</td>
                  <td>
                    <span className={`status ${event.isActive ? "active" : "inactive"}`}>
                      {event.isActive ? "✓ Hoạt động" : "✗ Không hoạt động"}
                    </span>
                  </td>
                  <td>
                    <span className={event.isFeatured ? "featured yes" : "featured no"}>
                      {event.isFeatured ? "★ Có" : "Không"}
                    </span>
                  </td>
                  <td className="actions-col">
                    <Link
                      to={`/events/edit/${event.id}`}
                      className="btn-edit"
                      title="Sửa"
                    >
                      ✏️ Sửa
                    </Link>
                    <button
                      onClick={() => setDeleteId(event.id)}
                      className="btn-delete"
                      title="Xóa"
                    >
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            ← Trước
          </button>

          <div className="page-info">
            Trang <strong>{currentPage}</strong> trên <strong>{totalPages}</strong>
          </div>

          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Tiếp →
          </button>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <ConfirmDeleteDialog
          message="Bạn có chắc chắn muốn xóa sự kiện này? Hành động này không thể hoàn tác."
          onConfirm={() => handleDelete(deleteId)}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
};

export default EventsList;
