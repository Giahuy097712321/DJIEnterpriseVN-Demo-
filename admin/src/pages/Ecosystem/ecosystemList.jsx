import React, { useEffect, useState } from "react";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import ConfirmDeleteDialog from "../../components/ConfirmDeleteDialog";
import EditEcosystemModal from "./editEcosystem";

import "./ecosystemList.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function EcosystemList() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [editCard, setEditCard] = useState(null);

  /* ================= FETCH ================= */
  const fetchCards = async () => {
    try {
      const res = await fetch(`${API_URL}/api/ecosystem`);
      const data = await res.json();

      if (!data.success) throw new Error();

      setCards(data.data || []);
    } catch {
      toast.error("Không tải được ecosystem");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/ecosystem/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!data.success) throw new Error();

      setCards((prev) => prev.filter((c) => c.id !== id));
      toast.success("Xóa thành công");
    } catch {
      toast.error("Xóa thất bại");
    }
  };

  if (loading) return <p style={{ marginLeft: 250 }}>Đang tải...</p>;

  return (
    <>
      <div className="eco-list">
        <div className="eco-header">
          <h3 className="eco-title">Danh sách Ecosystem</h3>

          <Link to="/ecosystem/add" className="btn-add-link">
            <button className="btn-add">
              <FaPlus /> Thêm mới
            </button>
          </Link>
        </div>

        <table>
          <thead>
            <tr>
              <th>Ảnh</th>

              <th>Tên (VI)</th>
              <th>Tên (EN)</th>

              <th>Nhóm (vn)</th>
              <th>Nhóm (en)</th>
              <th>Thứ tự</th>
              <th>Hiển thị</th>
              <th>Link</th>
              <th>Tùy chỉnh</th>
            </tr>
          </thead>

          <tbody>
            {cards.map((c) => (
              <tr key={c.id}>
                {/* IMAGE */}
                <td>
                  <img src={c.image_url} className="thumb" />
                </td>

                {/* TITLE VI */}
                <td className={!c.title_vi ? "missing" : ""}>
                  {c.title_vi || "Chưa dịch"}
                </td>

                {/* TITLE EN */}
                <td className={!c.title_en ? "missing" : ""}>
                  {c.title_en || "Chưa dịch"}
                </td>

                <td>{c.group_vi || "-"}</td>
                <td>{c.group_en || "-"}</td>

                <td>{c.sort_order}</td>

                <td>
                  <span className={c.is_active ? "status on" : "status off"}>
                    {c.is_active ? "ON" : "OFF"}
                  </span>
                </td>

                <td className="link-cell">
                  {c.external_link || "-"}
                </td>

                <td>
                  <div className="action-btns">
                    <button
                      className="btn-edit"
                      onClick={() => setEditCard(c)}
                    >
                      <FaEdit />
                    </button>

                    <button
                      className="btn-delete"
                      onClick={() => setDeleteId(c.id)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {!cards.length && (
              <tr>
                <td colSpan="8" style={{ padding: 20 }}>
                  Chưa có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <EditEcosystemModal
        open={!!editCard}
        card={editCard}
        onClose={() => setEditCard(null)}
        onUpdated={(updated) => {
          setCards((prev) =>
            prev.map((c) => (c.id === updated.id ? updated : c))
          );

        }}
      />

      <ConfirmDeleteDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          handleDelete(deleteId);
          setDeleteId(null);
        }}
      />
    </>
  );
}
