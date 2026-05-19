import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { Search } from 'lucide-react'
import { adminApi } from '@/api/admin'
import { formatDateTime } from '@/utils/format'

export default function CustomerManagement() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search, page],
    queryFn: () => adminApi.getCustomers({ search: search || undefined, page, pageSize: 15 }),
    select: res => res.data?.data
  })

  return (
    <>
      <Helmet><title>Quản lý khách hàng | PhoneZone Admin</title></Helmet>
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Khách hàng</h2>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="relative max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Tìm theo tên, email..."
              className="pl-9 pr-3 py-2 border rounded-lg text-sm w-full outline-none focus:border-[#FF6600]"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 border-b">
                <tr>
                  <th className="text-left px-4 py-3">Họ tên</th>
                  <th className="text-left px-4 py-3">Email</th>
                  <th className="text-left px-4 py-3">Số điện thoại</th>
                  <th className="text-left px-4 py-3">Địa chỉ</th>
                  <th className="text-left px-4 py-3">Ngày đăng ký</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}><td colSpan={5} className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
                  ))
                ) : data?.data?.map(c => (
                  <tr key={c.customerID} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{c.fullName}</td>
                    <td className="px-4 py-3 text-gray-600">{c.email}</td>
                    <td className="px-4 py-3 text-gray-600">{c.phone}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{c.address ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{formatDateTime(c.registerDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data?.totalPages > 1 && (
            <div className="px-4 py-3 border-t flex items-center justify-between">
              <span className="text-sm text-gray-500">Tổng: {data.totalCount} khách hàng</span>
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
