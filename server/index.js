require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');

// --- Import các Routes hiện có ---
const productManagerRoutes = require('./routes/productManager'); // Route quản lý (Admin)
const industryRoutes = require('./routes/industryRoutes');
const bannerRoutes = require('./routes/banner');
const navigationRoutes = require('./routes/navigationRoutes');
const ecosystemRoutes = require('./routes/ecosystemRoutes');


// --- [MỚI] 1. Import route applications vừa tạo ---
const applicationRoutes = require('./routes/applications'); 
const loginRoutes = require('./routes/login'); // Import route login
const loginRoutes = require('./routes/login');
const applicationRoutes = require('./routes/applications');
const newsRoutes = require('./routes/newsRoutes');
const newsCategoryRoutes = require('./routes/newsCategoryRoutes');
const NewsCategory = require('./models/NewsCategory');

// --- [MỚI] Import Route sản phẩm hiển thị (Client) ---
const productRoutes = require('./routes/productRoutes'); 

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- Đăng ký Routes ---
app.use('/api/navigation', navigationRoutes);
app.use('/api/industries', industryRoutes);
app.use('/api/banners', bannerRoutes);
app.use("/api/ecosystem", ecosystemRoutes);

// --- [MỚI] 2. Đăng ký route này với server ---
app.use('/api/login', loginRoutes); // Đăng ký route login
app.use('/api/product-manager', productManagerRoutes);
app.use('/api/login', loginRoutes);
app.use('/api/product-manager', productManagerRoutes); // Quản lý thêm/sửa/xóa
app.use('/api/applications', applicationRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/news-categories', newsCategoryRoutes);

// --- [MỚI] Đăng ký Route hiển thị sản phẩm ---
// Frontend sẽ gọi: /api/products/categories và /api/products/items
app.use('/api/products', productRoutes);

// Kết nối Database và chạy Server
sequelize.sync({ alter: true }).then(() => {
  console.log('✅ MySQL Database connected & synced');
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('❌ Database connection error:', err);
});