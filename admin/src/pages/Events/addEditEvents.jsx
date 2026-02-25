import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import "./events-admin.css";

const API_URL = import.meta.env.VITE_API_URL;

const AddEditEvents = ({ isEdit = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    titleEn: "",
    titleVi: "",
    descriptionEn: "",
    descriptionVi: "",
    contentEn: "",
    contentVi: "",
    image: "",
    eventType: "In-Person",
    industryEn: "",
    industryVi: "",
    regionEn: "",
    regionVi: "",
    startDate: "",
    startTime: "",
    locationEn: "",
    locationVi: "",
    venueEn: "",
    venueVi: "",
    registrationUrl: "",
    isFeatured: false,
    isActive: true,
  });

  // Fetch event if editing
  useEffect(() => {
    if (isEdit && id) {
      const fetchEvent = async () => {
        try {
          const res = await fetch(`${API_URL}/api/events/${id}?raw=true`);
          const data = await res.json();

          if (data.success && data.data) {
            const event = data.data;
            setFormData({
              titleEn: event.titleEn || "",
              titleVi: event.titleVi || "",
              descriptionEn: event.descriptionEn || "",
              descriptionVi: event.descriptionVi || "",
              contentEn: event.contentEn || "",
              contentVi: event.contentVi || "",
              image: event.image || "",
              eventType: event.eventType || "In-Person",
              industryEn: event.industryEn || "",
              industryVi: event.industryVi || "",
              regionEn: event.regionEn || "",
              regionVi: event.regionVi || "",
              startDate: event.startDate ? event.startDate.split("T")[0] : "",
              startTime: event.startTime || "",
              locationEn: event.locationEn || "",
              locationVi: event.locationVi || "",
              venueEn: event.venueEn || "",
              venueVi: event.venueVi || "",
              registrationUrl: event.registrationUrl || "",
              isFeatured: event.isFeatured || false,
              isActive: event.isActive !== undefined ? event.isActive : true,
            });
          } else {
            toast.error("Event not found");
            navigate("/events");
          }
        } catch (err) {
          toast.error("Failed to load event");
          console.error(err);
          navigate("/events");
        } finally {
          setLoading(false);
        }
      };

      fetchEvent();
    } else {
      // If not editing, just set loading to false immediately
      setLoading(false);
    }
  }, [id, isEdit, navigate]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (
      !formData.titleEn ||
      !formData.titleVi ||
      !formData.eventType ||
      !formData.startDate
    ) {
      toast.error("Please fill in required fields (Title EN/VI, Event Type, Start Date)");
      return;
    }

    setSubmitting(true);

    try {
      const url = isEdit ? `${API_URL}/api/events/${id}` : `${API_URL}/api/events`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Operation failed");
      }

      toast.success(isEdit ? "Event updated successfully" : "Event created successfully");
      navigate("/events");
    } catch (err) {
      toast.error(err.message || "Failed to save event");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Đang tải...</div>;
  }

  return (
    <div className="event-form-container">
      <div className="form-header">
        <h1>{isEdit ? "✏️ Chỉnh sửa sự kiện" : "➕ Thêm sự kiện mới"}</h1>
        <Link to="/events" className="btn-back">
          ← Quay lại danh sách
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="event-form">
        {/* ============ BASIC INFO ============ */}
        <fieldset>
          <legend>📋 Thông tin cơ bản</legend>

          <div className="form-group">
            <label htmlFor="titleEn">
              Tiêu đề (Tiếng Anh) <span className="required">*</span>
            </label>
            <input
              type="text"
              id="titleEn"
              name="titleEn"
              value={formData.titleEn}
              onChange={handleChange}
              placeholder="ví dụ: Build Expo 2026"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="titleVi">
              Tiêu đề (Tiếng Việt) <span className="required">*</span>
            </label>
            <input
              type="text"
              id="titleVi"
              name="titleVi"
              value={formData.titleVi}
              onChange={handleChange}
              placeholder="ví dụ: Triển lãm xây dựng 2026"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="eventType">
              Loại sự kiện <span className="required">*</span>
            </label>
            <select
              id="eventType"
              name="eventType"
              value={formData.eventType}
              onChange={handleChange}
              required
            >
              <option value="In-Person">Trực tiếp</option>
              <option value="Virtual">Trực tuyến</option>
              <option value="Hybrid">Kết hợp</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="image">URL ảnh sự kiện</label>
            <input
              type="url"
              id="image"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
            {formData.image && (
              <div className="image-preview">
                <img src={formData.image} alt="Event preview" />
              </div>
            )}
          </div>
        </fieldset>

        {/* ============ DESCRIPTION ============ */}
        <fieldset>
          <legend>📝 Mô tả</legend>

          <div className="form-group">
            <label htmlFor="descriptionEn">Mô tả (Tiếng Anh)</label>
            <textarea
              id="descriptionEn"
              name="descriptionEn"
              value={formData.descriptionEn}
              onChange={handleChange}
              placeholder="Mô tả ngắn bằng tiếng Anh"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="descriptionVi">Mô tả (Tiếng Việt)</label>
            <textarea
              id="descriptionVi"
              name="descriptionVi"
              value={formData.descriptionVi}
              onChange={handleChange}
              placeholder="Mô tả ngắn bằng tiếng Việt"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="contentEn">Nội dung (Tiếng Anh)</label>
            <textarea
              id="contentEn"
              name="contentEn"
              value={formData.contentEn}
              onChange={handleChange}
              placeholder="Nội dung chi tiết bằng tiếng Anh"
              rows="6"
            />
          </div>

          <div className="form-group">
            <label htmlFor="contentVi">Nội dung (Tiếng Việt)</label>
            <textarea
              id="contentVi"
              name="contentVi"
              value={formData.contentVi}
              onChange={handleChange}
              placeholder="Nội dung chi tiết bằng tiếng Việt"
              rows="6"
            />
          </div>
        </fieldset>

        {/* ============ DATE & LOCATION ============ */}
        <fieldset>
          <legend>📍 Ngày & Địa điểm</legend>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">
                Ngày bắt đầu <span className="required">*</span>
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="startTime">Thời gian bắt đầu</label>
              <input
                type="time"
                id="startTime"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="locationEn">Địa điểm (Tiếng Anh)</label>
              <input
                type="text"
                id="locationEn"
                name="locationEn"
                value={formData.locationEn}
                onChange={handleChange}
                placeholder="ví dụ: Ho Chi Minh City"
              />
            </div>

            <div className="form-group">
              <label htmlFor="locationVi">Địa điểm (Tiếng Việt)</label>
              <input
                type="text"
                id="locationVi"
                name="locationVi"
                value={formData.locationVi}
                onChange={handleChange}
                placeholder="ví dụ: TP Hồ Chí Minh"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="venueEn">Địa điểm tổ chức (Tiếng Anh)</label>
              <input
                type="text"
                id="venueEn"
                name="venueEn"
                value={formData.venueEn}
                onChange={handleChange}
                placeholder="ví dụ: Saigon Convention Centre"
              />
            </div>

            <div className="form-group">
              <label htmlFor="venueVi">Địa điểm tổ chức (Tiếng Việt)</label>
              <input
                type="text"
                id="venueVi"
                name="venueVi"
                value={formData.venueVi}
                onChange={handleChange}
                placeholder="ví dụ: Trung tâm Hội nghị Sài Gòn"
              />
            </div>
          </div>
        </fieldset>

        {/* ============ INDUSTRY & REGION ============ */}
        <fieldset>
          <legend>🏢 Ngành & Khu vực</legend>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="industryEn">Ngành (Tiếng Anh)</label>
              <select
                id="industryEn"
                name="industryEn"
                value={formData.industryEn}
                onChange={handleChange}
              >
                <option value="">Chọn ngành</option>
                <option value="AEC and Surveying">AEC and Surveying</option>
                <option value="Technology and Innovation">Technology and Innovation</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Energy">Energy</option>
                <option value="Public Safety">Public Safety</option>
                <option value="General / Product-Focused">General / Product-Focused</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="industryVi">Ngành (Tiếng Việt)</label>
              <select
                id="industryVi"
                name="industryVi"
                value={formData.industryVi}
                onChange={handleChange}
              >
                <option value="">Chọn ngành</option>
                <option value="AEC và Khảo sát">AEC và Khảo sát</option>
                <option value="Công nghệ và Đổi mới">Công nghệ và Đổi mới</option>
                <option value="Cơ sở hạ tầng">Cơ sở hạ tầng</option>
                <option value="Năng lượng">Năng lượng</option>
                <option value="An Toàn Công Cộng">An Toàn Công Cộng</option>
                <option value="Tổng Quát / Tập Trung Sản Phẩm">
                  Tổng Quát / Tập Trung Sản Phẩm
                </option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="regionEn">Khu vực (Tiếng Anh)</label>
              <select
                id="regionEn"
                name="regionEn"
                value={formData.regionEn}
                onChange={handleChange}
              >
                <option value="">Chọn khu vực</option>
                <option value="Asia Pacific">Asia Pacific</option>
                <option value="Southeast Asia">Southeast Asia</option>
                <option value="North Asia">North Asia</option>
                <option value="Europe">Europe</option>
                <option value="Middle East">Middle East</option>
                <option value="Global">Global</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="regionVi">Khu vực (Tiếng Việt)</label>
              <select
                id="regionVi"
                name="regionVi"
                value={formData.regionVi}
                onChange={handleChange}
              >
                <option value="">Chọn khu vực</option>
                <option value="Châu Á Thái Bình Dương">Châu Á Thái Bình Dương</option>
                <option value="Đông Nam Á">Đông Nam Á</option>
                <option value="Bắc Á">Bắc Á</option>
                <option value="Châu Âu">Châu Âu</option>
                <option value="Trung Đông">Trung Đông</option>
                <option value="Toàn cầu">Toàn cầu</option>
              </select>
            </div>
          </div>
        </fieldset>

        {/* ============ REGISTRATION ============ */}
        <fieldset>
          <legend>🔗 Đăng ký & Trạng thái</legend>

          <div className="form-group">
            <label htmlFor="registrationUrl">URL đăng ký</label>
            <input
              type="url"
              id="registrationUrl"
              name="registrationUrl"
              value={formData.registrationUrl}
              onChange={handleChange}
              placeholder="https://example.com/register"
            />
          </div>

          <div className="form-group-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
              <span>Đang hoạt động</span>
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
              />
              <span>Nổi bật</span>
            </label>
          </div>
        </fieldset>

        {/* ============ ACTIONS ============ */}
        <div className="form-actions">
          <button
            type="submit"
            className="btn-submit"
            disabled={submitting}
          >
            {submitting
              ? "Đang lưu..."
              : isEdit
              ? "💾 Cập nhật"
              : "✅ Tạo sự kiện"}
          </button>

          <Link to="/events" className="btn-cancel">
            Hủy
          </Link>
        </div>
      </form>
    </div>
  );
};

export default AddEditEvents;
