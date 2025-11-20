import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Template1 from './Template1';
import Template2 from './Template2';
import Template3 from './Template3';

const API_URL = 'http://localhost:5000/api';

function InvitationView() {
  const { slug } = useParams();
  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInvitation();
  }, [slug]);

  const fetchInvitation = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/invitations/slug/${slug}`);
      const data = res.data.data;
      
      // Parse JSON fields
      setInvitation({
        ...data,
        gallery_images: typeof data.gallery_images === 'string' 
          ? JSON.parse(data.gallery_images) 
          : data.gallery_images || [],
        bank_info: typeof data.bank_info === 'string'
          ? JSON.parse(data.bank_info)
          : data.bank_info || {}
      });
    } catch (error) {
      console.error('Lỗi khi tải thiệp cưới:', error);
      setError('Không tìm thấy thiệp cưới này hoặc thiệp chưa được công khai.');
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-wedding-rose mx-auto mb-6"></div>
          <p className="text-xl text-gray-700 font-light">Đang tải thiệp cưới...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">💔</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Oops!</h1>
          <p className="text-gray-600 mb-8">
            {error || 'Không tìm thấy thiệp cưới này.'}
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-wedding-rose hover:bg-pink-400 text-white rounded-lg transition-colors shadow-md"
          >
            Quay về trang chủ
          </a>
        </div>
      </div>
    );
  }

  // Render appropriate template
  const renderTemplate = () => {
    switch (invitation.template_code) {
      case 'template1':
        return <Template1 data={invitation} />;
      case 'template2':
        return <Template2 data={invitation} />;
      case 'template3':
        return <Template3 data={invitation} />;
      default:
        return <Template1 data={invitation} />;
    }
  };

  return (
    <>
      {/* Background Music */}
      {invitation.music_url && (
        <audio autoPlay loop>
          <source src={invitation.music_url} type="audio/mpeg" />
        </audio>
      )}
      
      {renderTemplate()}
    </>
  );
}

export default InvitationView;