import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { User, Package, Lock } from 'lucide-react'
import { orderApi } from '@/api/orders'
import { formatPrice, formatDateTime, getStatusLabel, getStatusColor } from '@/utils/format'
import { useAuthStore } from '@/store/authStore'
import { toast } from 'sonner'
import api from '@/api/axios'

const TABS = [
  { key: 'orders', label: 'Đơn hàng của tôi', icon: Package },
  { key: 'profile', label: 'Thông tin cá nhân', icon: User },
  { key: 'password', label: 'Đổi mật khẩu', icon: Lock },
]

export default function AccountPage() {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const [tab, setTab] = useState('orders')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
  }, [isAuthenticated])

  const { data: orders } = useQuery({
    queryKey: ['my-orders', statusFilter],
    queryFn: () => orderApi.getMyOrders({ status: statusFilter || undefined }),
    select: res => res.data?.data?.data ?? [],
    enabled: isAuthenticated
  })

  const cancelMut = useMutation({
    mutationFn: orderApi.cancel,
    onSuccess: () => { toast.success('Đã hủy đơn hàng'); },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Lỗi hủy đơn')
  })

  return (
    <>
      <Helmet><title>Tài khoản | PhoneZone</title></Helmet>
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-[#FF6600] rounded-full flex items-center justify-center text-white font-bold text-xl">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{user?.name}</h1>
            <p className="text-sm text-gray-500">Thành viên PhoneZone</p>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-48 flex-shrink-0 hidden md:block">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              {TABS.map(t => {
                const Icon = t.icon
                return (
                  <button key={t.key} onClick={() => setTab(t.key)} className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left border-l-2 transition-colors ${tab === t.key ? 'border-[#FF6600] bg-orange-50 text-[#FF6600] font-medium' : 'border-transparent text-gray-600 hover:bg-gray-50'}`}>
                    <Icon size={16} /> {t.label}
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {tab === 'orders' && (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b flex items-center justify-between">
                  <h2 className="font-semibold text-gray-800">Lịch sử đơn hàng</h2>
                  <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border rounded-lg px-2 py-1">
                    <option value="">Tất cả</option>
                    <option value="Pending">Chờ xác nhận</option>
                    <option value="Confirmed">Đã xác nhận</option>
                    <option value="Shipping">Đang giao</option>
                    <option value="Delivered">Đã giao</option>
                    <option value="Cancelled">Đã hủy</option>
                  </select>
                </div>
                {!orders?.length ? (
                  <div className="text-center py-12 text-gray-500">
                    <Package size={48} className="mx-auto text-gray-300 mb-3" />
                    <p>Chưa có đơn hàng nào</p>
                  </div>
                ) : (
                  <div className="divide-y">
                    {orders.map(order => (
                      <div key={order.orderID} className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="text-sm">
                            <span className="text-gray-500">Mã đơn: </span>
                            <span className="font-mono font-medium">{order.orderID.slice(0, 8).toUpperCase()}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(order.status)}`}>{getStatusLabel(order.status)}</span>
                            {order.status === 'Pending' && (
                              <button onClick={() => cancelMut.mutate(order.orderID)} className="text-xs text-red-500 hover:underline">Hủy đơn</button>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mb-2">{formatDateTime(order.orderDate)}</p>
                        <div className="space-y-1">
                          {order.orderDetails?.slice(0, 2).map(d => (
                            <div key={d.orderDetailID} className="flex justify-between text-sm">
                              <span className="text-gray-700 truncate">{d.productName} × {d.quantity}</span>
                              <span className="text-gray-800 ml-2">{formatPrice(d.price * d.quantity)}</span>
                            </div>
                          ))}
                          {order.orderDetails?.length > 2 && <p className="text-xs text-gray-400">+{order.orderDetails.length - 2} sản phẩm khác</p>}
                        </div>
                        <div className="flex justify-between items-center mt-2 pt-2 border-t">
                          <span className="text-sm text-gray-500">{order.paymentMethod}</span>
                          <span className="font-bold text-[#FF6600]">{formatPrice(order.totalAmount)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'profile' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="font-semibold text-gray-800 mb-4">Thông tin cá nhân</h2>
                <ProfileForm />
              </div>
            )}

            {tab === 'password' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="font-semibold text-gray-800 mb-4">Đổi mật khẩu</h2>
                <ChangePasswordForm />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

function ProfileForm() {
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: () => api.get('/customers/profile'),
    select: res => res.data?.data
  })
  const [form, setForm] = useState({ fullName: '', phone: '', address: '' })
  useEffect(() => { if (profile) setForm({ fullName: profile.fullName, phone: profile.phone, address: profile.address ?? '' }) }, [profile])
  const mut = useMutation({
    mutationFn: (data) => api.put('/customers/profile', data),
    onSuccess: () => toast.success('Cập nhật thành công!'),
    onError: (err) => toast.error(err.response?.data?.message ?? 'Lỗi')
  })
  return (
    <form onSubmit={e => { e.preventDefault(); mut.mutate(form) }} className="space-y-4 max-w-md">
      {[['Họ tên', 'fullName', 'text'], ['Số điện thoại', 'phone', 'text'], ['Địa chỉ', 'address', 'text']].map(([label, key, type]) => (
        <div key={key}>
          <label className="block text-sm text-gray-600 mb-1">{label}</label>
          <input type={type} value={form[key]} onChange={e => setForm(f => ({...f, [key]: e.target.value}))} className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600]" />
        </div>
      ))}
      <button type="submit" disabled={mut.isPending} className="bg-[#FF6600] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#e55a00] disabled:opacity-60">{mut.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
    </form>
  )
}

function ChangePasswordForm() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const mut = useMutation({
    mutationFn: (data) => api.put('/customers/change-password', data),
    onSuccess: () => { toast.success('Đổi mật khẩu thành công!'); setForm({ currentPassword: '', newPassword: '', confirmPassword: '' }) },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Lỗi')
  })
  return (
    <form onSubmit={e => { e.preventDefault(); mut.mutate(form) }} className="space-y-4 max-w-md">
      {[['Mật khẩu hiện tại', 'currentPassword'], ['Mật khẩu mới', 'newPassword'], ['Xác nhận mật khẩu', 'confirmPassword']].map(([label, key]) => (
        <div key={key}>
          <label className="block text-sm text-gray-600 mb-1">{label}</label>
          <input type="password" value={form[key]} onChange={e => setForm(f => ({...f, [key]: e.target.value}))} className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600]" />
        </div>
      ))}
      <button type="submit" disabled={mut.isPending} className="bg-[#FF6600] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#e55a00] disabled:opacity-60">{mut.isPending ? 'Đang đổi...' : 'Đổi mật khẩu'}</button>
    </form>
  )
}
