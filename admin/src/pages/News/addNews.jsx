import { useState } from "react";
import "./addNews.css";

const AddNews = () => {
  const [field, setField] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [link, setLink] = useState("");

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
  };

  return (
    <div className="main-content">
      <h2>Thêm tin tức</h2>

      <form onSubmit={handleSubmit}>
        {/* LĨNH VỰC */}
        <select value={field} onChange={(e) => setField(e.target.value)} required>
          <option value="">-- Chọn lĩnh vực --</option>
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

        {/* ẢNH */}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
        />

        {/* LINK (ẨN KHI ĐÃ CÓ ẢNH) */}
        {!image && (
          <input
            type="text"
            placeholder="Link bài viết"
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
