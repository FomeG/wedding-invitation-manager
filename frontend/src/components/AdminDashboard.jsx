import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Edit, Eye, Trash2, Heart, Search } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function AdminDashboard() {
  const [invitations, setInvitations] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invitationsRes, templatesRes] = await Promise.all([
        axios.get(`${API_URL}/invitations`),
        axios.get(`${API_URL}/templates`)
      ]);
      
      setInvitations(invitationsRes.data.data || []);
      setTemplates(templatesRes.data.data || []);
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu:', error);
      alert('Không thể tải dữ liệu. Vui lòng kiểm tra kết nối API.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa thiệp cưới này?')) return;
    
    try {
      await axios.delete(`${API_URL}/invitations/${id}`);
      alert('Xóa thiệp cưới thành công!');
      fetchData();
    } catch (error) {
      console.error('Lỗi khi xóa:', error);
      alert('Không thể xóa thiệp cưới!');
    }
  };

  const filteredInvitations = invitations.filter(inv => 
    inv.bride_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.groom_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Heart className="w-8 h-8 text-wedding-rose" />
              <h1 className="text-3xl font-bold text-wedding-navy">
                Quản Lý Thiệp Cưới
              </h1>
            </div>
            <button
              onClick={() => navigate('/admin/create')}
              className="flex items-center gap-2 bg-wedding-rose hover:bg-pink-400 text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              Tạo Thiệp Mới
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-wedding-rose">
            <h3 className="text-gray-600 text-sm font-medium">Tổng Thiệp</h3>
            <p className="text-3xl font-bold text-wedding-navy mt-2">{invitations.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
            <h3 className="text-gray-600 text-sm font-medium">Đã Xuất Bản</h3>
            <p className="text-3xl font-bold text-wedding-navy mt-2">
              {invitations.filter(i => i.is_published).length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
            <h3 className="text-gray-600 text-sm font-medium">Mẫu Thiệp</h3>
            <p className="text-3xl font-bold text-wedding-navy mt-2">{templates.length}</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên cô dâu, chú rể hoặc slug..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-rose focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        {/* Invitations List */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-wedding-rose to-pink-400 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Ảnh</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Cô Dâu & Chú Rể</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Slug</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Mẫu</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Ngày Cưới</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Trạng Thái</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Lượt Xem</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredInvitations.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                      <Heart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p className="text-lg">Chưa có thiệp cưới nào</p>
                      <p className="text-sm mt-2">Nhấn "Tạo Thiệp Mới" để bắt đầu</p>
                    </td>
                  </tr>
                ) : (
                  filteredInvitations.map((invitation) => (
                    <tr key={invitation.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <img
                          src={invitation.main_image_url || 'https://via.placeholder.com/100'}
                          alt={`${invitation.bride_name} & ${invitation.groom_name}`}
                          className="w-16 h-16 object-cover rounded-lg shadow-md"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-wedding-navy">
                          {invitation.bride_name} & {invitation.groom_name}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <code className="bg-gray-100 px-2 py-1 rounded text-sm text-gray-700">
                          {invitation.slug}
                        </code>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-medium">
                          {invitation.template_name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {new Date(invitation.wedding_date).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          invitation.is_published 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {invitation.is_published ? 'Đã xuất bản' : 'Nháp'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center gap-1 text-gray-600">
                          <Eye className="w-4 h-4" />
                          {invitation.views}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => navigate(`/admin/edit/${invitation.id}`)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Chỉnh sửa"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => window.open(`/thiep/${invitation.slug}`, '_blank')}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Xem thiệp"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(invitation.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Xóa"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;