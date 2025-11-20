import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save, Eye } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function TemplateEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    template_id: '',
    slug: '',
    bride_name: '',
    bride_parent: '',
    bride_instagram: '',
    groom_name: '',
    groom_parent: '',
    groom_instagram: '',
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Thông Tin Cha Mẹ Cô Dâu</label>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Thông Tin Cha Mẹ Chú Rể</label>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Instagram Cô Dâu</label>
                <input
                  type="text"
                  name="bride_instagram"
                  value={formData.bride_instagram}
                  onChange={handleChange}
                  placeholder="@instagram"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Instagram Chú Rể</label>
                <input
                  type="text"
                  name="groom_instagram"
                  value={formData.groom_instagram}
                  onChange={handleChange}
                  placeholder="@instagram"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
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
                  type="url"
                  name="venue_map_url"
                  value={formData.venue_map_url}
                  onChange={handleChange}
                  placeholder="https://maps.google.com/..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-wedding-navy mb-4">Hình Ảnh</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ảnh Chính (URL)</label>
                <input
                  type="url"
                  name="main_image_url"
                  value={formData.main_image_url}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
                {formData.main_image_url && (
                  <img 
                    src={formData.main_image_url} 
                    alt="Preview" 
                    className="mt-2 w-full h-48 object-cover rounded-lg"
                  />
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thư Viện Ảnh (Mỗi URL một dòng)
                </label>
                <textarea
                  value={formData.gallery_images.join('\n')}
                  onChange={handleGalleryChange}
                  rows="4"
                  placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Link Nhạc Nền (URL)</label>
                <input
                  type="url"
                  name="music_url"
                  value={formData.music_url}
                  onChange={handleChange}
                  placeholder="https://example.com/music.mp3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none"
                />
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