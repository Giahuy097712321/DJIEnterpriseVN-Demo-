const express = require('express');
const jwt = require('jsonwebtoken');
const { Login } = require('../models'); // Ensure Login model is correctly imported
const sequelize = require('../config/database');
const router = express.Router();

// POST /api/login
router.post('/', async (req, res) => {
  const { username, password } = req.body;

  try {
    // Kiểm tra username có tồn tại không
    const user = await Login.findOne({ where: { username } });
    
    if (!user) {
      return res.status(401).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
    }

    // Kiểm tra mật khẩu (so sánh plain text do mật khẩu lưu không mã hóa)
    const isPasswordValid = password === user.password;
    
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
    }

    // Tạo token JWT
    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '1h' }
    );

    return res.json({ message: 'Đăng nhập thành công.', token });
  } catch (error) {
    console.error('Lỗi khi xử lý đăng nhập:', error);
    return res.status(500).json({ message: 'Đã xảy ra lỗi, vui lòng thử lại sau.' });
  }
});

module.exports = router;