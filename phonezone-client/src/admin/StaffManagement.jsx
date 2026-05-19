import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { Plus, X } from 'lucide-react'
import { adminApi } from '@/api/admin'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { useAuthStore } from '@/store/authStore'

const ROLES = ['Staff', 'Admin']
const EMPTY_FORM = { username: '', fullName: '', password: '', role: 'Staff' }

export default function StaffManagement() {
  const qc = useQueryClient()
  const { user: currentUser } = useAuthStore()
  const [modalOpen, setModalOpen] = useState(false)
  const { register, handleSubmit, reset } = useForm({ defaultValues: EMPTY_FORM })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-staff'],
    queryFn: () => adminApi.getStaff(),
    select: res => res.data?.data
  })

  const createMut = useMutation({
    mutationFn: adminApi.createStaff,
    onSuccess: () => {
      toast.success('Tạo nhân viên thành công!')
      qc.invalidateQueries({ queryKey: ['admin-staff'] })
      setModalOpen(false)
      reset(EMPTY_FORM)
    },
    onError: err => toast.error(err.response?.data?.message ?? 'Lỗi')
  })

  const changeRoleMut = useMutation({
    mutationFn: ({ id, role }) => adminApi.changeStaffRole(id, role),
    onSuccess: () => { toast.success('Cập nhật vai trò thành công'); qc.invalidateQueries({ queryKey: ['admin-staff'] }) },
    onError: err => toast.error(err.response?.data?.message ?? 'Lỗi')
  })

  const isAdmin = currentUser?.role === 'Admin'

  return (
    <>
      <Helmet><title>Quản lý nhân viên | PhoneZone Admin</title></Helmet>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">Nhân viên</h2>
          {isAdmin && (
            <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 bg-[#FF6600] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#e55a00]">
              <Plus size={16} /> Thêm nhân viên
            </button>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 border-b">
              <tr>
                <th className="text-left px-4 py-3">Tên nhân viên</th>
                <th className="text-left px-4 py-3">Tên đăng nhập</th>
                <th className="text-center px-4 py-3">Vai trò</th>
                <th className="text-left px-4 py-3">Ngày tạo</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}><td colSpan={4} className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
                ))
              ) : data?.map(s => (
                <tr key={s.staffID} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{s.fullName}</td>
                  <td className="px-4 py-3 font-mono text-gray-600">{s.username}</td>
                  <td className="px-4 py-3 text-center">
                    {isAdmin ? (
                      <select
                        value={s.role}
                        onChange={e => changeRoleMut.mutate({ id: s.staffID, role: e.target.value })}
                        className="border rounded-lg px-2 py-1 text-xs outline-none focus:border-[#FF6600]"
                      >
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    ) : (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${s.role === 'Admin' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                        {s.role}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{s.createdDate ? new Date(s.createdDate).toLocaleDateString('vi-VN') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="font-semibold text-gray-800">Thêm nhân viên</h3>
              <button onClick={() => setModalOpen(false)}><X size={20} className="text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit(d => createMut.mutate(d))} className="p-6 space-y-4">
              {[['Họ tên *', 'fullName', 'text'], ['Tên đăng nhập *', 'username', 'text'], ['Mật khẩu *', 'password', 'password']].map(([label, key, type]) => (
                <div key={key}>
                  <label className="block text-sm text-gray-600 mb-1">{label}</label>
                  <input type={type} {...register(key)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF6600]" />
                </div>
              ))}
              <div>
                <label className="block text-sm text-gray-600 mb-1">Vai trò</label>
                <select {...register('role')} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF6600]">
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Hủy</button>
                <button type="submit" disabled={createMut.isPending} className="px-5 py-2 bg-[#FF6600] text-white rounded-lg text-sm font-medium hover:bg-[#e55a00] disabled:opacity-60">
                  {createMut.isPending ? 'Đang tạo...' : 'Tạo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
