import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { Trash2, ShoppingBag, Plus, Minus } from 'lucide-react'
import { cartApi } from '@/api/cart'
import { formatPrice } from '@/utils/format'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { toast } from 'sonner'

export default function CartPage() {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const { setItems, removeItem: removeFromStore, items: storeItems } = useCartStore()
  const qc = useQueryClient()

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'Customer') navigate('/login')
  }, [isAuthenticated])

  const { data: cartItems, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
    select: res => res.data?.data ?? [],
    enabled: isAuthenticated && user?.role === 'Customer',
    onSuccess: (items) => setItems(items)
  })

  const updateMut = useMutation({
    mutationFn: ({ cartId, qty }) => cartApi.updateCart(cartId, { quantity: qty }),
    onSuccess: () => qc.invalidateQueries(['cart']),
    onError: (err) => toast.error(err.response?.data?.message ?? 'Lỗi cập nhật')
  })

  const removeMut = useMutation({
    mutationFn: (cartId) => cartApi.removeItem(cartId),
    onSuccess: (_, cartId) => { removeFromStore(cartId); qc.invalidateQueries(['cart']); toast.success('Đã xóa khỏi giỏ hàng') },
    onError: () => toast.error('Lỗi xóa sản phẩm')
  })

  const clearMut = useMutation({
    mutationFn: cartApi.clearCart,
    onSuccess: () => { setItems([]); qc.invalidateQueries(['cart']); toast.success('Đã xóa toàn bộ giỏ hàng') }
  })

  const items = cartItems ?? []
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)

  if (isLoading) return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse space-y-4">
      {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-200 rounded-xl" />)}
    </div>
  )

  return (
    <>
      <Helmet><title>Giỏ hàng | PhoneZone</title></Helmet>
      <div className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Giỏ hàng ({items.length} sản phẩm)</h1>

        {items.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
            <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">Giỏ hàng trống</h3>
            <p className="text-gray-500 mb-6">Hãy thêm sản phẩm vào giỏ hàng của bạn</p>
            <Link to="/products" className="bg-[#FF6600] text-white px-6 py-3 rounded-xl font-medium hover:bg-[#e55a00] inline-block">Mua sắm ngay</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Items */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-500">{items.length} sản phẩm</span>
                <button onClick={() => clearMut.mutate()} className="text-sm text-red-500 hover:underline">Xóa tất cả</button>
              </div>
              {items.map(item => (
                <div key={item.cartID} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-4">
                  <img src={item.productImage} alt={item.productName} className="w-20 h-20 object-cover rounded-lg flex-shrink-0" onError={e => e.target.src='https://via.placeholder.com/80x80'} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500">{item.brand}</p>
                    <Link to={`/products/${item.productID}`} className="font-medium text-gray-800 hover:text-[#FF6600] text-sm line-clamp-2">{item.productName}</Link>
                    <div className="text-[#FF6600] font-bold mt-1">{formatPrice(item.price)}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => item.quantity > 1 && updateMut.mutate({ cartId: item.cartID, qty: item.quantity - 1 })} className="w-7 h-7 border rounded flex items-center justify-center hover:border-[#FF6600] hover:text-[#FF6600]"><Minus size={12} /></button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button onClick={() => item.quantity < item.stock && updateMut.mutate({ cartId: item.cartID, qty: item.quantity + 1 })} className="w-7 h-7 border rounded flex items-center justify-center hover:border-[#FF6600] hover:text-[#FF6600]"><Plus size={12} /></button>
                  </div>
                  <div className="text-sm font-bold text-gray-800 w-24 text-right flex-shrink-0">{formatPrice(item.price * item.quantity)}</div>
                  <button onClick={() => removeMut.mutate(item.cartID)} className="text-gray-400 hover:text-red-500 flex-shrink-0 p-1"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div>
              <div className="bg-white rounded-xl p-5 shadow-sm sticky top-24">
                <h3 className="font-semibold text-gray-800 mb-4">Tóm tắt đơn hàng</h3>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between"><span className="text-gray-500">Tạm tính</span><span>{formatPrice(total)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Phí vận chuyển</span><span className="text-green-600">Miễn phí</span></div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t"><span>Tổng cộng</span><span className="text-[#FF6600]">{formatPrice(total)}</span></div>
                </div>
                <button onClick={() => navigate('/checkout')} className="w-full bg-[#FF6600] text-white py-3 rounded-xl font-medium hover:bg-[#e55a00]">
                  Tiến hành thanh toán
                </button>
                <Link to="/products" className="block text-center text-sm text-gray-500 hover:text-[#FF6600] mt-3">← Tiếp tục mua sắm</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
