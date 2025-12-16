import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save, Eye, Upload, X, Image, Music } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function TemplateEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    template_id: '',
    slug: '',
    bride_name: '',
    bride_parent: '',
    bride_instagram: '',
    bride_image_url: '',  // THÊM MỚI
    groom_name: '',
    groom_parent: '',
    groom_instagram: '',
    groom_image_url: '',  // THÊM MỚI
    wedding_date: '',
    wedding_time: '',
    venue_name: '',
    venue_address: '',
    venue_map_url: '',
    main_image_url: '',
    gallery_images: [],
    love_story: '',
    thank_you_message: '',
    music_url: '',
    bank_info: { bank_name: '', account_number: '', account_name: '' },
    is_published: false
  });

  useEffect(() => {
    fetchTemplates();
    if (isEditMode) {
      fetchInvitation();
    } else {
      setLoading(false);
    }
  }, [id]);

  const fetchTemplates = async () => {
    try {
      const res = await axios.get(`${API_URL}/templates`);
      setTemplates(res.data.data || []);
    } catch (error) {
      console.error('Lỗi khi tải templates:', error);
    }
  };

  const fetchInvitation = async () => {
    try {
      const res = await axios.get(`${API_URL}/invitations/${id}`);
      const data = res.data.data;
      
      setFormData({
        ...data,
        gallery_images: typeof data.gallery_images === 'string' 
          ? JSON.parse(data.gallery_images) 
          : data.gallery_images || [],
        bank_info: typeof data.bank_info === 'string'
          ? JSON.parse(data.bank_info)
          : data.bank_info || { bank_name: '', account_number: '', account_name: '' }
      });
    } catch (error) {
      console.error('Lỗi khi tải invitation:', error);
      alert('Không thể tải dữ liệu thiệp cưới!');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleBankInfoChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      bank_info: {
        ...prev.bank_info,
        [name]: value
      }
    }));
  };

  const handleGalleryChange = (e) => {
    const urls = e.target.value.split('\n').filter(url => url.trim());
    setFormData(prev => ({
      ...prev,
      gallery_images: urls
    }));
  };

  // Upload single image
  const handleImageUpload = async (e, fieldName) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file ảnh!');
      return;
    }

    // Xóa ảnh cũ nếu có
    const oldImageUrl = formData[fieldName];
    if (oldImageUrl && oldImageUrl.includes('localhost:5000')) {
      await deleteOldFile(oldImageUrl);
    }

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    try {
      const res = await axios.post(`${API_URL}/upload/single`, formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const fileUrl = `http://localhost:5000${res.data.data.url}`;
      setFormData(prev => ({ ...prev, [fieldName]: fileUrl }));
      alert('Upload ảnh thành công!');
    } catch (error) {
      console.error('Lỗi upload:', error);
      alert('Lỗi khi upload ảnh!');
    } finally {
      setUploading(false);
    }
  };

  // Upload multiple images for gallery
  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const invalidFiles = files.filter(f => !f.type.startsWith('image/'));
    if (invalidFiles.length > 0) {
      alert('Vui lòng chỉ chọn file ảnh!');
      return;
    }

    setUploading(true);
    const formDataUpload = new FormData();
    files.forEach(file => formDataUpload.append('files', file));

    try {
      const res = await axios.post(`${API_URL}/upload/multiple`, formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    
      const fileUrls = res.data.data.map(f => `http://localhost:5000${f.url}`);
      setFormData(prev => ({
        ...prev,
        gallery_images: [...(prev.gallery_images || []), ...fileUrls]
      }));
      alert(`Upload ${files.length} ảnh thành công!`);
    } catch (error) {
      console.error('Lỗi upload:', error);
      alert('Lỗi khi upload ảnh!');
    } finally {
      setUploading(false);
    }
  };

  // Upload music
  const handleMusicUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('audio/')) {
      alert('Vui lòng chọn file nhạc (mp3, wav)!');
      return;
    }

    // Xóa nhạc cũ nếu có
    const oldMusicUrl = formData.music_url;
    if (oldMusicUrl && oldMusicUrl.includes('localhost:5000')) {
      await deleteOldFile(oldMusicUrl);
    }

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    try {
      const res = await axios.post(`${API_URL}/upload/single`, formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const fileUrl = `http://localhost:5000${res.data.data.url}`;
      setFormData(prev => ({ ...prev, music_url: fileUrl }));
      alert('Upload nhạc thành công!');
    } catch (error) {
      console.error('Lỗi upload:', error);
      alert('Lỗi khi upload nhạc!');
    } finally {
      setUploading(false);
    }
  };

  // Delete old file from server
  const deleteOldFile = async (fileUrl) => {
    try {
      const urlParts = fileUrl.split('/');
      const fileName = urlParts.pop();
      const type = urlParts.pop(); // 'images' or 'music'
      
      await axios.delete(`${API_URL}/upload/${type}/${fileName}`);
      console.log('Đã xóa file cũ:', fileName);
    } catch (error) {
      console.error('Lỗi khi xóa file cũ:', error);
    }
  };

  // Remove image from gallery
  const removeGalleryImage = async (index) => {
    const imageUrl = formData.gallery_images[index];
    
    // Xóa file khỏi server nếu là file đã upload
    if (imageUrl && imageUrl.includes('localhost:5000')) {
      await deleteOldFile(imageUrl);
    }
    
    setFormData(prev => ({
      ...prev,
      gallery_images: prev.gallery_images.filter((_, i) => i !== index)
    }));
  };

  const generateSlug = (brideName, groomName) => {
    const bride = brideName.toLowerCase().split(' ').pop();
    const groom = groomName.toLowerCase().split(' ').pop();
    return `${groom}-${bride}`.replace(/[^a-z0-9-]/g, '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.template_id) {
      alert('Vui lòng chọn mẫu thiệp!');
      return;
    }

    if (!formData.slug) {
      const autoSlug = generateSlug(formData.bride_name, formData.groom_name);
      setFormData(prev => ({ ...prev, slug: autoSlug }));
      alert(`Slug tự động: ${autoSlug}. Vui lòng kiểm tra và lưu lại.`);
      return;
    }

    setSaving(true);
    try {
      if (isEditMode) {
        await axios.put(`${API_URL}/invitations/${id}`, formData);
        alert('Cập nhật thiệp cưới thành công!');
      } else {
        await axios.post(`${API_URL}/invitations`, formData);
        alert('Tạo thiệp cưới thành công!');
      }
      navigate('/admin');
    } catch (error) {
      console.error('Lỗi khi lưu:', error);
      alert(error.response?.data?.message || 'Không thể lưu thiệp cưới!');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-wedding-rose mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/admin')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-gray-600" />
              </button>
              <h1 className="text-3xl font-bold text-wedding-navy">
                {isEditMode ? 'Chỉnh Sửa Thiệp Cưới' : 'Tạo Thiệp Cưới Mới'}
              </h1>
            </div>
            {isEditMode && formData.slug && (
              <button
                onClick={() => window.open(`/thiep/${formData.slug}`, '_blank')}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
              >
                <Eye className="w-5 h-5" />
                Xem Thiệp
              </button>
            )}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Template Selection */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-wedding-navy mb-4">Chọn Mẫu Thiệp</h2>
            <select
              name="template_id"
              value={formData.template_id}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
            >
              <option value="">-- Chọn mẫu thiệp --</option>
              {templates.map(template => (
                <option key={template.id} value={template.id}>
                  {template.template_name} ({template.template_code})
                </option>
              ))}
            </select>
          </div>

          {/* Bride & Groom Info */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-wedding-navy mb-4">Thông Tin Cô Dâu & Chú Rể</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* CÔ DÂU */}
              <div className="space-y-4">
                <h3 className="font-semibold text-pink-600 text-lg">👰 Thông Tin Cô Dâu</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tên Cô Dâu *</label>
                  <input
                    type="text"
                    name="bride_name"
                    value={formData.bride_name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Thông Tin Cha Mẹ</label>
                  <input
                    type="text"
                    name="bride_parent"
                    value={formData.bride_parent}
                    onChange={handleChange}
                    placeholder="Con ông... và bà..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Instagram</label>
                  <input
                    type="text"
                    name="bride_instagram"
                    value={formData.bride_instagram}
                    onChange={handleChange}
                    placeholder="@instagram"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                  />
                </div>

                {/* ẢNH CÔ DÂU - MỚI */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ảnh Cô Dâu</label>
                  <div className="flex gap-4 items-start">
                    <label className="flex-shrink-0 cursor-pointer">
                      <div className="px-4 py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors flex items-center gap-2">
                        <Upload className="w-5 h-5" />
                        {uploading ? 'Đang tải...' : 'Upload'}
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'bride_image_url')}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="url"
                      name="bride_image_url"
                      value={formData.bride_image_url}
                      onChange={handleChange}
                      placeholder="Hoặc dán URL ảnh"
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                    />
                  </div>
                  {formData.bride_image_url && (
                    <div className="mt-4 relative">
                      <img 
                        src={formData.bride_image_url} 
                        alt="Preview Cô Dâu" 
                        className="w-full h-48 object-cover rounded-lg border-2 border-pink-300"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, bride_image_url: '' }))}
                        className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* CHÚ RỂ */}
              <div className="space-y-4">
                <h3 className="font-semibold text-blue-600 text-lg">🤵 Thông Tin Chú Rể</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tên Chú Rể *</label>
                  <input
                    type="text"
                    name="groom_name"
                    value={formData.groom_name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Thông Tin Cha Mẹ</label>
                  <input
                    type="text"
                    name="groom_parent"
                    value={formData.groom_parent}
                    onChange={handleChange}
                    placeholder="Con ông... và bà..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Instagram</label>
                  <input
                    type="text"
                    name="groom_instagram"
                    value={formData.groom_instagram}
                    onChange={handleChange}
                    placeholder="@instagram"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                  />
                </div>

                {/* ẢNH CHÚ RỂ - MỚI */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ảnh Chú Rể</label>
                  <div className="flex gap-4 items-start">
                    <label className="flex-shrink-0 cursor-pointer">
                      <div className="px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-2">
                        <Upload className="w-5 h-5" />
                        {uploading ? 'Đang tải...' : 'Upload'}
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'groom_image_url')}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="url"
                      name="groom_image_url"
                      value={formData.groom_image_url}
                      onChange={handleChange}
                      placeholder="Hoặc dán URL ảnh"
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                    />
                  </div>
                  {formData.groom_image_url && (
                    <div className="mt-4 relative">
                      <img 
                        src={formData.groom_image_url} 
                        alt="Preview Chú Rể" 
                        className="w-full h-48 object-cover rounded-lg border-2 border-blue-300"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, groom_image_url: '' }))}
                        className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Wedding Event Info */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-wedding-navy mb-4">Thông Tin Sự Kiện</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ngày Cưới *</label>
                <input
                  type="date"
                  name="wedding_date"
                  value={formData.wedding_date}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Giờ Cưới *</label>
                <input
                  type="time"
                  name="wedding_time"
                  value={formData.wedding_time}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Tên Địa Điểm *</label>
                <input
                  type="text"
                  name="venue_name"
                  value={formData.venue_name}
                  onChange={handleChange}
                  required
                  placeholder="Trung tâm tiệc cưới..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Địa Chỉ *</label>
                <textarea
                  name="venue_address"
                  value={formData.venue_address}
                  onChange={handleChange}
                  required
                  rows="2"
                  placeholder="123 Đường ABC, Quận XYZ..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Link Google Maps</label>
                <input
                  type="text"
                  name="venue_map_url"
                  value={formData.venue_map_url}
                  onChange={handleChange}
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Lấy link từ Google Maps → Share → Embed a map → Copy HTML (lấy phần trong src="...")
                </p>
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-wedding-navy mb-4">Hình Ảnh</h2>
            <div className="space-y-6">
              {/* Main Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ảnh Chính
                </label>
                <div className="flex gap-4 items-start">
                  <label className="flex-shrink-0 cursor-pointer">
                    <div className="px-4 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors flex items-center gap-2">
                      <Upload className="w-5 h-5" />
                      {uploading ? 'Đang tải...' : 'Upload Ảnh'}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'main_image_url')}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    name="main_image_url"
                    value={formData.main_image_url}
                    onChange={handleChange}
                    placeholder="Hoặc dán URL ảnh"
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                  />
                </div>
                {formData.main_image_url && (
                  <div className="mt-4 relative">
                    <img 
                      src={formData.main_image_url} 
                      alt="Preview" 
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, main_image_url: '' }))}
                      className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Gallery */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thư Viện Ảnh
                </label>
                <label className="cursor-pointer inline-block mb-4">
                  <div className="px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors flex items-center gap-2">
                    <Image className="w-5 h-5" />
                    {uploading ? 'Đang tải...' : 'Upload Nhiều Ảnh'}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>

                {formData.gallery_images.length > 0 && (
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    {formData.gallery_images.map((img, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={img}
                          alt={`Gallery ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(index)}
                          className="absolute top-2 right-2 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-wedding-navy mb-4">Thông Tin Bổ Sung</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Câu Chuyện Tình Yêu</label>
                <textarea
                  name="love_story"
                  value={formData.love_story}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Câu chuyện về chúng tôi..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Lời Cảm Ơn</label>
                <textarea
                  name="thank_you_message"
                  value={formData.thank_you_message}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Cảm ơn quý khách đã tham dự..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nhạc Nền</label>
                <div className="flex gap-4 items-start">
                  <label className="flex-shrink-0 cursor-pointer">
                    <div className="px-4 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors flex items-center gap-2">
                      <Music className="w-5 h-5" />
                      {uploading ? 'Đang tải...' : 'Upload Nhạc'}
                    </div>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleMusicUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    name="music_url"
                    value={formData.music_url}
                    onChange={handleChange}
                    placeholder="Hoặc dán URL nhạc"
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                  />
                </div>
                {formData.music_url && (
                  <div className="mt-2 flex items-center gap-2">
                    <audio controls src={formData.music_url} className="flex-1" />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, music_url: '' }))}
                      className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bank Info */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-wedding-navy mb-4">Thông Tin Ngân Hàng</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tên Ngân Hàng</label>
                <input
                  type="text"
                  name="bank_name"
                  value={formData.bank_info.bank_name}
                  onChange={handleBankInfoChange}
                  placeholder="Vietcombank"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Số Tài Khoản</label>
                <input
                  type="text"
                  name="account_number"
                  value={formData.bank_info.account_number}
                  onChange={handleBankInfoChange}
                  placeholder="1234567890"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Chủ Tài Khoản</label>
                <input
                  type="text"
                  name="account_name"
                  value={formData.bank_info.account_name}
                  onChange={handleBankInfoChange}
                  placeholder="NGUYEN VAN A"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-wedding-navy mb-4">Cài Đặt</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slug (URL) *
                  <span className="text-gray-500 text-xs ml-2">
                    (Ví dụ: tung-anh → /thiep/tung-anh)
                  </span>
                </label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
                  required
                  pattern="[a-z0-9-]+"
                  placeholder="tung-anh"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Chỉ sử dụng chữ thường, số và dấu gạch ngang
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="is_published"
                  id="is_published"
                  checked={formData.is_published}
                  onChange={handleChange}
                  className="w-5 h-5 text-wedding-rose focus:ring-wedding-rose border-gray-300 rounded"
                />
                <label htmlFor="is_published" className="text-sm font-medium text-gray-700">
                  Xuất bản thiệp (Công khai cho mọi người xem)
                </label>
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="flex-1 px-6 py-4 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-wedding-rose to-pink-400 hover:from-pink-400 hover:to-wedding-rose text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Đang lưu...' : (isEditMode ? 'Cập Nhật' : 'Tạo Thiệp')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TemplateEditor;