import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Helmet } from 'react-helmet-async'
import { Eye, EyeOff } from 'lucide-react'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/authStore'
import { toast } from 'sonner'

const emailField = z.string().min(1, 'Vui lòng nhập email').refine(
  v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  'Email không hợp lệ'
)

const loginSchema = z.object({
  email: emailField,
  password: z.string().min(6, 'Mật khẩu ít nhất 6 ký tự')
})

const registerSchema = z.object({
  fullName: z.string().min(2, 'Tên ít nhất 2 ký tự'),
  phone: z.string().refine(v => /^0\d{9}$/.test(v), 'Số điện thoại không hợp lệ'),
  email: emailField,
  password: z.string().min(8, 'Mật khẩu ít nhất 8 ký tự'),
  address: z.string().optional()
})

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const setAuth = useAuthStore(s => s.setAuth)
  const [isRegister, setIsRegister] = useState(false)
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const from = location.state?.from ?? '/'

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema)
  })

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      let res
      if (isRegister) {
        res = await authApi.register(data)
        toast.success('Đăng ký thành công!')
      } else {
        res = await authApi.login(data)
        toast.success('Đăng nhập thành công!')
      }
      setAuth(res.data.data)
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Đã xảy ra lỗi')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet><title>{isRegister ? 'Đăng ký' : 'Đăng nhập'} | PhoneZone</title></Helmet>
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl shadow-sm p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 mb-3">
              <div className="bg-[#FF6600] text-white font-bold text-xl px-2 py-1 rounded">PZ</div>
              <span className="font-bold text-xl text-gray-800">PhoneZone</span>
            </div>
            <h1 className="text-xl font-bold text-gray-800">{isRegister ? 'Tạo tài khoản mới' : 'Chào mừng trở lại!'}</h1>
          </div>

          {/* Tabs */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            <button onClick={() => { setIsRegister(false); reset() }} className={`flex-1 py-2 text-sm rounded-md font-medium transition-all ${!isRegister ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500'}`}>Đăng nhập</button>
            <button onClick={() => { setIsRegister(true); reset() }} className={`flex-1 py-2 text-sm rounded-md font-medium transition-all ${isRegister ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500'}`}>Đăng ký</button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Họ tên *</label>
                  <input {...register('fullName')} className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600] ${errors.fullName ? 'border-red-400' : ''}`} placeholder="Nguyễn Văn A" />
                  {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Số điện thoại *</label>
                  <input {...register('phone')} className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600] ${errors.phone ? 'border-red-400' : ''}`} placeholder="0901234567" />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
                </div>
              </>
            )}

            <div>
              <label className="block text-sm text-gray-600 mb-1">Email *</label>
              <input {...register('email')} type="email" className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600] ${errors.email ? 'border-red-400' : ''}`} placeholder="email@example.com" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Mật khẩu *</label>
              <div className="relative">
                <input {...register('password')} type={showPwd ? 'text' : 'password'} className={`w-full border rounded-lg px-3 py-2.5 pr-10 text-sm outline-none focus:border-[#FF6600] ${errors.password ? 'border-red-400' : ''}`} placeholder="••••••••" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            {isRegister && (
              <div>
                <label className="block text-sm text-gray-600 mb-1">Địa chỉ</label>
                <input {...register('address')} className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600]" placeholder="Địa chỉ của bạn (tùy chọn)" />
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full bg-[#FF6600] text-white py-3 rounded-xl font-medium hover:bg-[#e55a00] disabled:opacity-60 mt-2">
              {loading ? 'Đang xử lý...' : (isRegister ? 'Đăng ký' : 'Đăng nhập')}
            </button>
          </form>

          <div className="text-center mt-4">
            <p className="text-sm text-gray-500">
              Bạn là nhân viên? <Link to="/admin/login" className="text-[#FF6600] hover:underline">Đăng nhập tại đây</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
