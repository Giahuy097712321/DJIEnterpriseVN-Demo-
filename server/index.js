require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');

const industryRoutes = require('./routes/industryRoutes');
const bannerRoutes = require('./routes/banner');
const navigationRoutes = require('./routes/navigationRoutes');
<<<<<<< HEAD
const applicationRoutes = require('./routes/applications');
const newsRoutes = require('./routes/newsRoutes');
const newsCategoryRoutes = require('./routes/newsCategoryRoutes');
const NewsCategory = require('./models/NewsCategory');
=======
const loginRoutes = require('./routes/login'); // Import route login

// --- [MỚI] 1. Import route applications vừa tạo ---
const applicationRoutes = require('./routes/applications'); 
>>>>>>> 22fa78c1ea677b74d298011c0feb661ca5631e3f

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/navigation', navigationRoutes);
app.use('/api/industries', industryRoutes);
app.use('/api/banners', bannerRoutes);
<<<<<<< HEAD
=======
app.use('/api/login', loginRoutes); // Đăng ký route login

// --- [MỚI] 2. Đăng ký route này với server ---
>>>>>>> 22fa78c1ea677b74d298011c0feb661ca5631e3f
app.use('/api/applications', applicationRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/news-categories', newsCategoryRoutes);

// Kết nối Database và chạy Server
sequelize.sync({ alter: true }).then(() => {
  console.log('✅ MySQL Database connected & synced');
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('❌ Database connection error:', err);
});