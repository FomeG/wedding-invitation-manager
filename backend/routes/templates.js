const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET: Lấy danh sách tất cả templates
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM templates WHERE is_active = TRUE ORDER BY id ASC'
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Lỗi khi lấy templates:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// GET: Lấy chi tiết một template
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM templates WHERE id = ?',
      [req.params.id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy template' });
    }
    
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Lỗi khi lấy template:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// POST: Tạo template mới
router.post('/', async (req, res) => {
  try {
    const { template_code, template_name, description, thumbnail_url } = req.body;
    
    const [result] = await db.query(
      'INSERT INTO templates (template_code, template_name, description, thumbnail_url) VALUES (?, ?, ?, ?)',
      [template_code, template_name, description, thumbnail_url]
    );
    
    res.json({ 
      success: true, 
      message: 'Tạo template thành công',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Lỗi khi tạo template:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

module.exports = router;