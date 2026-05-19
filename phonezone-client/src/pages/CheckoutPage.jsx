import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { cartApi } from '@/api/cart'
import { orderApi } from '@/api/orders'
import { formatPrice } from '@/utils/format'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { toast } from 'sonner'

const schema = z.object({
  shippingName: z.string().min(2, 'Tên phải ít nhất 2 ký tự'),
  shippingPhone: z.string().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ'),
  shippingAddress: z.string().min(10, 'Địa chỉ phải ít nhất 10 ký tự'),
  paymentMethod: z.enum(['COD', 'VNPay']),
  note: z.string().optional()
})

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const clearItems = useCartStore(s => s.clearItems)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'Customer') navigate('/login')
  }, [isAuthenticated])

  const { data: cartItems } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
    select: res => res.data?.data ?? []
  })

  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { paymentMethod: 'COD' }
  })

  const paymentMethod = watch('paymentMethod')
  const items = cartItems ?? []
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)

  const checkoutMut = useMutation({
    mutationFn: orderApi.checkout,
    onSuccess: (res) => {
      const order = res.data?.data
      clearItems()
      toast.success('Đặt hàng thành công!')
      navigate(`/order-success/${order.orderID}`)
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Lỗi đặt hàng')
  })

  const onSubmit = (data) => {
    if (items.length === 0) { toast.error('Giỏ hàng trống'); return }
    checkoutMut.mutate(data)
  }

  return (
    <>
      <Helmet><title>Thanh toán | PhoneZone</title></Helmet>
      <div className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Thanh toán</h1>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="font-semibold text-gray-800 mb-4">Thông tin giao hàng</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Họ tên người nhận *</label>
                    <input {...register('shippingName')} className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600] ${errors.shippingName ? 'border-red-400' : ''}`} placeholder="Nguyễn Văn A" />
                    {errors.shippingName && <p className="text-red-500 text-xs mt-1">{errors.shippingName.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Số điện thoại *</label>
                    <input {...register('shippingPhone')} className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600] ${errors.shippingPhone ? 'border-red-400' : ''}`} placeholder="0901234567" />
                    {errors.shippingPhone && <p className="text-red-500 text-xs mt-1">{errors.shippingPhone.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Địa chỉ giao hàng *</label>
                    <textarea {...register('shippingAddress')} rows={3} className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600] resize-none ${errors.shippingAddress ? 'border-red-400' : ''}`} placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố" />
                    {errors.shippingAddress && <p className="text-red-500 text-xs mt-1">{errors.shippingAddress.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Ghi chú (tùy chọn)</label>
                    <input {...register('note')} className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF6600]" placeholder="Ghi chú cho đơn hàng..." />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="font-semibold text-gray-800 mb-4">Phương thức thanh toán</h2>
                <div className="space-y-3">
                  {[
                    { value: 'COD', label: '💵 Thanh toán khi nhận hàng (COD)', desc: 'Trả tiền mặt khi nhận hàng' },
                    { value: 'VNPay', label: '🏦 VNPay', desc: 'Thanh toán qua cổng VNPay (ATM, Internet Banking, QR Code)' }
                  ].map(opt => (
                    <label key={opt.value} className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer ${paymentMethod === opt.value ? 'border-[#FF6600] bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input {...register('paymentMethod')} type="radio" value={opt.value} className="mt-0.5 accent-[#FF6600]" />
                      <div>
                        <div className="font-medium text-sm">{opt.label}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Order summary */}
            <div>
              <div className="bg-white rounded-xl p-5 shadow-sm sticky top-24">
                <h3 className="font-semibold text-gray-800 mb-4">Đơn hàng ({items.length} sản phẩm)</h3>
                <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                  {items.map(item => (
                    <div key={item.cartID} className="flex items-center gap-3 text-sm">
                      <img src={item.productImage} alt={item.productName} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" onError={e => e.target.src='https://via.placeholder.com/48'} />
                      <div className="flex-1 min-w-0">
                        <p className="line-clamp-1 text-gray-800">{item.productName}</p>
                        <p className="text-gray-500">x{item.quantity}</p>
                      </div>
                      <div className="font-medium text-gray-800 flex-shrink-0">{formatPrice(item.price * item.quantity)}</div>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Tạm tính</span><span>{formatPrice(total)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Vận chuyển</span><span className="text-green-600">Miễn phí</span></div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t"><span>Tổng cộng</span><span className="text-[#FF6600]">{formatPrice(total)}</span></div>
                </div>
                <button type="submit" disabled={checkoutMut.isPending || items.length === 0} className="w-full mt-4 bg-[#FF6600] text-white py-3 rounded-xl font-medium hover:bg-[#e55a00] disabled:opacity-60">
                  {checkoutMut.isPending ? 'Đang xử lý...' : 'Đặt hàng'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  )
}
