require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Import routes
const templatesRoutes = require('./routes/templates');
const invitationsRoutes = require('./routes/invitations');

// Routes
app.use('/api/templates', templatesRoutes);
app.use('/api/invitations', invitationsRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Hệ thống Quản lý Thiệp Cưới',
    version: '1.0.0',
    endpoints: {
      templates: '/api/templates',
      invitations: '/api/invitations'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Đã xảy ra lỗi server!' 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});