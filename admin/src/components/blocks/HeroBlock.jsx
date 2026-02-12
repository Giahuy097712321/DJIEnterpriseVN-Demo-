import React from "react";

const HeroBlock = ({ data }) => {
  // Dữ liệu mặc định
  const bg =
    data.bgImage ||
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80";
  const title = data.title || "TIÊU ĐỀ SẢN PHẨM";
  const sub = data.subtitle || "Mô tả ngắn về sản phẩm này";

  return (
    <div
      style={{
        height: "500px",
        backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        textAlign: "center",
        position: "relative",
      }}
    >
      <h1
        style={{
          fontSize: "3.5rem",
          fontWeight: "bold",
          margin: "0 0 20px",
          textShadow: "0 2px 10px rgba(0,0,0,0.5)",
        }}
      >
        {title}
      </h1>
      <p style={{ fontSize: "1.25rem", maxWidth: "700px", lineHeight: "1.6" }}>
        {sub}
      </p>
      {data.buttonText && (
        <button
          style={{
            marginTop: "30px",
            padding: "12px 30px",
            background: "#0070f0",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontSize: "16px",
            fontWeight: "bold",
          }}
        >
          {data.buttonText}
        </button>
      )}
    </div>
  );
};

export default HeroBlock;
