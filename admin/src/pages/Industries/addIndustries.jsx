import { useState } from "react";
import "./addIndustries.css";

const AddIndustries = () => {
  const [field, setField] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = {
      field,
      description,
      image,
    };

    console.log(data);
  };

  return (
    <div className="main-content">
      <h2>Thêm lĩnh vực</h2>

      <form onSubmit={handleSubmit}>
        <select value={field} onChange={(e) => setField(e.target.value)} required>
          <option value="">-- Chọn lĩnh vực --</option>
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

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
        />

        <button type="submit">Thêm lĩnh vực</button>
      </form>
    </div>
  );
};

export default AddIndustries;
