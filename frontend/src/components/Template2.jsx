import React, { useState, useEffect, useRef } from 'react';
import { Heart, MapPin, Calendar, Clock, Instagram, Sparkles, Volume2, VolumeX } from 'lucide-react';

function Template2({ data }) {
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
    return date.toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const formatTime = (timeStr) => {
    return timeStr?.substring(0, 5) || '';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-700 to-rose-600">
      {/* Music Control Button */}
      {data.music_url && (
        <>
          <audio ref={audioRef} loop>
            <source src={data.music_url} type="audio/mpeg" />
          </audio>
          <button
            onClick={toggleMusic}
            className="fixed top-6 right-6 z-50 w-16 h-16 bg-gradient-to-r from-yellow-400 to-pink-400 hover:from-yellow-300 hover:to-pink-300 text-gray-900 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110"
            style={{ animation: isPlaying ? 'spin 3s linear infinite' : 'none' }}
          >
            {isPlaying ? (
              <Volume2 className="w-7 h-7" />
            ) : (
              <VolumeX className="w-7 h-7" />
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

      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 bg-pink-500/20 rounded-full blur-3xl -top-48 -left-48 animate-pulse" />
        <div className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center justify-center px-4">
        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left: Image */}
            <div className="order-2 md:order-1">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500 rounded-3xl blur-2xl opacity-50 animate-pulse" />
                <img
                  src={data.main_image_url || 'https://images.unsplash.com/photo-1606800052052-a08af7148866'}
                  alt="Wedding"
                  className="relative w-full h-[600px] object-cover rounded-3xl shadow-2xl border-4 border-white/20"
                />
              </div>
            </div>

            {/* Right: Content */}
            <div className="order-1 md:order-2 text-white text-center md:text-left">
              <div className="mb-8">
                <Sparkles className="w-12 h-12 mb-4 mx-auto md:mx-0 text-yellow-300 animate-pulse" />
              </div>
              
              <h1 className="text-6xl md:text-7xl font-bold mb-6 animate-slide-up">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-200 to-yellow-200">
                  {data.bride_name}
                </span>
                <span className="block text-3xl my-4 text-white/80">&</span>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 to-pink-200">
                  {data.groom_name}
                </span>
              </h1>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 justify-center md:justify-start">
                  <Calendar className="w-6 h-6 text-yellow-300" />
                  <p className="text-xl">{formatDate(data.wedding_date)}</p>
                </div>
                <div className="flex items-center gap-3 justify-center md:justify-start">
                  <Clock className="w-6 h-6 text-yellow-300" />
                  <p className="text-xl">{formatTime(data.wedding_time)}</p>
                </div>
                <div className="flex items-center gap-3 justify-center md:justify-start">
                  <MapPin className="w-6 h-6 text-yellow-300" />
                  <p className="text-xl">{data.venue_name}</p>
                </div>
              </div>

              <p className="text-2xl font-light italic text-white/90 mb-8">
                "Tình yêu là hành trình đẹp nhất"
              </p>

              {data.venue_map_url && (
                <>
                  <button
                    onClick={() => setShowMap(!showMap)}
                    className="inline-block px-8 py-4 bg-gradient-to-r from-yellow-400 to-pink-400 hover:from-yellow-300 hover:to-pink-300 text-gray-900 font-semibold rounded-full shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all"
                  >
                    {showMap ? 'Ẩn Bản Đồ' : 'Xem Vị Trí Tổ Chức'}
                  </button>
                  {showMap && (
                    <div className="mt-6 rounded-3xl overflow-hidden shadow-2xl">
                      <iframe
                        src={data.venue_map_url}
                        width="100%"
                        height="450"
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

      {/* About Section */}
      <div className="relative bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-purple-600 mb-4">
                Cô Dâu & Chú Rể
              </h2>
              <div className="w-32 h-2 bg-gradient-to-r from-pink-500 to-purple-500 mx-auto rounded-full" />
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              {/* Bride */}
              <div className="group">
                <div className="relative overflow-hidden rounded-3xl shadow-2xl mb-6">
                  <div className="absolute inset-0 bg-gradient-to-t from-pink-600/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <img
                    src={data.main_image_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'}
                    alt={data.bride_name}
                    className="w-full h-96 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute bottom-6 left-6 right-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <h3 className="text-3xl font-bold">{data.bride_name}</h3>
                    {data.bride_parent && <p className="mt-2 text-sm">{data.bride_parent}</p>}
                  </div>
                </div>
                
                <div className="text-center">
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">{data.bride_name}</h3>
                  {data.bride_parent && (
                    <p className="text-gray-600 mb-4 italic">{data.bride_parent}</p>
                  )}
                  {data.bride_instagram && (
                    <a
                      href={`https://instagram.com/${data.bride_instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 transition-colors"
                    >
                      <Instagram className="w-5 h-5" />
                      {data.bride_instagram}
                    </a>
                  )}
                </div>
              </div>

              {/* Groom */}
              <div className="group">
                <div className="relative overflow-hidden rounded-3xl shadow-2xl mb-6">
                  <div className="absolute inset-0 bg-gradient-to-t from-purple-600/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <img
                    src={data.main_image_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d'}
                    alt={data.groom_name}
                    className="w-full h-96 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute bottom-6 left-6 right-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <h3 className="text-3xl font-bold">{data.groom_name}</h3>
                    {data.groom_parent && <p className="mt-2 text-sm">{data.groom_parent}</p>}
                  </div>
                </div>
                
                <div className="text-center">
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">{data.groom_name}</h3>
                  {data.groom_parent && (
                    <p className="text-gray-600 mb-4 italic">{data.groom_parent}</p>
                  )}
                  {data.groom_instagram && (
                    <a
                      href={`https://instagram.com/${data.groom_instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors"
                    >
                      <Instagram className="w-5 h-5" />
                      {data.groom_instagram}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Love Story */}
      {data.love_story && (
        <div className="relative bg-gradient-to-br from-pink-100 to-purple-100 py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <Heart className="w-16 h-16 mx-auto mb-4 text-pink-600" />
                <h2 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-purple-600">
                  Câu Chuyện Tình Yêu
                </h2>
              </div>
              
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-12">
                <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">
                  {data.love_story}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gallery */}
      {data.gallery_images && data.gallery_images.length > 0 && (
        <div className="relative bg-gray-900 py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold text-white mb-4">
                Khoảnh Khắc Hạnh Phúc
              </h2>
              <div className="w-32 h-2 bg-gradient-to-r from-pink-500 to-purple-500 mx-auto rounded-full" />
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-7xl mx-auto">
              {data.gallery_images.map((img, index) => (
                <div key={index} className="group relative aspect-square overflow-hidden rounded-2xl">
                  <img
                    src={img}
                    alt={`Gallery ${index + 1}`}
                    className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pink-600/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Thank You & Bank Info */}
      <div className="relative bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            {data.thank_you_message && (
              <div className="mb-12">
                <Sparkles className="w-12 h-12 mx-auto mb-6 text-pink-600" />
                <p className="text-2xl text-gray-700 leading-relaxed whitespace-pre-line">
                  {data.thank_you_message}
                </p>
              </div>
            )}

            {data.bank_info && data.bank_info.account_number && (
              <div className="bg-gradient-to-r from-pink-500 to-purple-500 p-1 rounded-3xl shadow-2xl">
                <div className="bg-white p-8 rounded-3xl">
                  <h3 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-purple-600 mb-6">
                    Thông Tin Chuyển Khoản
                  </h3>
                  <div className="space-y-3 text-left max-w-md mx-auto">
                    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                      <span className="font-semibold text-gray-700">Ngân hàng:</span>
                      <span className="text-gray-900">{data.bank_info.bank_name}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                      <span className="font-semibold text-gray-700">Số TK:</span>
                      <span className="text-gray-900 font-mono">{data.bank_info.account_number}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                      <span className="font-semibold text-gray-700">Chủ TK:</span>
                      <span className="text-gray-900">{data.bank_info.account_name}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative bg-gradient-to-r from-purple-900 to-pink-900 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <Heart className="w-10 h-10 mx-auto mb-4 text-pink-400 animate-pulse" />
          <p className="text-2xl font-bold mb-2">
            {data.bride_name} & {data.groom_name}
          </p>
          <p className="text-lg opacity-75">
            {new Date(data.wedding_date).getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Template2;