const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Tạo thư mục uploads nếu chưa có
const uploadDir = path.join(__dirname, '../uploads');
const imagesDir = path.join(uploadDir, 'images');
const musicDir = path.join(uploadDir, 'music');

[uploadDir, imagesDir, musicDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Cấu hình storage cho Multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Phân loại file theo type
    if (file.mimetype.startsWith('image/')) {
      cb(null, imagesDir);
    } else if (file.mimetype.startsWith('audio/')) {
      cb(null, musicDir);
    } else {
      cb(new Error('Invalid file type'), null);
    }
  },
  filename: function (req, file, cb) {
    // Tạo tên file unique với timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Chấp nhận images
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  }
  // Chấp nhận audio
  else if (file.mimetype.startsWith('audio/')) {
    cb(null, true);
  }
  else {
    cb(new Error('Chỉ chấp nhận file ảnh (jpg, png, gif) hoặc nhạc (mp3, wav)'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// POST: Upload single file
router.post('/single', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Không có file nào được upload' });
    }

    const fileUrl = `/uploads/${req.file.mimetype.startsWith('image/') ? 'images' : 'music'}/${req.file.filename}`;
    
    res.json({
      success: true,
      message: 'Upload file thành công',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        url: fileUrl
      }
    });
  } catch (error) {
    console.error('Lỗi upload:', error);
    res.status(500).json({ success: false, message: 'Lỗi khi upload file' });
  }
});

// POST: Upload multiple files
router.post('/multiple', upload.array('files', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Không có file nào được upload' });
    }

    const filesData = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      url: `/uploads/${file.mimetype.startsWith('image/') ? 'images' : 'music'}/${file.filename}`
    }));

    res.json({
      success: true,
      message: `Upload ${req.files.length} file thành công`,
      data: filesData
    });
  } catch (error) {
    console.error('Lỗi upload:', error);
    res.status(500).json({ success: false, message: 'Lỗi khi upload files' });
  }
});

// DELETE: Xóa file
router.delete('/:type/:filename', (req, res) => {
  try {
    const { type, filename } = req.params;
    const filePath = path.join(uploadDir, type, filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ success: true, message: 'Xóa file thành công' });
    } else {
      res.status(404).json({ success: false, message: 'File không tồn tại' });
    }
  } catch (error) {
    console.error('Lỗi xóa file:', error);
    res.status(500).json({ success: false, message: 'Lỗi khi xóa file' });
  }
});

module.exports = router;