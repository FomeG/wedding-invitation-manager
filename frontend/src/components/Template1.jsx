import React from 'react';
import { Heart, MapPin, Calendar, Clock, Instagram } from 'lucide-react';

function Template1({ data }) {
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const formatTime = (timeStr) => {
    return timeStr?.substring(0, 5) || '';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url(${data.main_image_url || 'https://images.unsplash.com/photo-1519741497674-611481863552'})`,
            filter: 'brightness(0.7)'
          }}
        />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />
        
        {/* Content */}
        <div className="relative z-10 text-center text-white px-4 animate-fade-in">
          <div className="mb-8">
            <Heart className="w-16 h-16 mx-auto mb-4 animate-float text-wedding-rose" />
          </div>
          
          <h1 className="text-6xl md:text-8xl font-serif mb-6 animate-slide-up">
            {data.bride_name}
            <span className="block text-4xl md:text-5xl my-4">&</span>
            {data.groom_name}
          </h1>
          
          <p className="text-xl md:text-2xl font-light tracking-wider animate-slide-up" style={{ animationDelay: '0.2s' }}>
            {formatDate(data.wedding_date)}
          </p>
          
          <div className="mt-12 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <p className="text-lg italic">
              "Tình yêu là khởi đầu của mọi điều tuyệt vời"
            </p>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center pt-2">
            <div className="w-1 h-3 bg-white rounded-full animate-pulse" />
          </div>
        </div>
      </div>

      {/* Bride & Groom Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-serif text-wedding-navy mb-4">Cô Dâu & Chú Rể</h2>
            <div className="w-24 h-1 bg-wedding-gold mx-auto" />
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Bride */}
            <div className="text-center bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow">
              <div className="w-48 h-48 mx-auto mb-6 rounded-full overflow-hidden border-4 border-wedding-rose shadow-lg">
                <img
                  src={data.main_image_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'}
                  alt={data.bride_name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-3xl font-serif text-wedding-navy mb-2">{data.bride_name}</h3>
              {data.bride_parent && (
                <p className="text-gray-600 mb-4 italic">{data.bride_parent}</p>
              )}
              {data.bride_instagram && (
                <a
                  href={`https://instagram.com/${data.bride_instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-wedding-rose hover:text-pink-600 transition-colors"
                >
                  <Instagram className="w-5 h-5" />
                  {data.bride_instagram}
                </a>
              )}
            </div>

            {/* Groom */}
            <div className="text-center bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow">
              <div className="w-48 h-48 mx-auto mb-6 rounded-full overflow-hidden border-4 border-blue-500 shadow-lg">
                <img
                  src={data.main_image_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d'}
                  alt={data.groom_name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-3xl font-serif text-wedding-navy mb-2">{data.groom_name}</h3>
              {data.groom_parent && (
                <p className="text-gray-600 mb-4 italic">{data.groom_parent}</p>
              )}
              {data.groom_instagram && (
                <a
                  href={`https://instagram.com/${data.groom_instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-600 transition-colors"
                >
                  <Instagram className="w-5 h-5" />
                  {data.groom_instagram}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Love Story */}
      {data.love_story && (
        <div className="bg-gradient-to-r from-wedding-rose/10 to-purple-100/10 py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-5xl font-serif text-wedding-navy mb-8">Câu Chuyện Tình Yêu</h2>
              <div className="w-24 h-1 bg-wedding-gold mx-auto mb-8" />
              <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line bg-white p-8 rounded-2xl shadow-lg">
                {data.love_story}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Wedding Event */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-serif text-wedding-navy mb-4">Lễ Cưới</h2>
            <div className="w-24 h-1 bg-wedding-gold mx-auto" />
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <Calendar className="w-8 h-8 text-wedding-rose flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-xl font-semibold text-wedding-navy mb-1">Ngày</h3>
                  <p className="text-gray-700 text-lg">{formatDate(data.wedding_date)}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-8 h-8 text-wedding-rose flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-xl font-semibold text-wedding-navy mb-1">Giờ</h3>
                  <p className="text-gray-700 text-lg">{formatTime(data.wedding_time)}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin className="w-8 h-8 text-wedding-rose flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-xl font-semibold text-wedding-navy mb-1">Địa điểm</h3>
                  <p className="text-gray-900 text-lg font-medium">{data.venue_name}</p>
                  <p className="text-gray-600 mt-1">{data.venue_address}</p>
                  {data.venue_map_url && (
                    <a
                      href={data.venue_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-4 px-6 py-3 bg-wedding-rose hover:bg-pink-400 text-white rounded-lg transition-colors shadow-md"
                    >
                      Xem Bản Đồ
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery */}
      {data.gallery_images && data.gallery_images.length > 0 && (
        <div className="bg-gray-50 py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-serif text-wedding-navy mb-4">Khoảnh Khắc Hạnh Phúc</h2>
              <div className="w-24 h-1 bg-wedding-gold mx-auto" />
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-6xl mx-auto">
              {data.gallery_images.map((img, index) => (
                <div key={index} className="aspect-square overflow-hidden rounded-lg shadow-lg hover:shadow-2xl transition-shadow">
                  <img
                    src={img}
                    alt={`Gallery ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Thank You */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          {data.thank_you_message && (
            <div className="bg-white p-12 rounded-2xl shadow-xl mb-12">
              <Heart className="w-12 h-12 text-wedding-rose mx-auto mb-6" />
              <p className="text-xl text-gray-700 leading-relaxed whitespace-pre-line">
                {data.thank_you_message}
              </p>
            </div>
          )}

          {/* Bank Info */}
          {data.bank_info && data.bank_info.account_number && (
            <div className="bg-gradient-to-r from-wedding-gold/10 to-yellow-100/20 p-8 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-serif text-wedding-navy mb-6">Thông Tin Chuyển Khoản</h3>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <p className="text-gray-700 mb-2">
                  <span className="font-semibold">Ngân hàng:</span> {data.bank_info.bank_name}
                </p>
                <p className="text-gray-700 mb-2">
                  <span className="font-semibold">Số tài khoản:</span> {data.bank_info.account_number}
                </p>
                <p className="text-gray-700">
                  <span className="font-semibold">Chủ tài khoản:</span> {data.bank_info.account_name}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-wedding-navy text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <Heart className="w-8 h-8 mx-auto mb-4 text-wedding-rose" />
          <p className="text-lg font-serif">
            {data.bride_name} & {data.groom_name}
          </p>
          <p className="text-sm mt-2 opacity-75">
            {new Date(data.wedding_date).getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Template1;