import React, { useState, useEffect, useRef } from 'react';
import { Heart, MapPin, Calendar, Clock, Volume2, VolumeX, Send, Instagram, ChevronDown, ChevronUp } from 'lucide-react';
import axios from 'axios';


const API_URL = 'http://localhost:5000/api';


function Template1({ data }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [liked, setLiked] = useState(false);
  const [totalLikes, setTotalLikes] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const [wishes, setWishes] = useState([]);
  const [showWishes, setShowWishes] = useState(false);
  const [wishForm, setWishForm] = useState({ guest_name: '', message: '' });
  const [sending, setSending] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const audioRef = useRef(null);


  useEffect(() => {
    if (data.music_url && audioRef.current) {
      audioRef.current.volume = 0.5;
    }
    checkLikeStatus();
    fetchWishes();
  }, [data.id]);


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
    if (isLiking) return; // Ngăn spam click

    setIsLiking(true);
    try {
      const res = await axios.post(`${API_URL}/wishes/like`, { invitation_id: data.id });
      setLiked(res.data.liked);
      setTotalLikes(res.data.total_likes);

      // Delay 500ms trước khi cho phép click lại
      setTimeout(() => {
        setIsLiking(false);
      }, 500);
    } catch (error) {
      console.error('Lỗi like:', error);
      setIsLiking(false);
    }
  };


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


  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return { day, month, year, date };
  };


  const formatTime = (timeStr) => {
    return timeStr?.substring(0, 5) || '';
  };


  const weddingDate = formatDate(data.wedding_date);


  // Hàm tạo lịch với ngày cưới được đánh dấu
  const generateCalendar = () => {
    const { date, month, year } = weddingDate;
    const firstDay = new Date(year, parseInt(month) - 1, 1);
    const lastDay = new Date(year, parseInt(month), 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
   
    const calendar = [];
    let day = 1;
   
    for (let i = 0; i < 6; i++) {
      const week = [];
      for (let j = 0; j < 7; j++) {
        if ((i === 0 && j < startingDayOfWeek) || day > daysInMonth) {
          week.push(null);
        } else {
          week.push(day);
          day++;
        }
      }
      calendar.push(week);
      if (day > daysInMonth) break;
    }
   
    return calendar;
  };


  const calendar = generateCalendar();
  const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
                      'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];


  return (
    <div className="min-h-screen bg-white font-serif">
      {/* Music Control */}
      {data.music_url && (
        <>
          <audio ref={audioRef} loop>
            <source src={data.music_url} type="audio/mpeg" />
          </audio>
          <button
            onClick={toggleMusic}
            className="fixed top-4 right-4 z-50 w-12 h-12 bg-rose-500 hover:bg-rose-600 text-white rounded-full shadow-lg flex items-center justify-center transition-all"
            style={{ animation: isPlaying ? 'spin 3s linear infinite' : 'none' }}
          >
            {isPlaying ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </button>
        </>
      )}


      {/* Hero Section - SAVE THE DATE với ảnh nền */}
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Ảnh nền - để trống cho admin upload */}
        <div className="absolute inset-0 bg-gradient-to-br from-rose-50 to-pink-50">
          {/* TODO: Thêm ảnh nền ở đây */}
          {/* <img src="PATH_TO_HERO_BACKGROUND" alt="Hero Background" className="w-full h-full object-cover opacity-20" /> */}
        </div>
       
        {/* Overlay decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 border-2 border-rose-300 rounded-full animate-pulse" />
          <div className="absolute bottom-20 right-20 w-40 h-40 border-2 border-pink-300 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/4 w-24 h-24 border-2 border-rose-200 rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        </div>
       
        <div className="relative z-10 text-center px-4 max-w-2xl">
          <p className="text-sm tracking-[0.3em] text-gray-600 mb-4 animate-fade-in">SAVE THE DATE</p>
          <h1 className="text-6xl md:text-7xl font-bold text-rose-500 mb-6 tracking-wider animate-fade-in-up">
            {data.groom_name?.split(' ').pop()}
          </h1>
          <Heart className="w-12 h-12 mx-auto text-rose-400 mb-6 animate-pulse" />
          <h1 className="text-6xl md:text-7xl font-bold text-rose-500 mb-8 tracking-wider animate-fade-in-up">
            {data.bride_name?.split(' ').pop()}
          </h1>
         
          <div className="flex items-center justify-center gap-4 text-2xl text-gray-700 animate-fade-in">
            <span className="font-light">{weddingDate.day}</span>
            <span className="text-rose-400">.</span>
            <span className="font-light">{weddingDate.month}</span>
            <span className="text-rose-400">.</span>
            <span className="font-light">{weddingDate.year}</span>
          </div>
         
          {/* Nút xem lịch */}
          <button
            onClick={() => setShowCalendar(!showCalendar)}
            className="mt-8 px-6 py-3 bg-white/80 backdrop-blur-sm hover:bg-white text-rose-500 rounded-full font-semibold shadow-lg transition-all flex items-center gap-2 mx-auto"
          >
            <Calendar className="w-5 h-5" />
            {showCalendar ? 'Ẩn Lịch' : 'Xem Lịch'}
          </button>
         
          {/* Calendar Modal */}
          {showCalendar && (
            <div className="mt-8 bg-white/95 backdrop-blur-sm p-6 rounded-2xl shadow-2xl animate-fade-in">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                {monthNames[parseInt(weddingDate.month) - 1]} {weddingDate.year}
              </h3>
              <div className="grid grid-cols-7 gap-2">
                {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((day) => (
                  <div key={day} className="text-center font-semibold text-gray-600 text-sm py-2">
                    {day}
                  </div>
                ))}
                {calendar.map((week, i) => (
                  <React.Fragment key={i}>
                    {week.map((day, j) => (
                      <div
                        key={`${i}-${j}`}
                        className={`aspect-square flex items-center justify-center rounded-lg text-sm relative ${
                          day === parseInt(weddingDate.day)
                            ? 'bg-rose-500 text-white font-bold shadow-lg'
                            : day
                            ? 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                            : ''
                        }`}
                      >
                        {day}
                        {day === parseInt(weddingDate.day) && (
                          <Heart className="w-3 h-3 absolute top-0 right-0 fill-current animate-pulse" />
                        )}
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
       
        <style>{`
          @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
          @keyframes fade-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
          .animate-fade-in { animation: fade-in 1s ease-in; }
          .animate-fade-in-up { animation: fade-in-up 1s ease-out; }
        `}</style>
      </div>


      {/* THƯ MỜI TIỆC CƯỚI với ảnh nền */}
      <div className="py-16 px-4 bg-white relative overflow-hidden">
        {/* Ảnh nền trang - để trống */}
        <div className="absolute inset-0 opacity-5">
          {/* TODO: Thêm ảnh nền trang ở đây */}
          {/* <img src="PATH_TO_SECTION_BACKGROUND" alt="Background" className="w-full h-full object-cover" /> */}
        </div>
       
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <p className="text-sm tracking-[0.3em] text-gray-500 mb-2">THƯ MỜI</p>
            <h2 className="text-4xl font-bold text-gray-800 mb-2">TIỆC CƯỚI</h2>
            <div className="w-24 h-1 bg-rose-400 mx-auto" />
          </div>


          <div className="grid md:grid-cols-2 gap-8">
            {/* Lễ Thành Hôn */}
            <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-8 rounded-2xl shadow-lg relative overflow-hidden">
              {/* Ảnh nền card - để trống */}
              <div className="absolute inset-0 opacity-10">
                {/* TODO: Thêm ảnh nền card ở đây */}
              </div>
              <div className="relative z-10">
                <Calendar className="w-10 h-10 text-rose-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-center mb-4 text-gray-800">LỄ THÀNH HÔN</h3>
                <div className="text-center space-y-2">
                  <p className="text-gray-700">CHỦ NHẬT</p>
                  <p className="text-3xl font-bold text-rose-500">{formatTime(data.wedding_time)}</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {weddingDate.day} . {weddingDate.month} . {weddingDate.year}
                  </p>
                </div>
              </div>
            </div>


            {/* Tiệc Cưới */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl shadow-lg relative overflow-hidden">
              {/* Ảnh nền card - để trống */}
              <div className="absolute inset-0 opacity-10">
                {/* TODO: Thêm ảnh nền card ở đây */}
              </div>
              <div className="relative z-10">
                <Clock className="w-10 h-10 text-blue-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-center mb-4 text-gray-800">TIỆC CƯỚI</h3>
                <div className="text-center space-y-2">
                  <p className="text-gray-700">THỨ BẢY</p>
                  <p className="text-3xl font-bold text-blue-500">16:30</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {weddingDate.day} . {weddingDate.month} . {weddingDate.year}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* CÔ DÂU & CHÚ RỂ với ảnh nền */}
      <div className="py-16 px-4 bg-gradient-to-b from-white to-rose-50 relative overflow-hidden">
        {/* Ảnh nền trang - để trống */}
        <div className="absolute inset-0 opacity-5">
          {/* TODO: Thêm ảnh nền trang ở đây */}
        </div>
       
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <Heart className="w-12 h-12 mx-auto text-rose-400 mb-4" />
            <h2 className="text-5xl font-bold text-gray-800">{data.groom_name} & {data.bride_name}</h2>
          </div>


          <div className="grid md:grid-cols-2 gap-12">
            {/* Nhà Trai */}
            <div className="text-center">
              <div className="mb-6">
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden border-4 border-blue-400 shadow-xl">
                  <img
                    src={data.main_image_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d'}
                    alt={data.groom_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-lg">
                <p className="text-sm tracking-widest text-gray-500 mb-2">NHÀ TRAI</p>
                <h3 className="text-3xl font-bold text-gray-800 mb-4">{data.groom_name}</h3>
                {data.groom_parent && (
                  <p className="text-gray-600 mb-2">{data.groom_parent}</p>
                )}
                {data.groom_instagram && (
                  <a href={`https://instagram.com/${data.groom_instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-600">
                    <Instagram className="w-4 h-4" />
                    {data.groom_instagram}
                  </a>
                )}
              </div>
            </div>


            {/* Nhà Gái */}
            <div className="text-center">
              <div className="mb-6">
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden border-4 border-rose-400 shadow-xl">
                  <img
                    src={data.main_image_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'}
                    alt={data.bride_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-lg">
                <p className="text-sm tracking-widest text-gray-500 mb-2">NHÀ GÁI</p>
                <h3 className="text-3xl font-bold text-gray-800 mb-4">{data.bride_name}</h3>
                {data.bride_parent && (
                  <p className="text-gray-600 mb-2">{data.bride_parent}</p>
                )}
                {data.bride_instagram && (
                  <a href={`https://instagram.com/${data.bride_instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-rose-500 hover:text-rose-600">
                    <Instagram className="w-4 h-4" />
                    {data.bride_instagram}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* THƯ MỜI THAM DỰ với ảnh nền */}
      <div className="py-16 px-4 bg-gradient-to-br from-rose-100 to-pink-100 relative overflow-hidden">
        {/* Ảnh nền - để trống */}
        <div className="absolute inset-0 opacity-10">
          {/* TODO: Thêm ảnh nền ở đây */}
        </div>
       
        <div className="max-w-3xl mx-auto bg-white p-8 md:p-12 rounded-3xl shadow-2xl relative z-10">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Thư Mời</h2>
            <p className="text-xl text-gray-700">Tham dự lễ Thành Hôn của</p>
            <p className="text-3xl font-bold text-rose-500 my-4">CHÚNG MÌNH</p>
          </div>


          <div className="space-y-6 text-center">
            <div>
              <p className="text-lg text-gray-600 mb-2">Vào Lúc</p>
              <p className="text-2xl font-bold text-gray-800">{formatTime(data.wedding_time)} - {weddingDate.day}.{weddingDate.month}.{weddingDate.year}</p>
              <p className="text-gray-600">CHỦ NHẬT</p>
            </div>


            <div className="my-8">
              <MapPin className="w-8 h-8 mx-auto text-rose-500 mb-2" />
              <p className="text-lg font-semibold text-gray-700">Tại {data.venue_name}</p>
              <p className="text-gray-600 mt-2">{data.venue_address}</p>
            </div>


            {data.venue_map_url && (
              <div>
                <button
                  onClick={() => setShowMap(!showMap)}
                  className="px-8 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-full font-semibold shadow-lg transition-all"
                >
                  {showMap ? 'Ẩn Bản Đồ' : 'Chỉ Đường'}
                </button>
                {showMap && (
                  <div className="mt-6 rounded-2xl overflow-hidden shadow-xl">
                    <iframe
                      src={data.venue_map_url}
                      width="100%"
                      height="400"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                    ></iframe>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>


      {/* LOVE STORY với ảnh nền */}
      {data.love_story && (
        <div className="py-16 px-4 bg-white relative overflow-hidden">
          {/* Ảnh nền - để trống */}
          <div className="absolute inset-0 opacity-5">
            {/* TODO: Thêm ảnh nền ở đây */}
          </div>
         
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <Heart className="w-12 h-12 mx-auto text-rose-400 mb-6" />
            <h2 className="text-4xl font-bold text-gray-800 mb-8">Câu Chuyện Của Chúng Tôi</h2>
            <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-8 rounded-2xl shadow-lg relative overflow-hidden">
              {/* Ảnh nền card - để trống */}
              <div className="absolute inset-0 opacity-10">
                {/* TODO: Thêm ảnh nền card ở đây */}
              </div>
              <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line italic relative z-10">
                {data.love_story}
              </p>
            </div>
          </div>
        </div>
      )}


      {/* GALLERY */}
      {data.gallery_images && data.gallery_images.length > 0 && (
        <div className="py-16 px-4 bg-gradient-to-b from-white to-rose-50">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Khoảnh Khắc Hạnh Phúc</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {data.gallery_images.map((img, idx) => (
                <div key={idx} className="aspect-square overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all">
                  <img src={img} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}


      {/* WISHES & LIKES với nút ẩn/hiện */}
      <div className="py-16 px-4 bg-gradient-to-br from-rose-100 to-pink-100 relative overflow-hidden">
        {/* Ảnh nền - để trống */}
        <div className="absolute inset-0 opacity-10">
          {/* TODO: Thêm ảnh nền ở đây */}
        </div>
       
        <div className="max-w-3xl mx-auto relative z-10">
          {/* Like Button */}
          <div className="text-center mb-12">
            <button
              onClick={handleLike}
              disabled={isLiking}
              className={`inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-lg shadow-xl transition-all transform ${
                isLiking
                  ? 'opacity-60 cursor-not-allowed'
                  : 'hover:scale-105'
              } ${
                liked ? 'bg-rose-500 text-white' : 'bg-white text-rose-500 border-2 border-rose-500'
              }`}
            >
              <Heart className={`w-6 h-6 ${liked ? 'fill-current' : ''} ${isLiking ? 'animate-pulse' : ''}`} />
              {isLiking ? 'Đang xử lý...' : (liked ? 'Đã Thích' : 'Gửi Yêu Thương')}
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
                className="w-full px-4 py-3 border-2 border-rose-200 rounded-xl focus:border-rose-400 outline-none"
                required
              />
              <textarea
                placeholder="Lời chúc của bạn..."
                value={wishForm.message}
                onChange={(e) => setWishForm({ ...wishForm, message: e.target.value })}
                rows="4"
                className="w-full px-4 py-3 border-2 border-rose-200 rounded-xl focus:border-rose-400 outline-none resize-none"
                required
              />
              <button
                type="submit"
                disabled={sending}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white rounded-xl font-semibold shadow-lg transition-all disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
                {sending ? 'Đang gửi...' : 'Gửi Lời Chúc'}
              </button>
            </form>
          </div>


          {/* Wishes List với nút ẩn/hiện */}
          {wishes.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-800">
                  Lời Chúc ({wishes.length})
                </h3>
                <button
                  onClick={() => setShowWishes(!showWishes)}
                  className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-rose-500 rounded-full font-semibold shadow-md transition-all"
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
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-rose-300 scrollbar-track-rose-100">
                  {wishes.map((wish) => (
                    <div key={wish.id} className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-400 to-pink-400 flex items-center justify-center text-white font-bold flex-shrink-0">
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
      </div>


      {/* THANK YOU */}
      {data.thank_you_message && (
        <div className="py-16 px-4 bg-white">
          <div className="max-w-3xl mx-auto text-center">
            <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-12 rounded-3xl shadow-xl">
              <Heart className="w-12 h-12 mx-auto text-rose-500 mb-6" />
              <p className="text-xl text-gray-700 leading-relaxed whitespace-pre-line">
                {data.thank_you_message}
              </p>
            </div>
          </div>
        </div>
      )}


      {/* BANK INFO */}
      {data.bank_info && data.bank_info.account_number && (
        <div className="py-16 px-4 bg-gradient-to-br from-rose-100 to-pink-100">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white p-8 rounded-3xl shadow-2xl">
              <h3 className="text-3xl font-bold text-center text-gray-800 mb-8">🎁 Hộp Quà Yêu Thương</h3>
              <div className="space-y-4 bg-gradient-to-br from-rose-50 to-pink-50 p-6 rounded-2xl">
                <div className="flex justify-between items-center border-b border-rose-200 pb-3">
                  <span className="text-gray-600 font-medium">Ngân hàng</span>
                  <span className="text-gray-800 font-bold">{data.bank_info.bank_name}</span>
                </div>
                <div className="flex justify-between items-center border-b border-rose-200 pb-3">
                  <span className="text-gray-600 font-medium">Số tài khoản</span>
                  <span className="text-gray-800 font-mono font-bold">{data.bank_info.account_number}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Chủ tài khoản</span>
                  <span className="text-gray-800 font-bold">{data.bank_info.account_name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* FOOTER */}
      <div className="bg-gradient-to-r from-rose-500 to-pink-500 text-white py-12">
        <div className="text-center">
          <Heart className="w-10 h-10 mx-auto mb-4 animate-pulse" />
          <p className="text-2xl font-bold mb-2">{data.bride_name} & {data.groom_name}</p>
          <p className="text-lg opacity-90">{weddingDate.day}.{weddingDate.month}.{weddingDate.year}</p>
        </div>
      </div>
    </div>
  );
}


export default Template1;