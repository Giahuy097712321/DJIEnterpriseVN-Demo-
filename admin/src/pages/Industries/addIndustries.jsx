import { useState, useRef } from "react";
import { FaImage } from "react-icons/fa";
import "./addIndustries.css";


const AddIndustries = () => {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const [field, setField] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);

    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = {
      field,
      description,
      image,
    };

    console.log(data);

    // reset
    setField("");
    setDescription("");
    setImage(null);
    setPreview(null);
  };

  return (
    <div className="main-content">
      <h2>Thêm Lĩnh Vực</h2>

      <form onSubmit={handleSubmit}>
        <select value={field} onChange={(e) => setField(e.target.value)} required>
          <option value="">-- Chọn lĩnh vực (Có thể là danh mục cấp 2 của Industries) --</option>
          <option value="nong-nghiep">Nông nghiệp</option>
          <option value="cong-nghiep">Công nghiệp</option>
          <option value="xay-dung">Xây dựng</option>
        </select>

        <textarea
          placeholder="Mô tả lĩnh vực"
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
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
              <span>Chọn ảnh lĩnh vực</span>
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

        <button type="submit">Thêm Lĩnh Vực</button>
      </form>
    </div>
  );
};

export default AddIndustries;

