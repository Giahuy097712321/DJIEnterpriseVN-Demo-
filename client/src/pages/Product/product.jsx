import React from "react";
import "./product.css";

const products = [
  {
    name: "DJI Matrice 400",
    desc: "Extended flight time, high-speed performance, large payload capacity.",
    image: "https://img53.ybzhan.cn/b444725b134243b49ca0aa3a64143e6c4d8a2ca331e37564c504d77d66e89d9e7d1e29f944ff9241.png",
  },
  {
    name: "DJI Matrice 4 Series",
    desc: "Intelligent operation functions, excellent low-light performance.",
    image: "https://img53.ybzhan.cn/b444725b134243b49ca0aa3a64143e6c4d8a2ca331e37564c504d77d66e89d9e7d1e29f944ff9241.png",
  },
  {
    name: "Matrice 350 RTK",
    desc: "55-min flight time, IP55 rating, enhanced transmission.",
    image: "https://img53.ybzhan.cn/b444725b134243b49ca0aa3a64143e6c4d8a2ca331e37564c504d77d66e89d9e7d1e29f944ff9241.png",
  },
  {
    name: "DJI Mavic 3 Enterprise",
    desc: "Compact, powerful drone for mapping & inspection.",
    image: "https://img53.ybzhan.cn/b444725b134243b49ca0aa3a64143e6c4d8a2ca331e37564c504d77d66e89d9e7d1e29f944ff9241.png",
  },
  {
    name: "Matrice 30 Series",
    desc: "High-performance sensors in a portable body.",
    image: "https://img53.ybzhan.cn/b444725b134243b49ca0aa3a64143e6c4d8a2ca331e37564c504d77d66e89d9e7d1e29f944ff9241.png",
  },
  {
    name: "DJI Mavic 3M",
    desc: "Multispectral imaging for agriculture.",
    image: "https://img53.ybzhan.cn/b444725b134243b49ca0aa3a64143e6c4d8a2ca331e37564c504d77d66e89d9e7d1e29f944ff9241.png",
  },
];

export default function Product() {
  return (
    <div className="product-page">
      {/* Sidebar */}
      <aside className="sidebar">
        <h4>Drones</h4>
        <ul>
          <li>Payloads</li>
          <li>Remote Drone</li>
          <li>Operation Solutions</li>
          <li>Software</li>
          <li>Accessories</li>
        </ul>
      </aside>

      {/* Content */}
      <main className="product-content">
        <div className="product-grid">
          {products.map((item, index) => (
            <div className="product-card" key={index}>
              <img src={item.image} alt={item.name} />
              <h3>{item.name}</h3>
              <p>{item.desc}</p>

              <div className="actions">
                <button className="btn-primary">Where to Buy</button>
                <button className="btn-outline">Learn More</button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
