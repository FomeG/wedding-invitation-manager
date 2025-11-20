const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET: Lấy danh sách tất cả invitations cho admin
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT i.*, t.template_name, t.template_code 
      FROM invitations i 
      JOIN templates t ON i.template_id = t.id 
      ORDER BY i.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Lỗi khi lấy invitations:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// GET: Lấy invitation theo slug (cho trang public)
router.get('/slug/:slug', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT i.*, t.template_code 
      FROM invitations i 
      JOIN templates t ON i.template_id = t.id 
      WHERE i.slug = ? AND i.is_published = TRUE
    `, [req.params.slug]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy thiệp cưới' });
    }
    
    // Tăng view count
    await db.query('UPDATE invitations SET views = views + 1 WHERE id = ?', [rows[0].id]);
    
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Lỗi khi lấy invitation:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// GET: Lấy invitation theo ID (cho admin edit)
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT i.*, t.template_code, t.template_name 
      FROM invitations i 
      JOIN templates t ON i.template_id = t.id 
      WHERE i.id = ?
    `, [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy thiệp cưới' });
    }
    
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Lỗi khi lấy invitation:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// POST: Tạo invitation mới
router.post('/', async (req, res) => {
  try {
    const {
      template_id, slug,
      bride_name, bride_parent, bride_instagram,
      groom_name, groom_parent, groom_instagram,
      wedding_date, wedding_time,
      venue_name, venue_address, venue_map_url,
      main_image_url, gallery_images,
      love_story, thank_you_message, music_url,
      bank_info, is_published
    } = req.body;
    
    const [result] = await db.query(`
      INSERT INTO invitations (
        template_id, slug,
        bride_name, bride_parent, bride_instagram,
        groom_name, groom_parent, groom_instagram,
        wedding_date, wedding_time,
        venue_name, venue_address, venue_map_url,
        main_image_url, gallery_images,
        love_story, thank_you_message, music_url,
        bank_info, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      template_id, slug,
      bride_name, bride_parent, bride_instagram,
      groom_name, groom_parent, groom_instagram,
      wedding_date, wedding_time,
      venue_name, venue_address, venue_map_url,
      main_image_url, JSON.stringify(gallery_images || []),
      love_story, thank_you_message, music_url,
      JSON.stringify(bank_info || {}), is_published || false
    ]);
    
    res.json({ 
      success: true, 
      message: 'Tạo thiệp cưới thành công',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Lỗi khi tạo invitation:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Slug đã tồn tại' });
    }
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// PUT: Cập nhật invitation
router.put('/:id', async (req, res) => {
  try {
    const {
      template_id, slug,
      bride_name, bride_parent, bride_instagram,
      groom_name, groom_parent, groom_instagram,
      wedding_date, wedding_time,
      venue_name, venue_address, venue_map_url,
      main_image_url, gallery_images,
      love_story, thank_you_message, music_url,
      bank_info, is_published
    } = req.body;
    
    await db.query(`
      UPDATE invitations SET
        template_id = ?, slug = ?,
        bride_name = ?, bride_parent = ?, bride_instagram = ?,
        groom_name = ?, groom_parent = ?, groom_instagram = ?,
        wedding_date = ?, wedding_time = ?,
        venue_name = ?, venue_address = ?, venue_map_url = ?,
        main_image_url = ?, gallery_images = ?,
        love_story = ?, thank_you_message = ?, music_url = ?,
        bank_info = ?, is_published = ?
      WHERE id = ?
    `, [
      template_id, slug,
      bride_name, bride_parent, bride_instagram,
      groom_name, groom_parent, groom_instagram,
      wedding_date, wedding_time,
      venue_name, venue_address, venue_map_url,
      main_image_url, JSON.stringify(gallery_images || []),
      love_story, thank_you_message, music_url,
      JSON.stringify(bank_info || {}), is_published || false,
      req.params.id
    ]);
    
    res.json({ success: true, message: 'Cập nhật thiệp cưới thành công' });
  } catch (error) {
    console.error('Lỗi khi cập nhật invitation:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Slug đã tồn tại' });
    }
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// DELETE: Xóa invitation
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM invitations WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Xóa thiệp cưới thành công' });
  } catch (error) {
    console.error('Lỗi khi xóa invitation:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

module.exports = router;