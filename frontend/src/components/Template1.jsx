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

  //showFullscreen của màn hình list ảnh cưới 
  const [showFullscreen, setShowFullscreen] = useState(false);
  //xác định các loại ảnh ảnh ngang hay ảnh dọc
  const [isPortrait, setIsPortrait] = useState(true);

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


  const handleImageLoad = (e) => {
  const { naturalWidth, naturalHeight } = e.target;
  setIsPortrait(naturalHeight >= naturalWidth);
};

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
              className="fixed top-3 right-2 z-50 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl transition-all"
            >
              <Music className={`w-4 h-4 ${musicPlaying ? 'text-pink-500 animate-pulse' : 'text-gray-400'}`} />
            </button>
          </>
        )}

        {/* <button
                onClick={handleLike}
                className={`fixed top-5 right-5 z-50 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-105 ${
                  liked ? 'bg-pink-500 text-white' : 'bg-white text-pink-500 border-2 border-pink-500'
                }`}
              >
                <Heart className={`w-6 h-6 ${liked ? 'fill-current' : ''}`} />
                {liked ? 'Đã Thích' : 'Gửi Yêu Thương'}
                <span className="ml-2 px-3 py-1 bg-white/20 rounded-full">{totalLikes}</span>
              </button> */}
        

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
        <section className="py-16 px-4 bg-gradient-to-b from-white to-pink-50">
          <div className="max-w-5xl mx-auto">

            {/* Title */}
            <div className="text-center mb-14">
              <img
                src="/icon/chu-hy-template1.png"
                alt="chữ hỷ"
                className="w-16 h-16 mx-auto mb-4 animate-pulse"
              />
              <h2 className="font-serif text-3xl md:text-4xl tracking-widest text-gray-800 mb-3">
                ABOUT US
              </h2>
              <div className="w-20 h-[2px] bg-gradient-to-r from-pink-400 to-purple-400 mx-auto"></div>
            </div>

            {/* Couple Layout */}
            <div className="flex justify-center items-end gap-6 md:gap-12">

              {/* Groom */}
              <div className="flex flex-col items-center relative translate-y-6">
                {/* Info TOP */}
                <div className="text-center mb-4">
                  <h3 className="font-serif text-2xl text-blue-700">
                    {data.groom_name}
                  </h3>
                  {data.groom_parent && (
                    <p className="text-sm text-gray-600">{data.groom_parent}</p>
                  )}
                  {data.groom_instagram && (
                    <a
                      href={`https://instagram.com/${data.groom_instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-500 text-sm mt-1"
                    >
                      <Instagram className="w-4 h-4" />
                      {data.groom_instagram}
                    </a>
                  )}
                </div>

                {/* Image */}
                <div className="relative">
                  <div className="absolute inset-0 rounded-2xl border border-blue-200 translate-x-2 translate-y-2"></div>
                  {data.groom_image_url ? (
                    <img
                      src={data.groom_image_url}
                      alt={data.groom_name}
                      className="relative w-36 h-48 object-cover rounded-2xl shadow-xl"
                    />
                  ) : (
                    <div className="relative w-36 h-48 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-4xl text-white shadow-xl">
                      🤵
                    </div>
                  )}
                </div>
              </div>

              {/* Bride */}
              <div className="flex flex-col items-center relative">
                {/* Image */}
                <div className="relative mb-4">
                  <div className="absolute inset-0 rounded-2xl border border-pink-200 -translate-x-2 translate-y-2"></div>
                  {data.bride_image_url ? (
                    <img
                      src={data.bride_image_url}
                      alt={data.bride_name}
                      className="relative w-40 h-56 object-cover rounded-2xl shadow-2xl"
                    />
                  ) : (
                    <div className="relative w-40 h-56 rounded-2xl bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center text-4xl text-white shadow-2xl">
                      👰
                    </div>
                  )}
                </div>

                {/* Info BOTTOM */}
                <div className="text-center">
                  <h3 className="font-serif text-2xl text-pink-700">
                    {data.bride_name}
                  </h3>
                  {data.bride_parent && (
                    <p className="text-sm text-gray-600">{data.bride_parent}</p>
                  )}
                  {data.bride_instagram && (
                    <a
                      href={`https://instagram.com/${data.bride_instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-pink-500 text-sm mt-1"
                    >
                      <Instagram className="w-4 h-4" />
                      {data.bride_instagram}
                    </a>
                  )}
                </div>
              </div>

            </div>

            {/* Decorative Line */}
            <div className="mt-14 flex justify-center">
              <div className="w-32 h-[1px] bg-gradient-to-r from-transparent via-pink-300 to-transparent"></div>
            </div>
          </div>
        </section>


        {/* Wedding Date Calendar */}
        <section className="py-16 px-4 bg-gradient-to-br from-pink-50 to-purple-50">
          <div className="max-w-4xl mx-auto text-center">

            {/* Title */}
            <h2 className="font-serif text-2xl md:text-3xl text-gray-800 mb-4">
              Tham Dự Tiệc Mừng Lễ Thành Hôn
            </h2>

            {/* Subtitle with icon */}
            <div className="flex items-center justify-center gap-2 text-gray-600 mb-3">
              <img
                src="/icon/cuon-lich-template1.png"
                alt="calendar"
                className="w-6 h-6 opacity-80"
              />
              <span className="text-base md:text-lg">
                Vào Lúc
              </span>
            </div>
            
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
                          className="w-8 h-8 absolute top-0 right-0.25 animate-pulse"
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
        <section className="py-16 px-4 bg-white">
          <div className="max-w-4xl mx-auto text-center">

            {/* Title */}
            <h2 className="font-serif text-2xl md:text-3xl text-gray-800 mb-8">
              Buổi tiệc được tổ chức tại
            </h2>

            {/* Outer Border Box */}
            <div className="border border-gray-900 rounded-3xl px-6 md:px-10 py-8 shadow-sm">

              {/* Venue Info */}
              <h3 className="text-xl md:text-2xl font-semibold text-gray-800 mb-3">
                {data.venue_name}
              </h3>

              <p className="text-gray-600 text-sm md:text-base leading-relaxed mb-6 max-w-2xl mx-auto">
                {data.venue_address}
              </p>

              {/* Button */}
              {!showMap && data.venue_map_url && (
                <button
                  onClick={() => setShowMap(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 mb-4
                            border border-gray-900 rounded-full
                            text-gray-800 text-sm md:text-base
                            hover:bg-gray-50 transition shadow-sm"
                >
                  <span>Xem Chỉ Đường</span>
                  <img
                    src="/icon/map_template1.png"
                    alt="map"
                    className="w-6 h-6"
                  />
                </button>
              )}

              {/* Map inside border */}
              {showMap && data.venue_map_url && (
                <div className="relative mt-6">

                  <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-md">
                    <iframe
                      src={data.venue_map_url}
                      width="100%"
                      height="400"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                    ></iframe>
                  </div>

                  {/* Close Map */}
                  <button
                    onClick={() => setShowMap(false)}
                    className="absolute top-3 right-3 p-2 bg-white rounded-full
                              shadow-md hover:bg-gray-100 transition"
                  >
                    <X className="w-5 h-5 text-gray-700" />
                  </button>
                </div>
              )}

            </div>
          </div>
        </section>


        {/* Love Story */}
        {data.love_story && (
          <section className="py-20 px-4 bg-white">
            <div className="max-w-4xl mx-auto">

              {/* Icon + Title */}
              <div className="flex items-start gap-4 mb-6">
                <img
                  src="/icon/couple-template1.png"
                  alt="love icon"
                  className="w-[5rem] h-[4.6rem] flex-shrink-0"
                />

                <h2 className="font-serif text-3xl md:text-4xl text-gray-800 leading-tight">
                  <span className="block">FALL</span>
                  <span className="block">IN LOVE</span>
                </h2>
              </div>

              {/* Content Box with Overlay Icons */}
              <div className="relative max-w-2xl ml-4">

                {/* Decorative Icons (BELOW content) */}
                <div className="absolute top-[-3.7rem] right-[-62px] z-0 pointer-events-none">
                  <img
                    src="/icon/hoa-mai-template1.png"
                    alt="decor"
                    className="w-[13rem] h-[13rem] opacity-80"
                  />
                </div>

                <div className="absolute -bottom-10 left-[-26px] z-0 pointer-events-none">
                  <img
                    src="/icon/hoa-hoa-template1.png"
                    alt="decor"
                    className="w-[13rem] h-[13rem] opacity-80"
                  />
                </div>

                {/* Content (ABOVE icons) */}
                <div className=" font-serif relative z-10 border border-gray-300 rounded-2xl bg-white/90 backdrop-blur-sm pl-[2.1rem] pr-[1rem] py-5">
                  <p className="text-sm md:text-base text-gray-600 leading-relaxed whitespace-pre-line">
                    {data.love_story}
                  </p>
                </div>

              </div>
            </div>
          </section>
        )}

        {/* Gallery */}
        {data.gallery_images && data.gallery_images.length > 0 && (
          <section className="py-14 px-4 bg-white">
            <div className="max-w-5xl mx-auto">

              {/* Header */}
              <div className="flex gap-6 mb-4 items-start">

                {/* LOVE */}
                <div className="flex flex-col items-center mt-[-3rem]">
                  <div className="w-6 h-px bg-gray-400 mb-2"></div>
                  <span className="text-5xl font-serif text-gray-800 tracking-wide">
                    LOVE
                  </span>
                  <div className="w-6 h-px bg-gray-400 mt-2"></div>
                </div>

                {/* Divider */}
                <div className="w-px bg-gray-300"></div>

                {/* Quote */}
                <div className="font-scriptModern text-gray-600 italic text-sm leading-loose ml-[-6.5rem] mt-4">
                  <p className="ml-4">Đường đời muôn dặm thênh thang</p>
                  <p className="-ml-4">Bao nhiêu phong cảnh rỡ ràng trước sau.</p>
                  <p className="ml-2">Quan trọng vẫn mãi bền lâu</p>
                  <p className="ml-[-1rem]">Là người sánh bước, cùng nhau vui buồn</p>
                </div>
              </div>

              {/* Main Image */}
              <div
                className="relative mb-6 cursor-pointer"
                onClick={() => setShowFullscreen(true)}
              >
                <div className="relative h-[280px] rounded-xl shadow-md bg-white overflow-hidden">

                  {/* Khung line */}
                  <div
                    className={`absolute border border-gray-300 pointer-events-none
                      ${
                        isPortrait
                          ? "inset-y-4 left-1/4 right-1/4"
                          : "inset-x-4 top-1/4 bottom-1/4"
                      }`}
                  />

                  {/* Ảnh chính – HIỂN THỊ HẾT ẢNH */}
                  <img
                    src={data.gallery_images[currentImageIndex]}
                    alt="Main"
                    onLoad={handleImageLoad}
                    className={`absolute transition object-contain
                      ${
                        isPortrait
                          ? "inset-y-4 left-1/4 right-1/4 w-1/2 h-[calc(100%-2rem)]"
                          : "inset-x-4 top-1/4 bottom-1/4 h-1/2 w-[calc(100%-2rem)]"
                      }`}
                  />
                </div>

                {/* Navigation */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex(
                      (currentImageIndex - 1 + data.gallery_images.length) %
                        data.gallery_images.length
                    );
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow"
                >
                  ‹
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex(
                      (currentImageIndex + 1) % data.gallery_images.length
                    );
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow"
                >
                  ›
                </button>
              </div>
              {/* Thumbnails */}
              <div className="mt-6">
                <div
                  className="flex gap-3 overflow-x-auto flex-nowrap hide-scrollbar px-1"
                >
                  {data.gallery_images.map((img, index) => (
                    <div
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden cursor-pointer border transition
                        ${
                          index === currentImageIndex
                            ? "border-gray-800"
                            : "border-gray-300"
                        }`}
                    >
                      <img
                        src={img}
                        alt={`Thumb ${index}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Fullscreen Modal */}
              {showFullscreen && (
                <div
                  className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
                  onClick={() => setShowFullscreen(false)}
                >
                  <button
                    className="absolute top-6 right-6 text-white text-2xl"
                    onClick={() => setShowFullscreen(false)}
                  >
                    ✕
                  </button>

                  <img
                    src={data.gallery_images[currentImageIndex]}
                    alt="Fullscreen"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              )}

            </div>
          </section>
        )}



        {/* WISHES */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto">

          {/* Wish Form */}
          <div className="bg-white p-6 rounded-2xl border border-stone-400 shadow-sm mb-10">
            <h3 className="text-lg font-serif text-center text-gray-900 mb-6 tracking-wide">
              GỬI LỜI CHÚC
            </h3>

            <form onSubmit={handleSendWish} className="space-y-4">

              <input
                type="text"
                placeholder="Tên của bạn"
                value={wishForm.guest_name}
                onChange={(e) =>
                  setWishForm({ ...wishForm, guest_name: e.target.value })
                }
                className="w-full px-4 py-3 text-sm
                          border border-stone-400 rounded-lg
                          focus:outline-none focus:border-gray-900"
                required
              />

              <textarea
                placeholder="Lời chúc của bạn..."
                value={wishForm.message}
                onChange={(e) =>
                  setWishForm({ ...wishForm, message: e.target.value })
                }
                rows="4"
                className="w-full px-4 py-3 text-sm
                          border border-stone-400 rounded-lg
                          focus:outline-none focus:border-gray-900 resize-none"
                required
              />

              <button
                type="submit"
                disabled={sending}
                className="w-full px-6 py-3
                          border border-gray-900
                          text-gray-900 text-sm font-medium
                          rounded-lg
                          hover:bg-gray-900 hover:text-white
                          transition disabled:opacity-50"
              >
                {sending ? 'Đang gửi...' : 'Gửi Lời Chúc'}
              </button>

            </form>
          </div>

          {/* Wishes List */}
          {wishes.length > 0 && (
            <div>

              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-serif text-gray-900 tracking-wide">
                  LỜI CHÚC ({wishes.length})
                </h3>

                <button
                  onClick={() => setShowWishes(!showWishes)}
                  className="px-4 py-2
                            border border-stone-400
                            rounded-full text-xs
                            text-gray-900 hover:bg-stone-100 transition"
                >
                  {showWishes ? 'Ẩn' : 'Hiện'}
                </button>
              </div>

              {/* List */}
              {showWishes && (
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2 no-scrollbar">

                  {wishes.map((wish) => (
                    <div
                      key={wish.id}
                      className="bg-white p-5
                                border border-stone-300
                                rounded-xl shadow-sm"
                    >
                      <div className="flex items-start gap-4">

                        {/* Avatar */}
                        <div className="w-10 h-10 rounded-full
                                        border border-gray-900
                                        flex items-center justify-center
                                        text-gray-900 text-sm font-semibold
                                        flex-shrink-0">
                          {wish.guest_name.charAt(0).toUpperCase()}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 mb-1">
                            {wish.guest_name}
                          </p>

                          <p className="text-sm text-stone-600 leading-relaxed break-words">
                            {wish.message}
                          </p>

                          <p className="text-xs text-stone-400 mt-2">
                            {new Date(wish.created_at).toLocaleDateString('vi-VN', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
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
          <section className="py-16 px-4 bg-white">
            <div className="max-w-xl mx-auto text-center">

              {/* Custom Icon / Image */}
              <div className="mb-6 flex justify-center">
                <img
                  src="/icon/phong-bi-cuoi.png"   // 👉 bạn chỉ cần thay ảnh tại đây
                  alt="bank decor"
                  className="w-[17rem] h-[11rem] object-contain"
                />
              </div>

              {/* Bank Box */}
              <div className="bg-white border border-stone-400 rounded-2xl shadow-sm p-6">
                <div className="space-y-4 text-sm text-gray-900">

                  <div className="flex justify-between items-center border-b border-stone-300 pb-3">
                    <span className="text-stone-600">Ngân hàng</span>
                    <span className="font-medium">{data.bank_info.bank_name}</span>
                  </div>

                  <div className="flex justify-between items-center border-b border-stone-300 pb-3">
                    <span className="text-stone-600">Số tài khoản</span>
                    <span className="font-medium tracking-wide">
                      {data.bank_info.account_number}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-stone-600">Chủ tài khoản</span>
                    <span className="font-medium">{data.bank_info.account_name}</span>
                  </div>

                </div>
              </div>

              {/* Note */}
              <p className="mt-4 text-xs text-stone-500 italic">
                Thông tin để gửi món quà yêu thương đến chúng mình
              </p>

            </div>
          </section>
        )}


        {/* Thank You Letter */}
        <section className=" px-3 bg-white">
          <div className="max-w-3xl mx-auto">

            <div
              className="
                relative mx-auto max-w-xl
                bg-white
                px-7 sm:px-8 py-4
                text-[#5a4a42]
                font-serif
                leading-loose
              "
            >
              {/* Title */}
              <h2 className="text-center text-xl tracking-widest mb-8">
                A Note of Thanks
              </h2>

              {/* Message */}
              <p className="text-sm sm:text-base whitespace-pre-line text-center">
                {data.thank_you_message}
              </p>

              {/* Icon */}
              <div className="mt-10 flex justify-center">
                <img
                  src="/icon/cap-doi-template1.png"
                  alt="decor"
                  className="w-16 h-16 object-contain"
                />
              </div>

              {/* Signature */}
              <p className="mt-3 ml-[6.5rem] text-center text-2xl font-[cursive]">
                -- With Love
              </p>

              {/* Date */}
              <p className="mt-4 text-center text-xs opacity-80">
                {weddingDate.day}.{weddingDate.month}.{weddingDate.year}
              </p>

              {/* Final Line */}
              <p className="mt-2 text-center text-xs italic opacity-80">
                Chúng mình, hẹn gặp nhau trong ngày cưới nhé!
              </p>
            </div>

          </div>
        </section>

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