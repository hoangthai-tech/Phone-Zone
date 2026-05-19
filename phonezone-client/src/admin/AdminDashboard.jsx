import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { ShoppingCart, Users, Package, TrendingUp } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { adminApi } from '@/api/admin'
import { formatPrice } from '@/utils/format'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  )
}

const STATUS_COLORS = {
  Pending: 'bg-yellow-100 text-yellow-700',
  Confirmed: 'bg-blue-100 text-blue-700',
  Shipping: 'bg-purple-100 text-purple-700',
  Delivered: 'bg-green-100 text-green-700',
  Cancelled: 'bg-red-100 text-red-700',
}
const STATUS_LABELS = { Pending: 'Chờ xác nhận', Confirmed: 'Đã xác nhận', Shipping: 'Đang giao', Delivered: 'Đã giao', Cancelled: 'Đã hủy' }

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboard(),
    select: res => res.data?.data
  })

  if (isLoading) return <div className="text-center py-20 text-gray-400">Đang tải...</div>

  return (
    <>
      <Helmet><title>Dashboard | PhoneZone Admin</title></Helmet>
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-800">Tổng quan</h2>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard icon={TrendingUp} label="Doanh thu hôm nay" value={formatPrice(stats?.todayRevenue ?? 0)} color="bg-[#FF6600]" />
          <StatCard icon={ShoppingCart} label="Đơn hàng hôm nay" value={stats?.todayOrders ?? 0} color="bg-blue-500" />
          <StatCard icon={Package} label="Tổng sản phẩm" value={stats?.totalProducts ?? 0} color="bg-green-500" />
          <StatCard icon={Users} label="KH mới tháng này" value={stats?.newCustomersThisMonth ?? 0} color="bg-purple-500" />
        </div>

        {/* Revenue chart */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Doanh thu 7 ngày qua</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats?.revenueChart ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={v => `${(v / 1e6).toFixed(0)}M`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => formatPrice(v)} />
              <Line type="monotone" dataKey="revenue" stroke="#FF6600" strokeWidth={2} dot={{ fill: '#FF6600' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Recent orders */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b">
            <h3 className="font-semibold text-gray-800">Đơn hàng gần đây</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-5 py-3">Mã đơn</th>
                  <th className="text-left px-5 py-3">Khách hàng</th>
                  <th className="text-left px-5 py-3">Trạng thái</th>
                  <th className="text-right px-5 py-3">Tổng tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {stats?.recentOrders?.map(o => (
                  <tr key={o.orderID} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-mono">{o.orderID.slice(0, 8).toUpperCase()}</td>
                    <td className="px-5 py-3">{o.customerName}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[o.status] ?? 'bg-gray-100 text-gray-600'}`}>
                        {STATUS_LABELS[o.status] ?? o.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-medium text-[#FF6600]">{formatPrice(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
