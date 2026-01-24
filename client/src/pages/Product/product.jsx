import React from "react";
import "./product.css";

const products = [
  {
    name: "DJI Matrice 400",
    desc: "Thời gian bay mở rộng, Hiệu suất tốc độ cao | Tải trọng 6kg với khả năng tương thích đa dạng | Chuyến bay an toàn và tin cậy | Nâng cao trí tuệ và hiệu quả | Tự động hóa vận hành dễ dàng hơn | Nâng cấp phụ kiện toàn diện",
    image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
  },
  {
    name: "DJI Matrice 4 Series",
    desc: "Chức năng vận hành thông minh | Xuất sắc trong môi trường ánh sáng yếu | Tầm nhìn rõ nét và hình ảnh ổn định | Lập bản đồ chính xác hiệu quả cao | Tăng cường an toàn bay | Nâng cấp phụ kiện toàn diện",
    image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
  },
  {
    name: "Matrice 350 RTK",
    desc: "Thời gian bay tối đa 55 phút | Chuẩn bảo vệ IP55 | Truyền dẫn DJI O3 Enterprise | Tay cầm DJI RC Plus | 400 chu kỳ pin | Cảm biến & Định vị 6 hướng | Camera FPV nhìn đêm | Hỗ trợ đa tải trọng",
    image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
  },
  {
    name: "DJI Mavic 3 Enterprise Series",
    desc: "Nhỏ gọn và linh hoạt | Camera góc rộng CMOS 4/3 | Zoom lai 56× | Camera nhiệt 640×512 px | Thời gian bay tối đa 45 phút | Truyền dẫn DJI O3 Enterprise | Định vị RTK cấp độ centimet | Loa công suất lớn",
    image: "https://www-cdn.djiits.com/cms/uploads/f23c00b928367ef9c322a62f6016e8c7.png",
  },
];

export default function Product() {
  return (
    <div className="product-page">
      <div className="product-container">
        {/* Sidebar */}
        <aside className="sidebar">
          <ul>
            <li className="active">
              Thiết bị bay <span className="badge-new">Mới</span>
            </li>
            <li>Thiết bị tải</li>
            <li>Giải pháp vận hành từ xa</li>
            <li>Phần mềm</li>
            <li>Phụ kiện</li>
          </ul>
        </aside>

        {/* Content */}
        <main className="product-content">
          <div className="product-grid">
            {products.map((item, index) => (
              <div className="product-card" key={index}>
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
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}