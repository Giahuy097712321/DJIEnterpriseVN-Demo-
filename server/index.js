require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./config/database");

// --- 1. IMPORT ROUTES ---
const productManagerRoutes = require("./routes/productManager"); // Quan trọng: file quản lý sản phẩm
const loginRoutes = require("./routes/login");
const industryRoutes = require("./routes/industryRoutes");
const bannerRoutes = require("./routes/banner");
const navigationRoutes = require("./routes/navigationRoutes");
const ecosystemRoutes = require("./routes/ecosystemRoutes");
const newsRoutes = require("./routes/newsRoutes");
const newsCategoryRoutes = require("./routes/newsCategoryRoutes");
const blogRoutes = require("./routes/blogRoutes");
const blogCategoryRoutes = require("./routes/blogCategoryRoutes");
const eventRoutes = require("./routes/eventRoutes");
const productRoutes = require("./routes/productRoutes");
const userStoreRoutes = require("./routes/userStoreRoutes");
const userStoreCategoryRoutes = require("./routes/userStoreCategoryRoutes");
const learningCenterRoutes = require("./routes/learningCenterRoutes");
const learningCenterCategoryRoutes = require("./routes/learningCenterCategoryRoutes");
const specsRoutes = require("./routes/specsRoutes");
const specsGroupTypeRoutes = require("./routes/specsGroupTypeRoutes");
const specsItemTypeRoutes = require("./routes/specsItemTypeRoutes");
// (Nếu có route applications thì import ở đây, nếu không thì bỏ qua)
// const applicationRoutes = require('./routes/applications');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- 2. ĐĂNG KÝ ROUTES (QUAN TRỌNG NHẤT) ---
// Frontend gọi /api/product-manager -> Server chạy vào productManagerRoutes
app.use("/api/product-manager", productManagerRoutes);

app.use("/api/login", loginRoutes);
app.use("/api/navigation", navigationRoutes);
app.use("/api/industries", industryRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/ecosystem", ecosystemRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/news-categories", newsCategoryRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/blog-categories", blogCategoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/user-stores", userStoreRoutes);
app.use("/api/user-store-categories", userStoreCategoryRoutes);
app.use("/api/learning-centers", learningCenterRoutes);
app.use("/api/learning-center-categories", learningCenterCategoryRoutes);
app.use("/api/specs", specsRoutes);
app.use("/api/group-types", specsGroupTypeRoutes);
app.use("/api/item-types", specsItemTypeRoutes);
// app.use('/api/applications', applicationRoutes);

// --- 3. KHỞI ĐỘNG SERVER ---
// Disabled auto-sync: using manual migrations instead
// sequelize
//   .sync({ alter: true })
//   .then(() => {
//     console.log("✅ MySQL Database connected & synced");
//     app.listen(PORT, () => {
//       console.log(`🚀 Server running on port ${PORT}`);
//       // In ra để kiểm tra xem route đã được nạp chưa
//       console.log("👉 Route /api/product-manager is ready!");
//     });
//   })
//   .catch((err) => {
//     console.error("❌ Database connection error:", err);
//   });

// Test database connection only
sequelize
  .authenticate()
  .then(() => {
    console.log("✅ MySQL Database connected");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log("👉 Route /api/product-manager is ready!");
    });
  })
  .catch((err) => {
    console.error("❌ Database connection error:", err);
  });
