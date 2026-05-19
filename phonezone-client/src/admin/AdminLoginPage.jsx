import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Helmet } from 'react-helmet-async'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/authStore'
import { toast } from 'sonner'
import { useState } from 'react'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore(s => s.setAuth)
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit } = useForm()

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      const res = await authApi.staffLogin(data)
      setAuth(res.data.data)
      toast.success('Đăng nhập thành công!')
      navigate('/admin')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Tên đăng nhập hoặc mật khẩu sai')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet><title>Đăng nhập quản trị | PhoneZone</title></Helmet>
      <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="bg-[#FF6600] text-white font-bold text-2xl px-3 py-2 rounded-xl inline-block mb-3">PZ</div>
            <h1 className="text-xl font-bold text-gray-800">Quản trị PhoneZone</h1>
            <p className="text-sm text-gray-500 mt-1">Đăng nhập tài khoản nhân viên</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Tên đăng nhập</label>
              <input {...register('username')} className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600]" placeholder="admin" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Mật khẩu</label>
              <input {...register('password')} type="password" className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600]" placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-[#FF6600] text-white py-3 rounded-xl font-medium hover:bg-[#e55a00] disabled:opacity-60">
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>
          <p className="text-center text-xs text-gray-400 mt-4">Tài khoản mặc định: admin@gmail.com / admin.@1</p>
        </div>
      </div>
    </>
  )
}
