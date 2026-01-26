import React, { useState } from "react";
import "./product.css";

// Định nghĩa danh mục
const CATEGORIES = [
  { id: "drones", label: "Thiết bị bay", isNew: true },
  { id: "payloads", label: "Thiết bị tải" },
  { id: "remote", label: "Giải pháp vận hành từ xa" },
  { id: "software", label: "Phần mềm" },
  { id: "accessories", label: "Phụ kiện" },
];

// Dữ liệu sản phẩm (đã thêm category để lọc)
const PRODUCTS_DATA = [
  {
    id: 1,
    category: "drones",
    name: "DJI Matrice 400",
    desc: "Thời gian bay mở rộng, Hiệu suất tốc độ cao | Tải trọng 6kg với khả năng tương thích đa dạng | Chuyến bay an toàn và tin cậy | Nâng cao trí tuệ và hiệu quả | Tự động hóa vận hành dễ dàng hơn | Nâng cấp phụ kiện toàn diện",
    image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
  },
  {
    id: 2,
    category: "drones",
    name: "DJI Matrice 4 Series",
    desc: "Chức năng vận hành thông minh | Xuất sắc trong môi trường ánh sáng yếu | Tầm nhìn rõ nét và hình ảnh ổn định | Lập bản đồ chính xác hiệu quả cao | Tăng cường an toàn bay | Nâng cấp phụ kiện toàn diện",
    image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
  },
  {
    id: 3,
    category: "drones",
    name: "Matrice 350 RTK",
    desc: "Thời gian bay tối đa 55 phút | Chuẩn bảo vệ IP55 | Truyền dẫn DJI O3 Enterprise | Tay cầm DJI RC Plus | 400 chu kỳ pin | Cảm biến & Định vị 6 hướng | Camera FPV nhìn đêm | Hỗ trợ đa tải trọng",
    image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
  },
  {
    id: 4,
    category: "drones",
    name: "DJI Mavic 3 Enterprise Series",
    desc: "Nhỏ gọn và linh hoạt | Camera góc rộng CMOS 4/3 | Zoom lai 56× | Camera nhiệt 640×512 px | Thời gian bay tối đa 45 phút | Truyền dẫn DJI O3 Enterprise | Định vị RTK cấp độ centimet | Loa công suất lớn",
    image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
  },
  // Thêm dữ liệu mẫu cho các tab khác hoạt động
  {
    id: 5,
    category: "payloads",
    name: "Zenmuse L2",
    desc: "Cảm biến LiDAR tích hợp cao | Độ chính xác cao | Hiệu quả vượt trội",
    image: "https://www-cdn.djiits.com/cms/uploads/9f8b9350413009653063544521487532.png",
  },
  {
    id: 6,
    category: "software",
    name: "DJI FlightHub 2",
    desc: "Quản lý hoạt động drone trên nền tảng đám mây toàn diện.",
    image: "https://www-cdn.djiits.com/cms/uploads/2f2329618165b4528198539276532483.png",
  },
];

export default function Product() {
  const [activeCategory, setActiveCategory] = useState("drones");

  const filteredProducts = PRODUCTS_DATA.filter(
    (item) => item.category === activeCategory
  );

  return (
    <div className="product-page">
      <div className="product-container">
        {/* Sidebar */}
        <aside className="sidebar">
          <ul>
            {CATEGORIES.map((cat) => (
              <li
                key={cat.id}
                className={activeCategory === cat.id ? "active" : ""}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label} {cat.isNew && <span className="badge-new">Mới</span>}
              </li>
            ))}
          </ul>
        </aside>

        {/* Content */}
        <main className="product-content">
          <div className="product-grid">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((item) => (
                <div className="product-card" key={item.id}>
                <div className="card-image-wrapper">
                  <img src={item.image} alt={item.name} />
                </div>
                <h3>{item.name}</h3>
                <p>{item.desc}</p>

                <div className="actions">
                  <button className="btn btn-primary">Mua ngay</button>
                  <button className="btn btn-secondary">Tìm hiểu thêm</button>
                </div>
              </div>
              ))
            ) : (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "#666" }}>
                <p>Đang cập nhật sản phẩm...</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}