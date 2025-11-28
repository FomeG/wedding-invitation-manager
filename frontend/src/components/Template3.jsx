import React, { useState, useEffect, useRef } from 'react';
import { Heart, MapPin, Calendar, Clock, Instagram, Volume2, VolumeX } from 'lucide-react';

function Template3({ data }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    if (data.music_url && audioRef.current) {
      audioRef.current.volume = 0.5;
    }
  }, [data.music_url]);

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = date.getDate();
    const month = date.toLocaleDateString('vi-VN', { month: 'short' });
    const year = date.getFullYear();
    const weekday = date.toLocaleDateString('vi-VN', { weekday: 'short' });
    return { day, month, year, weekday };
  };

  const formatTime = (timeStr) => {
    return timeStr?.substring(0, 5) || '';
  };

  const dateInfo = formatDate(data.wedding_date);

  return (
    <div className="min-h-screen bg-white">
      {/* Music Control Button */}
      {data.music_url && (
        <>
          <audio ref={audioRef} loop>
            <source src={data.music_url} type="audio/mpeg" />
          </audio>
          <button
            onClick={toggleMusic}
            className="fixed top-6 right-6 z-50 w-14 h-14 bg-gray-800 hover:bg-gray-900 text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110"
            style={{ animation: isPlaying ? 'spin 3s linear infinite' : 'none' }}
          >
            {isPlaying ? (
              <Volume2 className="w-6 h-6" />
            ) : (
              <VolumeX className="w-6 h-6" />
            )}
            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </button>
        </>
      )}

      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={data.main_image_url || 'https://images.unsplash.com/photo-1519741497674-611481863552'}
            alt="Wedding"
            className="w-full h-full object-cover"
            style={{ filter: 'grayscale(20%) brightness(0.9)' }}
          />
          <div className="absolute inset-0 bg-black/20" />
        </div>

        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="inline-block border-2 border-white/50 rounded-full p-4 mb-8">
              <Heart className="w-8 h-8" />
            </div>
            
            <h1 className="text-7xl md:text-8xl font-light tracking-widest mb-8 animate-fade-in">
              {data.bride_name.split(' ').pop().toUpperCase()}
              <span className="block text-4xl my-6 font-thin">&</span>
              {data.groom_name.split(' ').pop().toUpperCase()}
            </h1>

            <div className="w-24 h-px bg-white/50 mx-auto mb-8" />

            <p className="text-xl tracking-wider font-light">
              {dateInfo.day} {dateInfo.month.toUpperCase()} {dateInfo.year}
            </p>
          </div>
        </div>
      </div>

      {/* Date Counter */}
      <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-3 gap-8 text-center">
              <div className="border-r border-gray-300">
                <p className="text-5xl font-light text-gray-800 mb-2">{dateInfo.day}</p>
                <p className="text-sm tracking-widest text-gray-600 uppercase">Ngày</p>
              </div>
              <div className="border-r border-gray-300">
                <p className="text-5xl font-light text-gray-800 mb-2">{dateInfo.month}</p>
                <p className="text-sm tracking-widest text-gray-600 uppercase">Tháng</p>
              </div>
              <div>
                <p className="text-5xl font-light text-gray-800 mb-2">{dateInfo.year}</p>
                <p className="text-sm tracking-widest text-gray-600 uppercase">Năm</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bride & Groom */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16">
            {/* Bride */}
            <div className="text-center">
              <div className="mb-8">
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden border border-gray-300">
                  <img
                    src={data.main_image_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'}
                    alt={data.bride_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <h3 className="text-3xl font-light tracking-wider text-gray-800 mb-4">
                {data.bride_name}
              </h3>
              {data.bride_parent && (
                <p className="text-gray-600 text-sm mb-4 max-w-xs mx-auto leading-relaxed">
                  {data.bride_parent}
                </p>
              )}
              {data.bride_instagram && (
                <a
                  href={`https://instagram.com/${data.bride_instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  {data.bride_instagram}
                </a>
              )}
            </div>

            {/* Groom */}
            <div className="text-center">
              <div className="mb-8">
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden border border-gray-300">
                  <img
                    src={data.main_image_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d'}
                    alt={data.groom_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <h3 className="text-3xl font-light tracking-wider text-gray-800 mb-4">
                {data.groom_name}
              </h3>
              {data.groom_parent && (
                <p className="text-gray-600 text-sm mb-4 max-w-xs mx-auto leading-relaxed">
                  {data.groom_parent}
                </p>
              )}
              {data.groom_instagram && (
                <a
                  href={`https://instagram.com/${data.groom_instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  {data.groom_instagram}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-4 py-12">
            <div className="w-24 h-px bg-gray-300" />
            <Heart className="w-5 h-5 text-gray-400" />
            <div className="w-24 h-px bg-gray-300" />
          </div>
        </div>
      </div>

      {/* Love Story */}
      {data.love_story && (
        <div className="bg-gray-50 py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-4xl font-light tracking-wider text-gray-800 mb-12">
                Câu Chuyện Của Chúng Tôi
              </h2>
              <p className="text-gray-700 leading-loose whitespace-pre-line text-lg">
                {data.love_story}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Wedding Event */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-light tracking-wider text-gray-800 text-center mb-16">
            Chi Tiết Sự Kiện
          </h2>

          <div className="space-y-12">
            <div className="flex items-start gap-6">
              <div className="w-12 h-12 border border-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-sm tracking-widest text-gray-500 uppercase mb-2">Ngày</h3>
                <p className="text-xl text-gray-800">
                  {dateInfo.weekday}, {dateInfo.day} {dateInfo.month} {dateInfo.year}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-6">
              <div className="w-12 h-12 border border-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-sm tracking-widest text-gray-500 uppercase mb-2">Giờ</h3>
                <p className="text-xl text-gray-800">{formatTime(data.wedding_time)}</p>
              </div>
            </div>

            <div className="flex items-start gap-6">
              <div className="w-12 h-12 border border-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm tracking-widest text-gray-500 uppercase mb-2">Địa điểm</h3>
                <p className="text-xl text-gray-800 mb-2">{data.venue_name}</p>
                <p className="text-gray-600">{data.venue_address}</p>
                {data.venue_map_url && (
                  <>
                    <button
                      onClick={() => setShowMap(!showMap)}
                      className="inline-block mt-4 px-6 py-2 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-colors text-sm tracking-wider"
                    >
                      {showMap ? 'ẨN BẢN ĐỒ' : 'XEM BẢN ĐỒ'}
                    </button>
                    {showMap && (
                      <div className="mt-6 border border-gray-300">
                        <iframe
                          src={data.venue_map_url}
                          width="100%"
                          height="400"
                          style={{ border: 0 }}
                          allowFullScreen=""
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery */}
      {data.gallery_images && data.gallery_images.length > 0 && (
        <div className="bg-gray-50 py-20">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-light tracking-wider text-gray-800 text-center mb-16">
              Hình Ảnh
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {data.gallery_images.slice(0, 6).map((img, index) => (
                <div key={index} className="aspect-square overflow-hidden">
                  <img
                    src={img}
                    alt={`Gallery ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Thank You & Bank */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto text-center">
          {data.thank_you_message && (
            <div className="mb-16">
              <div className="flex items-center justify-center gap-4 mb-8">
                <div className="w-16 h-px bg-gray-300" />
                <Heart className="w-5 h-5 text-gray-400" />
                <div className="w-16 h-px bg-gray-300" />
              </div>
              <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">
                {data.thank_you_message}
              </p>
            </div>
          )}

          {data.bank_info && data.bank_info.account_number && (
            <div className="border border-gray-300 p-8">
              <h3 className="text-2xl font-light tracking-wider text-gray-800 mb-8">
                Thông Tin Tài Khoản
              </h3>
              <div className="space-y-4 text-left max-w-md mx-auto">
                <div className="flex justify-between border-b border-gray-200 pb-3">
                  <span className="text-gray-600 text-sm tracking-wider">NGÂN HÀNG</span>
                  <span className="text-gray-800">{data.bank_info.bank_name}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-3">
                  <span className="text-gray-600 text-sm tracking-wider">SỐ TÀI KHOẢN</span>
                  <span className="text-gray-800 font-mono">{data.bank_info.account_number}</span>
                </div>
                <div className="flex justify-between pb-3">
                  <span className="text-gray-600 text-sm tracking-wider">CHỦ TÀI KHOẢN</span>
                  <span className="text-gray-800">{data.bank_info.account_name}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-8 h-px bg-gray-300" />
            <Heart className="w-4 h-4 text-gray-400" />
            <div className="w-8 h-px bg-gray-300" />
          </div>
          <p className="text-gray-600 tracking-wider text-sm">
            {data.bride_name} & {data.groom_name}
          </p>
          <p className="text-gray-400 text-xs mt-2">
            {dateInfo.year}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Template3;