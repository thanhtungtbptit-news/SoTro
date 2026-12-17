import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';

const API = 'https://5-ltw-cuoi-ky.onrender.com/api';

const HomePage = () => {
  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [demoLoading, setDemoLoading] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minArea, setMinArea] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');

  const { user, loginUser } = useAuth();
  const navigate = useNavigate();

  const debouncedPrice = useDebounce(maxPrice, 400);
  const debouncedArea = useDebounce(minArea, 400);

  useEffect(() => {
    const fetchRooms = async () => {
      setLoadingRooms(true);
      try {
        const params = { status: 'Trống', limit: 50 };
        if (debouncedPrice) params.maxPrice = debouncedPrice;
        if (debouncedArea) params.minArea = debouncedArea;
        const res = await axios.get(`${API}/rooms`, { params });
        setRooms(res.data.data || []);
      } catch (err) {
        console.error('Lỗi tải danh sách phòng:', err);
      } finally {
        setLoadingRooms(false);
      }
    };
    fetchRooms();
  }, [debouncedPrice, debouncedArea]);

  const handleQuickDemoLogin = async (roleType) => {
    const credentials =
      roleType === 'landlord'
        ? { email: 'chunhatro.hung@gmail.com', password: '123456' }
        : { email: 'tung.tran@student.edu.vn', password: '123456' };

    setDemoLoading(roleType);
    try {
      const res = await axios.post(`${API}/auth/login`, credentials);
      loginUser(res.data.user, res.data.token);
      if (res.data.user.role === 'landlord') {
        navigate('/landlord/dashboard');
      } else {
        navigate('/tenant/portal');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Máy chủ đang khởi động (Render), vui lòng bấm lại sau vài giây!');
    } finally {
      setDemoLoading('');
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/repairs/contact`, {
        roomId: selectedRoom._id,
        guestName,
        guestPhone,
        description: note
      });
      setMsg(`Đã gửi yêu cầu hẹn xem phòng ${selectedRoom.roomNumber}. Chủ trọ sẽ liên hệ sớm!`);
      setSelectedRoom(null);
      setGuestName('');
      setGuestPhone('');
      setNote('');
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể gửi liên hệ lúc này.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Banner Trải nghiệm nhanh dành cho Hội đồng & Người dùng thử */}
      <div className="bg-gradient-to-r from-blue-800 to-blue-600 text-white rounded-lg p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-block bg-blue-950/60 text-blue-100 text-xs font-semibold px-2.5 py-0.5 rounded">
              P-Innovation 2027 • Bản chạy thử trực tiếp (MVP)
            </span>
            <h1 className="text-xl sm:text-2xl font-bold">
              SổTrọ – Số hóa quản lý phòng trọ quy mô nhỏ
            </h1>
            <p className="text-sm text-blue-100 max-w-2xl">
              Thay thế sổ giấy và tin nhắn thủ công bằng quy trình chốt điện nước tự động, minh bạch chỉ số từng tháng và thanh toán VietQR chính xác cho sinh viên.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            {user ? (
              <button
                onClick={() => navigate(user.role === 'landlord' ? '/landlord/dashboard' : '/tenant/portal')}
                className="bg-white text-blue-800 hover:bg-blue-50 font-semibold px-4 py-2.5 rounded text-sm shadow"
              >
                Vào không gian làm việc của bạn →
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleQuickDemoLogin('landlord')}
                  disabled={Boolean(demoLoading)}
                  className="bg-white text-blue-800 hover:bg-blue-50 disabled:opacity-70 font-semibold px-4 py-2.5 rounded text-sm shadow text-left sm:text-center"
                >
                  {demoLoading === 'landlord' ? 'Đang đăng nhập...' : '🔑 Dùng thử góc nhìn Chủ trọ'}
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('tenant')}
                  disabled={Boolean(demoLoading)}
                  className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-70 text-white font-semibold px-4 py-2.5 rounded text-sm shadow text-left sm:text-center"
                >
                  {demoLoading === 'tenant' ? 'Đang đăng nhập...' : '🎓 Dùng thử góc nhìn Sinh viên'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bộ lọc phòng trống cho khách */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Danh sách phòng đang còn trống ({rooms.length})</h2>
      </div>

      <div className="bg-white border border-slate-200 p-3 rounded flex flex-wrap gap-4 items-end text-slate-800">
        <div>
          <label htmlFor="maxPrice" className="block text-xs font-medium text-slate-600">Giá tối đa (VNĐ)</label>
          <input
            id="maxPrice"
            type="number"
            placeholder="VD: 3500000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="border border-slate-300 rounded px-2.5 py-1 text-sm"
          />
        </div>
        <div>
          <label htmlFor="minArea" className="block text-xs font-medium text-slate-600">Diện tích tối thiểu (m²)</label>
          <input
            id="minArea"
            type="number"
            placeholder="VD: 20"
            value={minArea}
            onChange={(e) => setMinArea(e.target.value)}
            className="border border-slate-300 rounded px-2.5 py-1 text-sm"
          />
        </div>
      </div>

      {msg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 rounded text-sm">
          {msg}
        </div>
      )}

      {loadingRooms ? (
        <div className="bg-white border border-slate-200 rounded p-8 text-center text-sm text-slate-500">
          Đang tải dữ liệu phòng trọ từ máy chủ...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {rooms.map((r) => (
            <div key={r._id} className="bg-white border border-slate-200 rounded p-4 shadow-sm text-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-lg text-blue-700">{r.roomNumber} (Tầng {r.floor})</span>
                  <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded">{r.status}</span>
                </div>
                <p className="text-xs text-slate-500 mb-2">{r.hostelId?.name} - {r.hostelId?.address}</p>
                <p className="text-sm mb-1">Diện tích: <strong>{r.area} m²</strong></p>
                <p className="text-sm mb-2">Giá thuê: <strong className="text-red-600">{r.price.toLocaleString('vi-VN')} đ/tháng</strong></p>
                <p className="text-xs text-slate-600 mb-3">Tiện ích: {r.amenities?.join(', ')}</p>
              </div>
              <button
                onClick={() => setSelectedRoom(r)}
                className="w-full bg-blue-700 hover:bg-blue-800 text-white text-sm py-1.5 rounded font-medium"
              >
                Đặt lịch hẹn xem phòng
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleContactSubmit}
            className="bg-white border border-blue-300 p-5 rounded-lg shadow-xl w-full max-w-md text-slate-800"
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-base">Đăng ký xem phòng {selectedRoom.roomNumber}</h3>
              <button
                type="button"
                onClick={() => setSelectedRoom(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg leading-none"
              >
                ×
              </button>
            </div>
            <div className="mb-2">
              <label htmlFor="gName" className="block text-xs font-medium mb-1">Họ và tên *</label>
              <input id="gName" required value={guestName} onChange={(e) => setGuestName(e.target.value)} className="w-full border border-slate-300 px-2.5 py-1.5 rounded text-sm" />
            </div>
            <div className="mb-2">
              <label htmlFor="gPhone" className="block text-xs font-medium mb-1">Số điện thoại *</label>
              <input id="gPhone" required value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} className="w-full border border-slate-300 px-2.5 py-1.5 rounded text-sm" />
            </div>
            <div className="mb-4">
              <label htmlFor="gNote" className="block text-xs font-medium mb-1">Ghi chú</label>
              <input id="gNote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ngày giờ muốn xem phòng..." className="w-full border border-slate-300 px-2.5 py-1.5 rounded text-sm" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSelectedRoom(null)} className="bg-slate-200 hover:bg-slate-300 px-3 py-1.5 rounded text-sm">Đóng</button>
              <button type="submit" className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-1.5 rounded text-sm font-medium">Gửi liên hệ</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default HomePage;