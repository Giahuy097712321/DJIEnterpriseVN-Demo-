import { useState, useRef } from "react";
import { FaImage } from "react-icons/fa";
import "./addNews.css";

const AddNews = () => {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const [field, setField] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [link, setLink] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);

    if (file) {
      setPreview(URL.createObjectURL(file));
      setLink(""); // có ảnh thì bỏ link
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = {
      field,
      title,
      content,
      image,
      link: image ? null : link,
    };

    console.log(data);

    // reset
    setField("");
    setTitle("");
    setContent("");
    setImage(null);
    setLink("");
    setPreview(null);
  };

  return (
    <div className="main-content">
      <h2>Thêm tin tức</h2>

      <form onSubmit={handleSubmit}>
        {/* LĨNH VỰC */}
        <select value={field} onChange={(e) => setField(e.target.value)} required>
          <option value="">-- Chọn lĩnh vực (có thể là danh mục cấp 2 của Industries) --</option>
          <option value="nong-nghiep">Nông nghiệp</option>
          <option value="cong-nghiep">Công nghiệp</option>
          <option value="xay-dung">Xây dựng</option>
        </select>

        {/* TÊN TIN */}
        <input
          type="text"
          placeholder="Tên tin tức"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        {/* NỘI DUNG */}
        <textarea
          placeholder="Nội dung tin tức"
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />

        {/* IMAGE UPLOAD */}
        <div
          className="image-upload-box"
          onClick={() => fileRef.current.click()}
        >
          {preview ? (
            <img src={preview} alt="Preview" className="preview-img" />
          ) : (
            <>
              <FaImage size={40} />
              <span>Chọn ảnh tin tức</span>
            </>
          )}
        </div>

        <input
          type="file"
          accept="image/*"
          ref={fileRef}
          onChange={handleImageChange}
          hidden
        />

        {/* LINK (chỉ hiện khi KHÔNG có ảnh) */}
        {!image && (
          <input
            type="text"
            placeholder="Link ảnh"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
        )}

        <button type="submit">Thêm tin</button>
      </form>
    </div>
  );
};

export default AddNews;

