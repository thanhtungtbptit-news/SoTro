import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { initDraftRows } from '../redux/slices/invoiceSlice';
import UtilityBulkTable from '../components/invoices/UtilityBulkTable';

const API = 'https://5-ltw-cuoi-ky.onrender.com/api';
const authHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

// COMPONENT DÙNG CHUNG: PHIẾU BÁO TIỀN PHÒNG MINH BẠCH + MÃ VIETQR ĐỘNG
const InvoiceDetailModal = ({ invoice, onClose }) => {
  if (!invoice) return null;

  const roomNumber = invoice.roomId?.roomNumber || 'PHONG';
  const eUsed = Math.max(0, invoice.newElectric - invoice.oldElectric);
  const wUsed = Math.max(0, invoice.newWater - invoice.oldWater);
  const eCost = eUsed * invoice.electricPrice;
  const wCost = wUsed * invoice.waterPrice;

  const transferNote = `SOTRO ${roomNumber.replace(/\./g, '')} T${invoice.month}`;
  const qrUrl = `https://img.vietqr.io/image/ICB-108876543210-compact2.png?amount=${invoice.totalAmount}&addInfo=${encodeURIComponent(
    transferNote
  )}&accountName=${encodeURIComponent('NGUYEN VAN HUNG')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white border border-slate-300 rounded-lg shadow-xl w-full max-w-2xl text-slate-800 overflow-hidden">
        <div className="bg-blue-700 text-white px-5 py-3 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-base">Phiếu báo tiền phòng minh bạch – {roomNumber}</h3>
            <p className="text-xs text-blue-100">Kỳ thanh toán: Tháng {invoice.month}/{invoice.year}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white font-bold text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-5 gap-5 items-start">
          {/* Cột trái: Bảng kê chi tiết từng khoản */}
          <div className="md:col-span-3 space-y-3">
            <div className="flex justify-between text-xs text-slate-500 border-b pb-2">
              <span>Người thuê: <strong className="text-slate-700">{invoice.tenantId?.fullName || 'Sinh viên thuê trọ'}</strong></span>
              <span className={`font-semibold px-2 py-0.5 rounded ${invoice.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                {invoice.isPaid ? 'Đã thanh toán' : 'Chờ thanh toán'}
              </span>
            </div>

            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="border p-2 text-left">Khoản mục &amp; Đối soát chỉ số</th>
                  <th className="border p-2 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border p-2">Tiền thuê phòng cố định</td>
                  <td className="border p-2 text-right font-medium">{invoice.roomRent.toLocaleString('vi-VN')} đ</td>
                </tr>
                <tr>
                  <td className="border p-2">
                    <div className="font-medium">Tiền điện sinh hoạt</div>
                    <div className="text-slate-500">
                      Chỉ số: {invoice.oldElectric} → {invoice.newElectric} ({eUsed} kWh × {invoice.electricPrice.toLocaleString('vi-VN')} đ)
                    </div>
                  </td>
                  <td className="border p-2 text-right font-medium">{eCost.toLocaleString('vi-VN')} đ</td>
                </tr>
                <tr>
                  <td className="border p-2">
                    <div className="font-medium">Tiền nước sinh hoạt</div>
                    <div className="text-slate-500">
                      Chỉ số: {invoice.oldWater} → {invoice.newWater} ({wUsed} m³ × {invoice.waterPrice.toLocaleString('vi-VN')} đ)
                    </div>
                  </td>
                  <td className="border p-2 text-right font-medium">{wCost.toLocaleString('vi-VN')} đ</td>
                </tr>
                <tr>
                  <td className="border p-2">Phí dịch vụ (Wifi, rác, vệ sinh chung)</td>
                  <td className="border p-2 text-right font-medium">{invoice.serviceFee.toLocaleString('vi-VN')} đ</td>
                </tr>
                <tr className="bg-blue-50 font-bold text-sm">
                  <td className="border p-2.5 text-blue-900">TỔNG CỘNG THANH TOÁN</td>
                  <td className="border p-2.5 text-right text-red-600">{invoice.totalAmount.toLocaleString('vi-VN')} đ</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Cột phải: Mã VietQR động */}
          <div className="md:col-span-2 bg-slate-50 border border-slate-200 rounded-lg p-3 text-center space-y-2">
            <span className="inline-block bg-blue-100 text-blue-800 text-[11px] font-semibold px-2 py-0.5 rounded">
              Quét mã VietQR tự động điền tiền
            </span>
            <img
              src={qrUrl}
              alt="Mã VietQR thanh toán tiền trọ"
              className="w-44 h-44 mx-auto object-contain bg-white p-1.5 rounded border"
            />
            <div className="text-[11px] text-slate-600 space-y-0.5">
              <p>Chủ TK: <strong>NGUYEN VAN HUNG</strong></p>
              <p>Ngân hàng: <strong>VietinBank</strong></p>
              <p>Nội dung CK: <strong className="text-blue-700">{transferNote}</strong></p>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-5 py-3 border-t flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-slate-700 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded"
          >
            Đóng phiếu báo
          </button>
        </div>
      </div>
    </div>
  );
};

// 1. DASHBOARD CHỦ TRỌ
export const DashboardPage = () => {
  const [stats, setStats] = useState({ monthlyRevenue: [], unpaidRooms: [], roomStatusSummary: [] });

  useEffect(() => {
    axios.get(`${API}/invoices/stats/dashboard`, authHeader()).then((res) => setStats(res.data));
  }, []);

  const totalPaidAmount = stats.monthlyRevenue.reduce((sum, item) => sum + item.totalRevenue, 0);
  const totalUnpaidAmount = stats.unpaidRooms.reduce((sum, item) => sum + item.totalAmount, 0);

  return (
    <div className="space-y-6 text-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Tổng quan vận hành khu trọ</h1>
          <p className="text-xs text-slate-500">Theo dõi tình trạng lấp đầy phòng và công nợ tiền trọ theo thời gian thực</p>
        </div>
        <div className="flex gap-3 text-xs">
          <div className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded">
            <span className="text-slate-500 block">Đã thu:</span>
            <strong className="text-emerald-700 text-sm">{totalPaidAmount.toLocaleString('vi-VN')} đ</strong>
          </div>
          <div className="bg-red-50 border border-red-200 px-3 py-1.5 rounded">
            <span className="text-slate-500 block">Chưa thu:</span>
            <strong className="text-red-600 text-sm">{totalUnpaidAmount.toLocaleString('vi-VN')} đ</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.roomStatusSummary.map((item) => (
          <div key={item._id} className="bg-white border border-slate-200 p-4 rounded shadow-sm">
            <span className="text-xs text-slate-500">Trạng thái: {item._id}</span>
            <p className="text-2xl font-bold text-blue-700">{item.count} phòng</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 p-4 rounded">
          <h3 className="font-bold mb-3">Doanh thu đã thu theo tháng</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-slate-100"><th className="border p-2">Tháng/Năm</th><th className="border p-2">Số HĐ</th><th className="border p-2 text-right">Tổng thu</th></tr>
              </thead>
              <tbody>
                {stats.monthlyRevenue.map((m) => (
                  <tr key={`${m._id.month}-${m._id.year}`}>
                    <td className="border p-2">Tháng {m._id.month}/{m._id.year}</td>
                    <td className="border p-2 text-center">{m.invoiceCount}</td>
                    <td className="border p-2 text-right font-semibold text-emerald-700">{m.totalRevenue.toLocaleString('vi-VN')} đ</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded">
          <h3 className="font-bold mb-3 text-red-600">Danh sách phòng đang nợ tiền</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-red-50"><th className="border p-2">Phòng</th><th className="border p-2">Người thuê</th><th className="border p-2">Kỳ</th><th className="border p-2 text-right">Số tiền nợ</th></tr>
              </thead>
              <tbody>
                {stats.unpaidRooms.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="border p-4 text-center text-xs text-slate-500">
                      Tất cả các phòng đều đã hoàn thành thanh toán.
                    </td>
                  </tr>
                ) : (
                  stats.unpaidRooms.map((u) => (
                    <tr key={u._id}>
                      <td className="border p-2 font-bold">{u.roomNumber}</td>
                      <td className="border p-2">{u.tenantName} ({u.tenantPhone})</td>
                      <td className="border p-2">{u.month}/{u.year}</td>
                      <td className="border p-2 text-right font-bold text-red-600">{u.totalAmount.toLocaleString('vi-VN')} đ</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. QUẢN LÝ PHÒNG & HỢP ĐỒNG
export const ManageRoomsPage = () => {
  const [rooms, setRooms] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [form, setForm] = useState({ roomId: '', tenantId: '', startDate: '2026-11-01', endDate: '2027-11-01', deposit: 3000000, monthlyRent: 3000000 });
  const [tenantForm, setTenantForm] = useState({ fullName: '', email: '', phone: '', password: '123456' });
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    const [rRes, cRes, tRes] = await Promise.all([
      axios.get(`${API}/rooms`),
      axios.get(`${API}/contracts`, authHeader()),
      axios.get(`${API}/users/tenants`, authHeader())
    ]);
    setRooms(rRes.data.data);
    setContracts(cRes.data.data);
    setTenants(tRes.data.data);
  };

  useEffect(() => { loadData(); }, []);

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/auth/register`, tenantForm);
      setMsg(`Đã thêm người thuê mới: ${tenantForm.fullName} (Mật khẩu: ${tenantForm.password})`);
      setTenantForm({ fullName: '', email: '', phone: '', password: '123456' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi thêm người thuê mới');
    }
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/contracts`, form, authHeader());
      setMsg(res.data.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi tạo hợp đồng');
    }
  };

  const handleTerminate = async (id) => {
    await axios.patch(`${API}/contracts/${id}/terminate`, {}, authHeader());
    loadData();
  };

  return (
    <div className="space-y-6 text-slate-800">
      {msg && <div className="bg-blue-50 border border-blue-200 text-blue-800 p-2.5 rounded text-sm">{msg}</div>}

      <div className="bg-white border border-slate-200 p-4 rounded">
        <h2 className="font-bold mb-3">Thêm hồ sơ Sinh viên thuê trọ mới (Cấp tài khoản tra cứu)</h2>
        <form onSubmit={handleCreateTenant} className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm items-end">
          <div>
            <label className="block text-xs mb-1">Họ và tên *</label>
            <input required placeholder="VD: Nguyễn Minh Tâm" value={tenantForm.fullName} onChange={(e) => setTenantForm({ ...tenantForm, fullName: e.target.value })} className="w-full border p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-xs mb-1">Email đăng nhập *</label>
            <input type="email" required placeholder="tam.nguyen@student.edu.vn" value={tenantForm.email} onChange={(e) => setTenantForm({ ...tenantForm, email: e.target.value })} className="w-full border p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-xs mb-1">Số điện thoại *</label>
            <input required placeholder="0912xxxxxx" value={tenantForm.phone} onChange={(e) => setTenantForm({ ...tenantForm, phone: e.target.value })} className="w-full border p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-xs mb-1">Mật khẩu cấp *</label>
            <input required value={tenantForm.password} onChange={(e) => setTenantForm({ ...tenantForm, password: e.target.value })} className="w-full border p-1.5 rounded" />
          </div>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 px-3 rounded font-medium">
            + Thêm người thuê
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 p-4 rounded">
        <h2 className="font-bold mb-3">Tạo Hợp đồng mới (Chỉ áp dụng cho phòng Trống)</h2>
        <form onSubmit={handleCreateContract} className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm items-end">
          <div>
            <label className="block text-xs mb-1">Chọn phòng</label>
            <select required value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })} className="w-full border p-1.5 rounded">
              <option value="">-- Chọn phòng --</option>
              {rooms.map((r) => <option key={r._id} value={r._id}>{r.roomNumber} ({r.status})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs mb-1">Người thuê</label>
            <select required value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })} className="w-full border p-1.5 rounded">
              <option value="">-- Chọn người thuê --</option>
              {tenants.map((t) => <option key={t._id} value={t._id}>{t.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs mb-1">Giá thuê/tháng</label>
            <input type="number" value={form.monthlyRent} onChange={(e) => setForm({ ...form, monthlyRent: Number(e.target.value) })} className="w-full border p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-xs mb-1">Tiền cọc</label>
            <input type="number" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: Number(e.target.value) })} className="w-full border p-1.5 rounded" />
          </div>
          <button type="submit" className="bg-blue-700 hover:bg-blue-800 text-white py-1.5 px-3 rounded font-medium">Ký hợp đồng</button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 p-4 rounded">
        <h2 className="font-bold mb-3">Danh sách Hợp đồng</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-slate-100"><th className="border p-2">Phòng</th><th className="border p-2">Người thuê</th><th className="border p-2">Giá thuê</th><th className="border p-2">Trạng thái</th><th className="border p-2">Thao tác</th></tr>
            </thead>
            <tbody>
              {contracts.map((c) => (
                <tr key={c._id}>
                  <td className="border p-2 font-bold">{c.roomId?.roomNumber}</td>
                  <td className="border p-2">{c.tenantId?.fullName} ({c.tenantId?.phone})</td>
                  <td className="border p-2">{c.monthlyRent.toLocaleString('vi-VN')} đ</td>
                  <td className="border p-2">{c.status}</td>
                  <td className="border p-2 text-center">
                    {c.status === 'Hiệu lực' && (
                      <button onClick={() => handleTerminate(c._id)} className="bg-red-600 text-white text-xs px-2.5 py-1 rounded">
                        Kết thúc HĐ
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// 3. TRANG NHẬP ĐIỆN NƯỚC HÀNG LOẠT & THU TIỀN HÓA ĐƠN
export const BulkUtilityPage = () => {
  const dispatch = useDispatch();
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const loadData = async () => {
    const [rRes, iRes] = await Promise.all([
      axios.get(`${API}/rooms`, { params: { status: 'Đang thuê' } }),
      axios.get(`${API}/invoices`, authHeader())
    ]);
    dispatch(initDraftRows(rRes.data.data));
    setInvoices(iRes.data.data);
  };

  useEffect(() => { loadData(); }, []);

  const markPaid = async (id) => {
    await axios.patch(`${API}/invoices/${id}/pay`, {}, authHeader());
    loadData();
  };

  return (
    <div className="space-y-6 text-slate-800">
      <h2 className="text-lg font-bold">Chốt chỉ số điện nước cuối tháng (Tất cả phòng đang thuê)</h2>
      <UtilityBulkTable />

      <div className="bg-white border border-slate-200 p-4 rounded">
        <h3 className="font-bold mb-3">Danh sách Hóa đơn đã phát hành</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-slate-100">
                <th className="border p-2">Phòng</th>
                <th className="border p-2">Kỳ</th>
                <th className="border p-2">Điện (Cũ → Mới)</th>
                <th className="border p-2">Nước (Cũ → Mới)</th>
                <th className="border p-2">Tổng tiền</th>
                <th className="border p-2">Phiếu báo &amp; QR</th>
                <th className="border p-2">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id}>
                  <td className="border p-2 font-bold">{inv.roomId?.roomNumber}</td>
                  <td className="border p-2">{inv.month}/{inv.year}</td>
                  <td className="border p-2">{inv.oldElectric} → {inv.newElectric}</td>
                  <td className="border p-2">{inv.oldWater} → {inv.newWater}</td>
                  <td className="border p-2 font-bold text-blue-700">{inv.totalAmount.toLocaleString('vi-VN')} đ</td>
                  <td className="border p-2 text-center">
                    <button
                      type="button"
                      onClick={() => setSelectedInvoice(inv)}
                      className="border border-blue-600 text-blue-700 hover:bg-blue-50 text-xs px-2.5 py-1 rounded font-medium"
                    >
                      Xem phiếu &amp; QR
                    </button>
                  </td>
                  <td className="border p-2">
                    {inv.isPaid ? (
                      <span className="text-emerald-700 font-semibold">✓ Đã thu tiền</span>
                    ) : (
                      <button onClick={() => markPaid(inv._id)} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-2.5 py-1 rounded">
                        Đánh dấu đã thu
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceDetailModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
};

// 4. QUẢN LÝ YÊU CẦU SỬA CHỮA & KHÁCH LIÊN HỆ
export const ManageRepairsPage = () => {
  const [repairs, setRepairs] = useState([]);

  const loadRepairs = async () => {
    const res = await axios.get(`${API}/repairs`, authHeader());
    setRepairs(res.data.data);
  };

  useEffect(() => { loadRepairs(); }, []);

  const changeStatus = async (id, status) => {
    await axios.patch(`${API}/repairs/${id}/status`, { status }, authHeader());
    loadRepairs();
  };

  const badgeStyle = (status) => {
    if (status === 'Xong') return 'bg-emerald-100 text-emerald-700';
    if (status === 'Đang xử lý') return 'bg-blue-100 text-blue-700';
    return 'bg-amber-100 text-amber-700';
  };

  return (
    <div className="bg-white border border-slate-200 p-4 rounded text-slate-800">
      <h2 className="font-bold mb-3">Yêu cầu sửa chữa từ sinh viên &amp; Khách hẹn xem phòng</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse whitespace-nowrap">
          <thead>
            <tr className="bg-slate-100"><th className="border p-2">Phòng</th><th className="border p-2">Loại</th><th className="border p-2">Tiêu đề &amp; Mô tả</th><th className="border p-2">Trạng thái</th><th className="border p-2">Cập nhật tiến độ</th></tr>
          </thead>
          <tbody>
            {repairs.map((r) => (
              <tr key={r._id}>
                <td className="border p-2 font-bold">{r.roomId?.roomNumber}</td>
                <td className="border p-2">{r.type === 'REPAIR' ? '🔧 Sửa chữa' : `📅 Khách hẹn (${r.guestPhone})`}</td>
                <td className="border p-2"><strong>{r.title}:</strong> {r.description}</td>
                <td className="border p-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded ${badgeStyle(r.status)}`}>
                    {r.status}
                  </span>
                </td>
                <td className="border p-2 space-x-1">
                  {['Mới', 'Đang xử lý', 'Xong'].map((st) => (
                    <button
                      key={st}
                      onClick={() => changeStatus(r._id, st)}
                      className={`border px-2 py-0.5 rounded text-xs ${r.status === st ? 'bg-blue-700 text-white border-blue-700' : 'hover:bg-slate-100'}`}
                    >
                      {st}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 5. CỔNG THÔNG TIN SINH VIÊN / NGƯỜI THUÊ
export const TenantPortalPage = () => {
  const [contracts, setContracts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const loadTenantData = async () => {
    const [cRes, iRes, rRes] = await Promise.all([
      axios.get(`${API}/contracts`, authHeader()),
      axios.get(`${API}/invoices`, authHeader()),
      axios.get(`${API}/repairs`, authHeader())
    ]);
    setContracts(cRes.data.data);
    setInvoices(iRes.data.data);
    setRepairs(rRes.data.data);
  };

  useEffect(() => { loadTenantData(); }, []);

  const submitRepair = async (e) => {
    e.preventDefault();
    if (!contracts[0]) return;
    await axios.post(`${API}/repairs`, { roomId: contracts[0].roomId._id, title, description }, authHeader());
    setTitle('');
    setDescription('');
    loadTenantData();
  };

  return (
    <div className="space-y-6 text-slate-800">
      <div className="bg-white border border-slate-200 p-4 rounded">
        <h2 className="font-bold mb-2">Hợp đồng thuê phòng của tôi</h2>
        {contracts.map((c) => (
          <div key={c._id} className="text-sm flex flex-wrap gap-4">
            <span>Phòng: <strong className="text-blue-700">{c.roomId?.roomNumber}</strong></span>
            <span>Giá thuê: <strong>{c.monthlyRent.toLocaleString('vi-VN')} đ/tháng</strong></span>
            <span>Trạng thái: <strong className="text-emerald-700">{c.status}</strong></span>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 p-4 rounded">
        <h2 className="font-bold mb-1">Hóa đơn hàng tháng &amp; Đối soát điện nước</h2>
        <p className="text-xs text-slate-500 mb-3">Bấm "Chi tiết &amp; VietQR" để xem ảnh chỉ số công tơ và quét mã thanh toán nhanh</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-slate-100">
                <th className="border p-2">Kỳ</th>
                <th className="border p-2">Tiền phòng</th>
                <th className="border p-2">Điện ({invoices[0]?.electricPrice?.toLocaleString('vi-VN') || '3.800'}đ/số)</th>
                <th className="border p-2">Nước ({invoices[0]?.waterPrice?.toLocaleString('vi-VN') || '25.000'}đ/m³)</th>
                <th className="border p-2">Dịch vụ</th>
                <th className="border p-2">Tổng cộng</th>
                <th className="border p-2">Trạng thái</th>
                <th className="border p-2">Thanh toán</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i._id}>
                  <td className="border p-2 font-semibold">{i.month}/{i.year}</td>
                  <td className="border p-2">{i.roomRent.toLocaleString('vi-VN')} đ</td>
                  <td className="border p-2">
                    {((i.newElectric - i.oldElectric) * i.electricPrice).toLocaleString('vi-VN')} đ
                    <span className="block text-[11px] text-slate-500">{i.oldElectric} → {i.newElectric} kWh</span>
                  </td>
                  <td className="border p-2">
                    {((i.newWater - i.oldWater) * i.waterPrice).toLocaleString('vi-VN')} đ
                    <span className="block text-[11px] text-slate-500">{i.oldWater} → {i.newWater} m³</span>
                  </td>
                  <td className="border p-2">{i.serviceFee.toLocaleString('vi-VN')} đ</td>
                  <td className="border p-2 font-bold text-red-600">{i.totalAmount.toLocaleString('vi-VN')} đ</td>
                  <td className="border p-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${i.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {i.isPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}
                    </span>
                  </td>
                  <td className="border p-2 text-center">
                    <button
                      type="button"
                      onClick={() => setSelectedInvoice(i)}
                      className="bg-blue-700 hover:bg-blue-800 text-white text-xs px-3 py-1.5 rounded font-medium"
                    >
                      Chi tiết &amp; VietQR
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 p-4 rounded">
        <h2 className="font-bold mb-2">Báo hỏng thiết bị / Gửi yêu cầu sửa chữa</h2>
        <form onSubmit={submitRepair} className="flex flex-wrap gap-2 mb-4 text-sm">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tiêu đề (VD: Rò rỉ vòi nước bồn rửa)" className="border p-1.5 rounded flex-1 min-w-[200px]" />
          <input required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Mô tả chi tiết tình trạng..." className="border p-1.5 rounded flex-2 min-w-[240px]" />
          <button type="submit" className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-1.5 rounded font-medium">Gửi yêu cầu</button>
        </form>
        <ul className="text-sm space-y-1.5">
          {repairs.map((r) => (
            <li key={r._id} className="border-b py-1.5 flex items-center justify-between">
              <span>🔧 <strong>{r.title}</strong> – {r.description}</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded ${r.status === 'Xong' ? 'bg-emerald-100 text-emerald-700' : r.status === 'Đang xử lý' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                {r.status}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <InvoiceDetailModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
};