const express = require('express');
const router = express.Router();
const Industry = require('../models/Industry');

// GET: Lấy danh sách industries
router.get('/', async (req, res) => {
  try {
    const industries = await Industry.findAll();
    res.json(industries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST: Tạo dữ liệu mẫu (Chạy 1 lần để nạp data)
router.post('/seed', async (req, res) => {
  const sampleData = [
    {
      key: "publicSafety",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=2070&auto=format&fit=crop",
      path: "/industries/public-safety"
    },
    {
      key: "geospatial",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=2070&auto=format&fit=crop",
      path: "#"
    },
    {
      key: "inspection",
      image: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=2070&auto=format&fit=crop",
      path: "#"
    },
  ];

  try {
    await Industry.destroy({ where: {}, truncate: true }); // Xóa dữ liệu cũ
    const newIndustries = await Industry.bulkCreate(sampleData);
    res.status(201).json(newIndustries);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
