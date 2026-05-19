import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { CheckCircle, Package } from 'lucide-react'
import { orderApi } from '@/api/orders'
import { formatPrice, formatDateTime, getStatusLabel } from '@/utils/format'

export default function OrderSuccessPage() {
  const { id } = useParams()

  const { data: order } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.getById(id),
    select: res => res.data?.data
  })

  return (
    <>
      <Helmet><title>Đặt hàng thành công | PhoneZone</title></Helmet>
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
              <CheckCircle size={40} className="text-green-500" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 mb-2">Đặt hàng thành công!</h1>
          <p className="text-gray-500 mb-6">Cảm ơn bạn đã mua hàng tại PhoneZone. Chúng tôi sẽ liên hệ xác nhận sớm nhất.</p>

          {order && (
            <div className="bg-gray-50 rounded-xl p-5 text-left mb-6">
              <div className="flex justify-between text-sm mb-3">
                <span className="text-gray-500">Mã đơn hàng</span>
                <span className="font-mono font-medium text-gray-800">{order.orderID.slice(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between text-sm mb-3">
                <span className="text-gray-500">Ngày đặt</span>
                <span className="text-gray-800">{formatDateTime(order.orderDate)}</span>
              </div>
              <div className="flex justify-between text-sm mb-3">
                <span className="text-gray-500">Phương thức thanh toán</span>
                <span className="text-gray-800">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-sm mb-4">
                <span className="text-gray-500">Trạng thái</span>
                <span className="text-[#FF6600] font-medium">{getStatusLabel(order.status)}</span>
              </div>

              <div className="border-t pt-4 space-y-2">
                {order.orderDetails?.map(d => (
                  <div key={d.orderDetailID} className="flex justify-between text-sm">
                    <span className="text-gray-700">{d.productName} × {d.quantity}</span>
                    <span className="font-medium">{formatPrice(d.price * d.quantity)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold pt-2 border-t">
                  <span>Tổng cộng</span>
                  <span className="text-[#FF6600]">{formatPrice(order.totalAmount)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 justify-center">
            <Link to="/account" className="flex items-center gap-2 border border-[#FF6600] text-[#FF6600] px-5 py-2.5 rounded-xl font-medium hover:bg-orange-50">
              <Package size={18} /> Theo dõi đơn hàng
            </Link>
            <Link to="/products" className="bg-[#FF6600] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#e55a00]">
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
