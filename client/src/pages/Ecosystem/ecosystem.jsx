import { useEffect, useState } from "react";
import "./ecosystem.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Ecosystem() {
  const [groups, setGroups] = useState({});
  const [activeGroup, setActiveGroup] = useState("");
  const [loading, setLoading] = useState(true);

  /* ================= FETCH API ================= */
useEffect(() => {
  const fetchData = async () => {
    try {
      const res = await fetch(`${API_URL}/api/ecosystem/grouped?lang=vi`);
      const data = await res.json();

      console.log("API response:", data);

      if (!data.success || !data.data) return;

      setGroups(data.data);

      const keys = Object.keys(data.data);

      if (keys.length > 0) {
        setActiveGroup(keys[0]);
      }
    } catch (err) {
      console.error("Fetch ecosystem failed:", err);
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, []);


  if (loading) return <p className="eco-loading">Đang tải danh mục...</p>;

  const menu = Object.keys(groups);
  const cards = groups[activeGroup] || [];

  return (
    <div className="eco-page">
      <div className="eco-container">
        <div className="eco-layout">

          {/* ================= SIDEBAR ================= */}
          <aside className="eco-sidebar">
            {menu.map((item) => (
              <div
                key={item}
                className={`eco-menu-item ${
                  activeGroup === item ? "active" : ""
                }`}
                onClick={() => setActiveGroup(item)}
              >
                {item}
              </div>
            ))}
          </aside>

          {/* ================= CONTENT ================= */}
          <main className="eco-content">
            <div className="eco-grid">
              {cards.map((item) => (
                <div key={item.id} className="eco-card">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="eco-logo"
                  />

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  {item.external_link && (
                    <a
                      href={item.external_link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <button className="eco-btn">
                        Tìm hiểu thêm
                      </button>
                    </a>
                  )}
                </div>
              ))}
            </div>

            {!cards.length && (
              <p style={{ marginTop: 40 }}>
                Chưa có dữ liệu
              </p>
            )}
          </main>

        </div>
      </div>
    </div>
  );
}
