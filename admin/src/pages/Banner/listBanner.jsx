import React, { useEffect, useState } from "react";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "./banner-list.css";
import BannerEditModal from "./BannerEditModal";
import ConfirmDeleteDialog from "../../components/ConfirmDeleteDialog";

const API_URL = import.meta.env.VITE_API_URL

const BannerList = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editBanner, setEditBanner] = useState(null);
  const [deleteId, setDeleteId] = useState(null);


  // ================= FETCH =================
  const fetchBanners = async () => {
    try {
      const res = await fetch(`${API_URL}/api/banners/admin`);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Fetch banner failed");
      }

      setBanners(data.data || []);
    } catch (err) {
      toast.error("Không tải được danh sách banner");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchBanners();
  }, []);

  // ================= DELETE =================
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/banners/${id}`, {
        method: "DELETE"
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Xóa thất bại");
      }

      setBanners((prev) => prev.filter((b) => b.id !== id));
      toast.success("Xóa banner thành công");
    } catch (err) {
      toast.error("Lỗi " + err.message);
    }
  };


  // ================= LOADING =================
  if (loading) {
    return <p style={{ marginLeft: 250 }}>Đang tải banner...</p>;
  }

  return (
    <>

      <div className="banner-list">
        <div className="banner-header">
          <h3 className="banner-title">Danh Sách Banner ( Chỗ chỉnh sửa ảnh - sau này có thể kêu chỉnh bằng upload - hiện tại chỉ có link ảnh)</h3>

          <Link to="/banner/add" className="btn-add-link">
            <button className="btn-add">
              <FaPlus /> Thêm Mới
            </button>
          </Link>
        </div>

        <table>
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tên</th>
              {/* <th>Link liên kết</th> */}
              <th>TT Hiển thị</th>
              <th>Hiển thị</th>
              <th>Tùy chỉnh</th>
            </tr>
          </thead>

          <tbody>
            {banners.map((banner) => (
              <tr key={banner.id}>
                <td>
                  <img
                    src={banner.bgImage}
                    alt={banner.key}
                    className="thumb"
                  />
                </td>

                <td>{banner.key}</td>

                {/* <td className="link-cell">
                  {banner.bannerLink || "-"}
                </td> */}

                <td>{banner.order}</td>

                <td>
                  <span
                    className={banner.isActive ? "status on" : "status off"}
                  >
                    {banner.isActive ? "ON" : "OFF"}
                  </span>
                </td>

                <td>
                  <div className="action-btns">
                    <button
                      className="btn-edit"
                      title="Sửa banner"
                      onClick={() => setEditBanner(banner)}
                    >
                      <FaEdit />
                    </button>

                    <button
                      className="btn-delete"
                      title="Xóa banner"
                      onClick={() => setDeleteId(banner.id)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {!banners.length && (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: 20 }}>
                  Chưa có banner nào
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* ================= MODAL EDIT ================= */}
        <BannerEditModal
          open={!!editBanner}
          banner={editBanner}
          onClose={() => setEditBanner(null)}
          onUpdated={(updated) => {
            setBanners((prev) =>
              prev.map((b) =>
                b.id === updated.id ? updated : b
              )
            );
            toast.success("Cập nhật banner thành công");
            setEditBanner(null);
          }}
        />
      </div>
      {deleteId && (
        <ConfirmDeleteDialog
          message="Are you sure you want to delete this banner? This action cannot be undone."
          onCancel={() => setDeleteId(null)}
          onConfirm={() => {
            handleDelete(deleteId);
            setDeleteId(null);
          }}
        />
      )}

    </>
  );
};

export default BannerList;
