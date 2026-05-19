import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { adminApi } from '@/api/admin'
import { formatPrice, formatDateTime } from '@/utils/format'
import { toast } from 'sonner'
import { ChevronDown } from 'lucide-react'

const STATUSES = ['Pending', 'Confirmed', 'Shipping', 'Delivered', 'Cancelled']
const STATUS_LABELS = { Pending: 'Chờ xác nhận', Confirmed: 'Đã xác nhận', Shipping: 'Đang giao', Delivered: 'Đã giao', Cancelled: 'Đã hủy' }
const STATUS_COLORS = {
  Pending: 'bg-yellow-100 text-yellow-700',
  Confirmed: 'bg-blue-100 text-blue-700',
  Shipping: 'bg-purple-100 text-purple-700',
  Delivered: 'bg-green-100 text-green-700',
  Cancelled: 'bg-red-100 text-red-700',
}

export default function OrderManagement() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', statusFilter, page],
    queryFn: () => adminApi.getOrders({ status: statusFilter || undefined, pageIndex: page, pageSize: 15 }),
    select: res => res.data?.data
  })

  const updateStatusMut = useMutation({
    mutationFn: ({ id, status }) => adminApi.updateOrderStatus(id, status),
    onSuccess: () => { toast.success('Cập nhật trạng thái thành công'); qc.invalidateQueries({ queryKey: ['admin-orders'] }) },
    onError: err => toast.error(err.response?.data?.message ?? 'Lỗi')
  })

  return (
    <>
      <Helmet><title>Quản lý đơn hàng | PhoneZone Admin</title></Helmet>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">Đơn hàng</h2>
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
            className="border rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF6600]"
          >
            <option value="">Tất cả trạng thái</option>
            {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 border-b">
                <tr>
                  <th className="text-left px-4 py-3">Mã đơn</th>
                  <th className="text-left px-4 py-3">Khách hàng</th>
                  <th className="text-left px-4 py-3">Ngày đặt</th>
                  <th className="text-left px-4 py-3">Thanh toán</th>
                  <th className="text-right px-4 py-3">Tổng tiền</th>
                  <th className="text-center px-4 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
                  ))
                ) : data?.data?.map(o => (
                  <tr key={o.orderID} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs">{o.orderID.slice(0, 8).toUpperCase()}</td>
                    <td className="px-4 py-3">
                      <div>{o.customerName}</div>
                      <div className="text-xs text-gray-400">{o.shippingPhone}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{formatDateTime(o.orderDate)}</td>
                    <td className="px-4 py-3 text-gray-600">{o.paymentMethod}</td>
                    <td className="px-4 py-3 text-right font-medium text-[#FF6600]">{formatPrice(o.totalAmount)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center">
                        <div className="relative">
                          <select
                            value={o.status}
                            onChange={e => updateStatusMut.mutate({ id: o.orderID, status: e.target.value })}
                            className={`text-xs px-2 py-1 rounded-full border-0 outline-none cursor-pointer appearance-none pr-6 font-medium ${STATUS_COLORS[o.status] ?? 'bg-gray-100 text-gray-600'}`}
                          >
                            {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                          </select>
                          <ChevronDown size={12} className="absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data?.totalPages > 1 && (
            <div className="px-4 py-3 border-t flex items-center justify-between">
              <span className="text-sm text-gray-500">Tổng: {data.totalCount} đơn hàng</span>
              <div className="flex gap-1">
                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded text-sm ${page === p ? 'bg-[#FF6600] text-white' : 'hover:bg-gray-100 text-gray-600'}`}>{p}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
