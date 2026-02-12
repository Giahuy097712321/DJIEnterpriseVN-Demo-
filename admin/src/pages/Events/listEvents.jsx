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
      let url = `${API_URL}/api/events?limit=1000&lang=en`;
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
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return <div className="loading">Loading events...</div>;
  }

  return (
    <div className="events-admin-container">
      <div className="events-admin-header">
        <h1>Event Management</h1>
        <Link to="/events/add" className="btn-add">
          + Add New Event
        </Link>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="events-admin-controls">
        <div className="search-group">
          <input
            type="text"
            placeholder="Search by title or description..."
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
            <option value="">All Event Types</option>
            <option value="In-Person">In-Person</option>
            <option value="Virtual">Virtual</option>
            <option value="Hybrid">Hybrid</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="featured">Featured</option>
          </select>

          <button onClick={fetchEvents} className="btn-refresh">
            Refresh
          </button>
        </div>
      </div>

      {/* EVENTS TABLE */}
      <div className="events-table-wrapper">
        <table className="events-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Type</th>
              <th>Date</th>
              <th>Location</th>
              <th>Industry</th>
              <th>Region</th>
              <th>Status</th>
              <th>Featured</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedEvents.length === 0 ? (
              <tr>
                <td colSpan="10" className="no-data">
                  No events found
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
                      {event.eventType}
                    </span>
                  </td>
                  <td className="date-col">
                    {formatDate(event.startDate)}
                    {event.endDate && event.startDate !== event.endDate && (
                      <>
                        <br />
                        <small>to {formatDate(event.endDate)}</small>
                      </>
                    )}
                  </td>
                  <td className="location-col">{event.location}</td>
                  <td className="industry-col">{event.industry}</td>
                  <td className="region-col">{event.region}</td>
                  <td>
                    <span className={`status ${event.isActive ? "active" : "inactive"}`}>
                      {event.isActive ? "✓ Active" : "✗ Inactive"}
                    </span>
                  </td>
                  <td>
                    <span className={event.isFeatured ? "featured yes" : "featured no"}>
                      {event.isFeatured ? "★ Yes" : "No"}
                    </span>
                  </td>
                  <td className="actions-col">
                    <Link
                      to={`/events/edit/${event.id}`}
                      className="btn-edit"
                      title="Edit"
                    >
                      ✏️ Edit
                    </Link>
                    <button
                      onClick={() => setDeleteId(event.id)}
                      className="btn-delete"
                      title="Delete"
                    >
                      🗑️ Delete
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
            ← Previous
          </button>

          <div className="page-info">
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
          </div>

          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Next →
          </button>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <ConfirmDeleteDialog
          message="Are you sure you want to delete this event? This action cannot be undone."
          onConfirm={() => handleDelete(deleteId)}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
};

export default EventsList;
