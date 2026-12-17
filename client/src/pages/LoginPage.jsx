import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API = 'https://5-ltw-cuoi-ky.onrender.com/api';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      loginUser(res.data.user, res.data.token);
      if (res.data.user.role === 'landlord') navigate('/landlord/dashboard');
      else navigate('/tenant/portal');
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-10 bg-white border border-slate-200 p-5 rounded-lg shadow-sm text-slate-800">
      <h2 className="text-lg font-bold mb-1 text-center text-blue-800">Đăng nhập SổTrọ</h2>
      <p className="text-xs text-slate-500 text-center mb-4">Quản lý phòng trọ &amp; tra cứu hóa đơn minh bạch</p>

      {error && <div className="bg-red-50 text-red-600 text-xs p-2 rounded mb-3 border border-red-200">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="email" className="block text-xs font-medium mb-1">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-sm" />
        </div>
        <div>
          <label htmlFor="password" className="block text-xs font-medium mb-1">Mật khẩu</label>
          <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-sm" />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-700 hover:bg-blue-800 disabled:bg-slate-400 text-white font-medium py-2 rounded text-sm">
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <div className="mt-4 pt-3 border-t border-slate-200 text-xs space-y-1.5">
        <p className="font-semibold text-slate-500">Điền nhanh tài khoản Demo:</p>
        <button
          type="button"
          onClick={() => { setEmail('chunhatro.hung@gmail.com'); setPassword('123456'); }}
          className="block w-full text-left bg-slate-100 hover:bg-slate-200 p-2 rounded"
        >
          🔑 <strong>Chủ trọ:</strong> chunhatro.hung@gmail.com / 123456
        </button>
        <button
          type="button"
          onClick={() => { setEmail('tung.tran@student.edu.vn'); setPassword('123456'); }}
          className="block w-full text-left bg-slate-100 hover:bg-slate-200 p-2 rounded"
        >
          🎓 <strong>Sinh viên (P.201):</strong> tung.tran@student.edu.vn / 123456
        </button>
      </div>
    </div>
  );
};

export default LoginPage;