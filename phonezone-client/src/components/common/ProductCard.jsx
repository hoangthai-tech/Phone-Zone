import { Link } from 'react-router-dom'
import { ShoppingCart, Zap } from 'lucide-react'
import { formatPrice } from '@/utils/format'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { cartApi } from '@/api/cart'
import { toast } from 'sonner'
import { useState } from 'react'

export default function ProductCard({ product }) {
  const { isAuthenticated, user } = useAuthStore()
  const addItem = useCartStore(s => s.addItem)
  const itemCount = useCartStore(s => s.itemCount)
  const [loading, setLoading] = useState(false)

  const handleAddToCart = async (e) => {
    e.preventDefault()
    if (!isAuthenticated || user?.role !== 'Customer') {
      toast.error('Vui lòng đăng nhập để mua hàng')
      return
    }
    if (product.stock === 0) return
    try {
      setLoading(true)
      const res = await cartApi.addToCart({ productID: product.productID, quantity: 1 })
      addItem(res.data.data)
      toast.success('Đã thêm vào giỏ hàng!')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Có lỗi xảy ra')
    } finally {
      setLoading(false)
    }
  }

  const price = product.salePrice ?? product.price
  const discount = product.discountPercent

  return (
    <Link to={`/products/${product.productID}`} className="product-card bg-white rounded-xl overflow-hidden block shadow-sm hover:shadow-md">
      {/* Image */}
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        <img
          src={product.imageURL}
          alt={product.name}
          className="w-full h-full object-cover lazy"
          loading="lazy"
          onError={e => { e.target.src = 'https://via.placeholder.com/300x300?text=PhoneZone' }}
        />
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isFeatured && (
            <span className="bg-[#FF6600] text-white text-xs px-2 py-0.5 rounded font-medium flex items-center gap-1">
              <Zap size={10} /> Hot
            </span>
          )}
          {discount > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded font-medium">
              -{discount}%
            </span>
          )}
        </div>
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-800 text-sm font-medium px-3 py-1 rounded">Hết hàng</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-xs text-gray-500 mb-1">{product.brand}</p>
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 leading-snug">{product.name}</h3>

        <div className="flex items-center justify-between mt-auto">
          <div>
            <div className="text-[#FF6600] font-bold text-base">{formatPrice(price)}</div>
            {product.salePrice && (
              <div className="text-gray-400 text-xs line-through">{formatPrice(product.price)}</div>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={loading || product.stock === 0}
            className="bg-[#FF6600] text-white p-2 rounded-lg hover:bg-[#e55a00] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart size={16} />
          </button>
        </div>

        {/* Stock warning */}
        {product.stock > 0 && product.stock <= 5 && (
          <p className="text-red-500 text-xs mt-1">Chỉ còn {product.stock} sản phẩm</p>
        )}
      </div>
    </Link>
  )
}
