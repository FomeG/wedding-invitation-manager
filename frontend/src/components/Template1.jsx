import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Calendar, MapPin, Clock, Heart, Gift, Music, Instagram, ChevronDown, X, Send, ChevronUp } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function Template1() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [liked, setLiked] = useState(false);
  const [totalLikes, setTotalLikes] = useState(0);
  const [wishes, setWishes] = useState([]);
  const [showWishes, setShowWishes] = useState(false);
  const [wishForm, setWishForm] = useState({ guest_name: '', message: '' });
  const [sending, setSending] = useState(false);

  const [gateOpened, setGateOpened] = useState(false);
const [showGate, setShowGate] = useState(true);

useEffect(() => {
  // Tự động mở cổng sau 500ms khi vào link
  const timer = setTimeout(() => {
    setGateOpened(true);
  }, 100);

  // Ẩn cổng sau khi animation xong
  const hideTimer = setTimeout(() => {
    setShowGate(false);
  }, 5000);

  return () => {
    clearTimeout(timer);
    clearTimeout(hideTimer);
  };
}, []);

  useEffect(() => {
    fetchInvitation();
  }, [slug]);

  const fetchInvitation = async () => {
    try {
      const res = await axios.get(`${API_URL}/invitations/slug/${slug}`);
      const invitation = res.data.data;
      
      setData({
        ...invitation,
        gallery_images: typeof invitation.gallery_images === 'string' 
          ? JSON.parse(invitation.gallery_images) 
          : invitation.gallery_images || [],
        bank_info: typeof invitation.bank_info === 'string'
          ? JSON.parse(invitation.bank_info)
          : invitation.bank_info || {}
      });
    } catch (error) {
      console.error('Lỗi khi tải thiệp:', error);
      alert('Không tìm thấy thiệp cưới!');
    } finally {
      setLoading(false);
    }
  };

  // Auto play background music
  useEffect(() => {
    if (data?.music_url) {
      const audio = document.getElementById('bg-music');
      if (audio) {
        audio.play().then(() => setMusicPlaying(true)).catch(() => {});
      }
    }
  }, [data]);

  // Load likes and wishes when data is available
  useEffect(() => {
    if (data?.id) {
      checkLikeStatus();
      fetchWishes();
    }
  }, [data?.id]);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    return {
      day: date.getDate(),
      month: date.getMonth() + 1,
      year: date.getFullYear(),
      dayOfWeek: days[date.getDay()]
    };
  };

  // Toggle music
  const toggleMusic = () => {
    const audio = document.getElementById('bg-music');
    if (audio) {
      if (musicPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
      setMusicPlaying(!musicPlaying);
    }
  };

  // Like functions
  const checkLikeStatus = async () => {
    try {
      const res = await axios.get(`${API_URL}/wishes/check-like/${data.id}`);
      setLiked(res.data.liked);
      setTotalLikes(res.data.total_likes);
    } catch (error) {
      console.error('Lỗi check like:', error);
    }
  };

  const handleLike = async () => {
    try {
      const res = await axios.post(`${API_URL}/wishes/like`, { invitation_id: data.id });
      setLiked(res.data.liked);
      setTotalLikes(res.data.total_likes);
    } catch (error) {
      console.error('Lỗi like:', error);
    }
  };

  // Wishes functions
  const fetchWishes = async () => {
    try {
      const res = await axios.get(`${API_URL}/wishes/${data.id}`);
      setWishes(res.data.data || []);
    } catch (error) {
      console.error('Lỗi fetch wishes:', error);
    }
  };

  const handleSendWish = async (e) => {
    e.preventDefault();
    if (!wishForm.guest_name || !wishForm.message) {
      alert('Vui lòng nhập đầy đủ tên và lời chúc!');
      return;
    }

    setSending(true);
    try {
      await axios.post(`${API_URL}/wishes`, {
        invitation_id: data.id,
        guest_name: wishForm.guest_name,
        message: wishForm.message
      });
     
      setWishForm({ guest_name: '', message: '' });
      fetchWishes();
      alert('Gửi lời chúc thành công!');
    } catch (error) {
      console.error('Lỗi gửi wish:', error);
      alert('Lỗi khi gửi lời chúc!');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Đang tải thiệp cưới...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Không tìm thấy thiệp cưới</h2>
          <p className="text-gray-600">Vui lòng kiểm tra lại đường dẫn</p>
        </div>
      </div>
    );
  }

  const weddingDate = formatDate(data.wedding_date);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="relative z-10 bg-gradient-to-br from-pink-50 via-white to-purple-50">
        {/* Background Music */}
        {data.music_url && (
          <>
            <audio id="bg-music" src={data.music_url} loop />
            <button
              onClick={toggleMusic}
              className="fixed top-5 right-5 z-50 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl transition-all"
            >
              <Music className={`w-6 h-6 ${musicPlaying ? 'text-pink-500 animate-pulse' : 'text-gray-400'}`} />
            </button>
          </>
        )}

        {/* Hero Section - Wedding Cover */}
<section className="relative h-screen flex items-center justify-center overflow-hidden">

  {/* Background Image */}
  {data.main_image_url && (
    <div
      className="absolute inset-0 bg-cover bg-center scale-105"
      style={{ backgroundImage: `url(${data.main_image_url})` }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-white/90"></div>
    </div>
  )}

  {/* Content */}
  <div className="relative z-1 text-center px-1 max-w-1xl">

    {/* Decorative image */}
    {/* image1: hoa cưới / vòng hoa / floral frame */}
    {/* <img
      src="/icon/h4py3okq2aoga2u5n94fcq.png"
      alt=""
      className="mx-auto mb-6 w-32 opacity-90"
    /> */}

    {/* Names */}
    <h1 className="font-script text-5xl md:text-7xl text-white drop-shadow-2xl tracking-wide">
      <span className="block">{data.bride_name}</span>

      {/* icon-heart: icon trái tim hoặc nhẫn cưới */}
      <span className="block -my-5 text-3xl md:text-4xl text-white/90">
        &nbsp;<img
        src="/icon/lirieucuoiteamplate1.png"
        alt=""
        className="mx-auto mb-1 w-12 opacity-9"/>&nbsp;
      </span>

      <span className="block">{data.groom_name}</span>
    </h1>

    {/* Divider */}
    <div className="w-24 h-px bg-white/60 mx-auto my-8"></div>

    {/* Date Card */}
    <div className="inline-block backdrop-blur-md bg-white/20 rounded-3xl px-10 py-6 shadow-xl mb-8">
      <p className="uppercase tracking-widest text-white/80 text-sm mb-2">
        Save The Date
      </p>

      <p className="text-2xl md:text-3xl text-white font-semibold">
        {weddingDate.dayOfWeek},
        <span className="mx-2">
          {weddingDate.day}/{weddingDate.month}/{weddingDate.year}
        </span>
      </p>
    </div>

    {/* Love Quote */}
    <p className="text-white/90 italic text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
      “Tình yêu không phải là nhìn vào nhau,  
      mà là cùng nhìn về một hướng.”
    </p>

    {/* Scroll Indicator */}
    <div className="mt-12 animate-bounce">
      <ChevronDown className="w-10 h-10 text-white mx-auto opacity-80" />
    </div>
  </div>
</section>


        {/* Couple Info Section */}
        <section className="py-20 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <Heart className="w-16 h-16 text-pink-500 mx-auto mb-4 animate-pulse" />
              <h2 className="font-serif text-4xl md:text-5xl text-gray-800 mb-4">Đôi Lứa Mới</h2>
              <div className="w-24 h-1 bg-gradient-to-r from-pink-400 to-purple-400 mx-auto"></div>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              {/* Groom */}
              <div className="text-center">
                <div className="mb-6">
                  {data.groom_image_url ? (
                    <img 
                      src={data.groom_image_url} 
                      alt={data.groom_name}
                      className="w-64 h-64 object-cover rounded-full mx-auto shadow-2xl border-8 border-blue-100"
                    />
                  ) : (
                    <div className="w-64 h-64 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full mx-auto shadow-2xl flex items-center justify-center">
                      <span className="text-6xl text-white">🤵</span>
                    </div>
                  )}
                </div>
                <h3 className="font-serif text-3xl text-blue-600 mb-2">{data.groom_name}</h3>
                {data.groom_parent && (
                  <p className="text-gray-600 mb-3">{data.groom_parent}</p>
                )}
                {data.groom_instagram && (
                  <a 
                    href={`https://instagram.com/${data.groom_instagram.replace('@', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-600"
                  >
                    <Instagram className="w-5 h-5" />
                    {data.groom_instagram}
                  </a>
                )}
              </div>

              {/* Bride */}
              <div className="text-center">
                <div className="mb-6">
                  {data.bride_image_url ? (
                    <img 
                      src={data.bride_image_url} 
                      alt={data.bride_name}
                      className="w-64 h-64 object-cover rounded-full mx-auto shadow-2xl border-8 border-pink-100"
                    />
                  ) : (
                    <div className="w-64 h-64 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full mx-auto shadow-2xl flex items-center justify-center">
                      <span className="text-6xl text-white">👰</span>
                    </div>
                  )}
                </div>
                <h3 className="font-serif text-3xl text-pink-600 mb-2">{data.bride_name}</h3>
                {data.bride_parent && (
                  <p className="text-gray-600 mb-3">{data.bride_parent}</p>
                )}
                {data.bride_instagram && (
                  <a 
                    href={`https://instagram.com/${data.bride_instagram.replace('@', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-pink-500 hover:text-pink-600"
                  >
                    <Instagram className="w-5 h-5" />
                    {data.bride_instagram}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Wedding Date Calendar */}
        <section className="py-20 px-4 bg-gradient-to-br from-pink-50 to-purple-50">
          <div className="max-w-4xl mx-auto text-center">
            <Calendar className="w-16 h-16 text-pink-500 mx-auto mb-6" />
            <h2 className="font-serif text-4xl text-gray-800 mb-8">Tham Dự Tiệc Mừng Lễ Thành Hôn</h2>
            <p className="text-2xl text-gray-700 mb-12">Vào Lúc</p>
            
            {/* Date Row */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6">

              {/* Left - Time */}
              <div className="text-right pr-6 border-r border-gray-300">
                <div className="text-gray-700 text-base">
                  {data.wedding_time}
                </div>
              </div>

              {/* Center - Day */}
              <div className="text-center">
                <div className="text-gray-600 text-sm mb-1">
                  Thứ {weddingDate.dayOfWeek === 'Chủ Nhật'
                    ? 'CN'
                    : weddingDate.dayOfWeek.split(' ')[1]}
                </div>

                <div className="text-6xl font-bold text-gray-800 leading-none">
                  {weddingDate.day}
                </div>

                <div className="text-gray-600 text-sm mt-1">
                  Tháng {weddingDate.month}
                </div>
              </div>

              {/* Right - Year */}
              <div className="text-left pl-6 border-l border-gray-300">
                <div className="text-gray-700 text-base">
                  Năm {weddingDate.year}
                </div>
              </div>
            </div>

            {/* Calendar */}
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg mx-auto">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                Tháng {weddingDate.month} - {weddingDate.year}
              </h3>
              <div className="grid grid-cols-7 gap-2">
                {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((day) => (
                  <div key={day} className="text-center font-semibold text-gray-600 text-sm py-2">
                    {day}
                  </div>
                ))}
                {(() => {
                  const firstDay = new Date(weddingDate.year, weddingDate.month - 1, 1);
                  const lastDay = new Date(weddingDate.year, weddingDate.month, 0);
                  const daysInMonth = lastDay.getDate();
                  const startingDayOfWeek = firstDay.getDay();
                  const calendar = [];
                  let day = 1;
                  
                  for (let i = 0; i < 6; i++) {
                    for (let j = 0; j < 7; j++) {
                      if ((i === 0 && j < startingDayOfWeek) || day > daysInMonth) {
                        calendar.push(null);
                      } else {
                        calendar.push(day);
                        day++;
                      }
                    }
                    if (day > daysInMonth) break;
                  }
                  
                  return calendar.map((d, index) => (
                    <div
                      key={index}
                      className={`aspect-square flex items-center justify-center rounded-lg text-sm relative ${
                        d === weddingDate.day
                          ? 'bg-gray-50 text-gray-700 font-bold shadow-lg'
                          : d
                          ? 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                          : ''
                      }`}
                    >
                      {d}
                      {d === weddingDate.day && (
                        <img 
                          src="/icon/traitim.png" 
                          alt="heart" 
                          className="w-8 h-8 absolute top-1 right-0.25 animate-pulse"
                        />
                      )}
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        </section>

        {/* Venue & Map */}
        <section className="py-20 px-4 bg-white">
          <div className="max-w-4xl mx-auto text-center">
            <MapPin className="w-16 h-16 text-pink-500 mx-auto mb-6" />
            <h2 className="font-serif text-4xl text-gray-800 mb-4">Địa Điểm Tổ Chức</h2>
            
            <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl p-8 mb-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-3">{data.venue_name}</h3>
              <p className="text-gray-600 text-lg mb-6">{data.venue_address}</p>
              
              {data.venue_map_url && (
                <button
                  onClick={() => setShowMap(!showMap)}
                  className="px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full hover:shadow-lg transition-all"
                >
                  {showMap ? 'Ẩn Bản Đồ' : 'Xem Bản Đồ'}
                </button>
              )}
            </div>

            {showMap && data.venue_map_url && (
              <div className="relative">
                <iframe
                  src={data.venue_map_url}
                  width="100%"
                  height="450"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  className="rounded-2xl shadow-2xl"
                ></iframe>
                <button
                  onClick={() => setShowMap(false)}
                  className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Love Story */}
        {data.love_story && (
          <section className="py-20 px-4 bg-gradient-to-br from-purple-50 to-pink-50">
            <div className="max-w-3xl mx-auto text-center">
              <Heart className="w-16 h-16 text-pink-500 mx-auto mb-6" />
              <h2 className="font-serif text-4xl text-gray-800 mb-8">Câu Chuyện Tình Yêu</h2>
              <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">
                {data.love_story}
              </p>
            </div>
          </section>
        )}

        {/* Gallery */}
        {data.gallery_images && data.gallery_images.length > 0 && (
          <section className="py-20 px-4 bg-white">
            <div className="max-w-6xl mx-auto">
              <h2 className="font-serif text-4xl text-gray-800 text-center mb-12">Album Ảnh</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {data.gallery_images.map((img, index) => (
                  <div 
                    key={index}
                    className="aspect-square overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all cursor-pointer hover:scale-105"
                    onClick={() => setCurrentImageIndex(index)}
                  >
                    <img 
                      src={img} 
                      alt={`Gallery ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* WISHES & LIKES */}
        <section className="py-20 px-4 bg-gradient-to-br from-pink-50 to-purple-50">
          <div className="max-w-3xl mx-auto">
            {/* Like Button */}
            <div className="text-center mb-12">
              <button
                onClick={handleLike}
                className={`inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-lg shadow-xl transition-all transform hover:scale-105 ${
                  liked ? 'bg-pink-500 text-white' : 'bg-white text-pink-500 border-2 border-pink-500'
                }`}
              >
                <Heart className={`w-6 h-6 ${liked ? 'fill-current' : ''}`} />
                {liked ? 'Đã Thích' : 'Gửi Yêu Thương'}
                <span className="ml-2 px-3 py-1 bg-white/20 rounded-full">{totalLikes}</span>
              </button>
            </div>

            {/* Wish Form */}
            <div className="bg-white p-8 rounded-3xl shadow-2xl mb-8">
              <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">Gửi Lời Chúc</h3>
              <form onSubmit={handleSendWish} className="space-y-4">
                <input
                  type="text"
                  placeholder="Tên của bạn"
                  value={wishForm.guest_name}
                  onChange={(e) => setWishForm({ ...wishForm, guest_name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-pink-200 rounded-xl focus:border-pink-400 outline-none"
                  required
                />
                <textarea
                  placeholder="Lời chúc của bạn..."
                  value={wishForm.message}
                  onChange={(e) => setWishForm({ ...wishForm, message: e.target.value })}
                  rows="4"
                  className="w-full px-4 py-3 border-2 border-pink-200 rounded-xl focus:border-pink-400 outline-none resize-none"
                  required
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-xl font-semibold shadow-lg transition-all disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                  {sending ? 'Đang gửi...' : 'Gửi Lời Chúc'}
                </button>
              </form>
            </div>

            {/* Wishes List */}
            {wishes.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-800">
                    Lời Chúc ({wishes.length})
                  </h3>
                  <button
                    onClick={() => setShowWishes(!showWishes)}
                    className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-pink-500 rounded-full font-semibold shadow-md transition-all"
                  >
                    {showWishes ? (
                      <>
                        <ChevronUp className="w-5 h-5" />
                        Ẩn Lời Chúc
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-5 h-5" />
                        Hiện Lời Chúc
                      </>
                    )}
                  </button>
                </div>
              
                {showWishes && (
                  <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {wishes.map((wish) => (
                      <div key={wish.id} className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-purple-400 flex items-center justify-center text-white font-bold flex-shrink-0">
                            {wish.guest_name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 mb-1">{wish.guest_name}</p>
                            <p className="text-gray-600 leading-relaxed break-words">{wish.message}</p>
                            <p className="text-xs text-gray-400 mt-2">
                              {new Date(wish.created_at).toLocaleDateString('vi-VN', {
                                year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Bank Info */}
        {data.bank_info?.bank_name && (
          <section className="py-20 px-4 bg-white">
            <div className="max-w-2xl mx-auto text-center">
              <Gift className="w-16 h-16 text-pink-500 mx-auto mb-6" />
              <h2 className="font-serif text-4xl text-gray-800 mb-8">Mừng Cưới</h2>
              <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl shadow-xl p-8">
                <div className="space-y-4 text-left">
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600">Ngân hàng:</span>
                    <span className="font-bold text-gray-800">{data.bank_info.bank_name}</span>
                  </div>
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600">Số tài khoản:</span>
                    <span className="font-bold text-gray-800">{data.bank_info.account_number}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Chủ tài khoản:</span>
                    <span className="font-bold text-gray-800">{data.bank_info.account_name}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Thank You Message */}
        <section className="py-20 px-4 bg-gradient-to-br from-purple-50 to-pink-50 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-4xl text-gray-800 mb-6">Cảm Ơn</h2>
            <p className="text-lg text-gray-700 leading-relaxed">
              {data.thank_you_message || 'Cảm ơn bạn đã đến chung vui cùng chúng tôi trong ngày trọng đại này!'}
            </p>
            <div className="mt-8">
              <Heart className="w-12 h-12 text-pink-500 mx-auto animate-pulse" />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gradient-to-r from-pink-500 to-purple-500 text-white py-8 text-center">
          <p className="text-lg font-serif">
            {data.bride_name} ♥ {data.groom_name}
          </p>
          <p className="text-sm mt-2 opacity-90">
            {weddingDate.day}.{weddingDate.month}.{weddingDate.year}
          </p>
        </footer>
      </div>

      {/* ===== CỔNG PHỦ LÊN TRÊN ===== */}
      {showGate && (
        <div className="fixed inset-0 z-[100] pointer-events-none">
          <div className="relative w-full h-full perspective-2000">

            {/* Cánh trái */}
            <div
              className={`gate-left ${gateOpened ? 'gate-left-open' : ''}`}
              style={{ backgroundImage: 'url(/icon/5337f7fab2996_thumb900.jpg)' }}
            />

            {/* Cánh phải */}
            <div
              className={`gate-right ${gateOpened ? 'gate-right-open' : ''}`}
              style={{ backgroundImage: 'url(/icon/5337f7fab2996_thumb900.jpg)' }}
            />

          </div>
        </div>
      )}
    </div>
  );
}

export default Template1;