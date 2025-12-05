const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET: Lấy danh sách lời chúc theo invitation_id
router.get('/:invitationId', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM wishes WHERE invitation_id = ? ORDER BY created_at DESC',
      [req.params.invitationId]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Lỗi khi lấy wishes:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// POST: Gửi lời chúc
router.post('/', async (req, res) => {
  try {
    const { invitation_id, guest_name, message } = req.body;
    
    if (!invitation_id || !guest_name || !message) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin' });
    }

    const [result] = await db.query(
      'INSERT INTO wishes (invitation_id, guest_name, message) VALUES (?, ?, ?)',
      [invitation_id, guest_name, message]
    );
    
    res.json({ 
      success: true, 
      message: 'Gửi lời chúc thành công',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Lỗi khi gửi wish:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// POST: Toggle like (thêm hoặc xóa like)
router.post('/like', async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const { invitation_id } = req.body;
    const ip_address = req.ip || req.socket.remoteAddress;

    if (!invitation_id) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Thiếu invitation_id' });
    }

    // Kiểm tra đã like chưa (với row lock để tránh race condition)
    const [existing] = await connection.query(
      'SELECT * FROM likes WHERE invitation_id = ? AND ip_address = ? FOR UPDATE',
      [invitation_id, ip_address]
    );

    let liked;
    let likeChange;

    if (existing.length > 0) {
      // Đã like rồi → Xóa like
      await connection.query(
        'DELETE FROM likes WHERE invitation_id = ? AND ip_address = ?',
        [invitation_id, ip_address]
      );
      likeChange = -1;
      liked = false;
    } else {
      // Chưa like → Thêm like
      await connection.query(
        'INSERT INTO likes (invitation_id, ip_address) VALUES (?, ?)',
        [invitation_id, ip_address]
      );
      likeChange = 1;
      liked = true;
    }

    // Update tổng số likes
    await connection.query(
      'UPDATE invitations SET total_likes = GREATEST(0, total_likes + ?) WHERE id = ?',
      [likeChange, invitation_id]
    );

    // Lấy số likes hiện tại
    const [updated] = await connection.query(
      'SELECT total_likes FROM invitations WHERE id = ?',
      [invitation_id]
    );

    await connection.commit();

    res.json({
      success: true,
      liked,
      total_likes: updated[0]?.total_likes || 0,
      message: liked ? 'Đã thích' : 'Đã bỏ like'
    });
  } catch (error) {
    await connection.rollback();
    console.error('Lỗi khi toggle like:', error);

    // Xử lý duplicate entry error (khi spam quá nhanh)
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Vui lòng chờ giây lát rồi thử lại'
      });
    }

    res.status(500).json({ success: false, message: 'Lỗi server' });
  } finally {
    connection.release();
  }
});

// GET: Kiểm tra user đã like chưa
router.get('/check-like/:invitationId', async (req, res) => {
  try {
    const ip_address = req.ip || req.connection.remoteAddress;
    
    const [rows] = await db.query(
      'SELECT * FROM likes WHERE invitation_id = ? AND ip_address = ?',
      [req.params.invitationId, ip_address]
    );
    
    const [invitation] = await db.query(
      'SELECT total_likes FROM invitations WHERE id = ?',
      [req.params.invitationId]
    );
    
    res.json({ 
      success: true, 
      liked: rows.length > 0,
      total_likes: invitation[0]?.total_likes || 0
    });
  } catch (error) {
    console.error('Lỗi khi check like:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

module.exports = router;