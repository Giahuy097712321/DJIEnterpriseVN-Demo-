require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./config/database");

// Import Routes
const productManagerRoutes = require("./routes/productManager");
const loginRoutes = require("./routes/login");
// ... các import khác giữ nguyên ...

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json()); // Middleware này phải nằm TRƯỚC các routes

// Đăng ký Route - Đảm bảo đường dẫn này khớp với URL Frontend gọi
app.use("/api/product-manager", productManagerRoutes);
app.use("/api/login", loginRoutes);
// ... các app.use khác giữ nguyên ...

// Đồng bộ DB và chạy Server
sequelize
  .sync({ alter: true })
  .then(() => {
    console.log("✅ MySQL Database connected & synced");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Database connection error:", err);
  });
