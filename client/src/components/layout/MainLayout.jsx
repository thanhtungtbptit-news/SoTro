import React from 'react';
import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children ? children : <Outlet />;
};

export const MainLayout = () => {
  const { user, logoutUser } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded text-sm font-medium transition ${
      isActive ? 'bg-blue-900 text-white shadow-inner' : 'text-blue-100 hover:bg-blue-600'
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-blue-700 text-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <NavLink to="/" className="flex items-center gap-2">
              <span className="bg-white text-blue-700 font-extrabold px-2 py-0.5 rounded text-base">
                SổTrọ
              </span>
              <span className="hidden sm:inline text-xs text-blue-100 font-medium">
                Minh bạch chi phí thuê trọ
              </span>
            </NavLink>

            <nav className="flex flex-wrap gap-1">
              <NavLink to="/" end className={navLinkClass}>Phòng trống</NavLink>
              {user?.role === 'landlord' && (
                <>
                  <NavLink to="/landlord/dashboard" className={navLinkClass}>Tổng quan</NavLink>
                  <NavLink to="/landlord/rooms" className={navLinkClass}>Phòng &amp; Hợp đồng</NavLink>
                  <NavLink to="/landlord/utilities" className={navLinkClass}>Chốt điện nước</NavLink>
                  <NavLink to="/landlord/repairs" className={navLinkClass}>Sửa chữa &amp; Hẹn xem</NavLink>
                </>
              )}
              {user?.role === 'tenant' && (
                <NavLink to="/tenant/portal" className={navLinkClass}>Phòng của tôi &amp; Hóa đơn</NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <button
              onClick={toggleTheme}
              className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-xs"
            >
              {darkMode ? '☀ Sáng' : '🌙 Tối'}
            </button>
            {user ? (
              <div className="flex items-center gap-2">
                <span className="font-medium text-xs sm:text-sm">
                  {user.fullName} ({user.role === 'landlord' ? 'Chủ trọ' : 'Sinh viên'})
                </span>
                <button
                  onClick={() => { logoutUser(); navigate('/login'); }}
                  className="bg-red-600 hover:bg-red-700 px-2.5 py-1 rounded text-xs"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <NavLink to="/login" className="bg-white text-blue-700 font-semibold px-3 py-1 rounded text-xs hover:bg-blue-50">
                Đăng nhập
              </NavLink>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-3 text-center text-xs text-slate-500">
        SổTrọ – Nền tảng quản lý phòng trọ quy mô nhỏ &amp; minh bạch hóa đơn • Dự án P-Innovation 2027 (PTIT)
      </footer>
    </div>
  );
};