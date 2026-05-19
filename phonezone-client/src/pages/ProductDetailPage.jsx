import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { ShoppingCart, Zap, CheckCircle, AlertCircle, ChevronRight } from 'lucide-react'
import { productApi } from '@/api/products'
import { cartApi } from '@/api/cart'
import { formatPrice } from '@/utils/format'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { toast } from 'sonner'
import ProductCard from '@/components/common/ProductCard'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const addItem = useCartStore(s => s.addItem)
  const [qty, setQty] = useState(1)
  const [activeTab, setActiveTab] = useState('desc')
  const [addingCart, setAddingCart] = useState(false)

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productApi.getById(id),
    select: res => res.data?.data
  })

  const { data: related } = useQuery({
    queryKey: ['related', product?.brand],
    queryFn: () => productApi.getAll({ brand: product?.brand, pageSize: 4 }),
    enabled: !!product?.brand,
    select: res => res.data?.data?.data?.filter(p => p.productID !== id) ?? []
  })

  if (isLoading) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
        <div className="aspect-square bg-gray-200 rounded-2xl" />
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-6 bg-gray-200 rounded w-1/2" />
          <div className="h-10 bg-gray-200 rounded w-1/3" />
        </div>
      </div>
    </div>
  )

  if (!product) return (
    <div className="text-center py-16">
      <div className="text-5xl mb-4">😕</div>
      <p className="text-gray-600">Sản phẩm không tồn tại</p>
      <Link to="/products" className="text-[#FF6600] hover:underline mt-2 inline-block">← Quay lại</Link>
    </div>
  )

  const price = product.salePrice ?? product.price
  const isCustomer = isAuthenticated && user?.role === 'Customer'

  const handleAddToCart = async () => {
    if (!isCustomer) { toast.error('Vui lòng đăng nhập để mua hàng'); return }
    try {
      setAddingCart(true)
      const res = await cartApi.addToCart({ productID: product.productID, quantity: qty })
      addItem(res.data.data)
      toast.success('Đã thêm vào giỏ hàng!')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Lỗi thêm vào giỏ hàng')
    } finally {
      setAddingCart(false)
    }
  }

  const handleBuyNow = async () => {
    if (!isCustomer) { navigate('/login'); return }
    await handleAddToCart()
    navigate('/cart')
  }

  return (
    <>
      <Helmet>
        <title>{product.name} | PhoneZone</title>
        <meta name="description" content={product.description?.slice(0, 160)} />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-[#FF6600]">Trang chủ</Link>
          <ChevronRight size={14} />
          <Link to="/products" className="hover:text-[#FF6600]">Điện thoại</Link>
          <ChevronRight size={14} />
          <Link to={`/products?brand=${product.brand}`} className="hover:text-[#FF6600]">{product.brand}</Link>
          <ChevronRight size={14} />
          <span className="text-gray-800 truncate max-w-40">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Image */}
          <div>
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm aspect-square">
              <img
                src={product.imageURL}
                alt={product.name}
                className="w-full h-full object-contain p-8"
                onError={e => { e.target.src = 'https://via.placeholder.com/600x600?text=PhoneZone' }}
              />
            </div>
          </div>

          {/* Info */}
          <div>
            <div className="flex gap-2 mb-2">
              <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">{product.brand}</span>
              {product.isFeatured && <span className="bg-orange-100 text-[#FF6600] text-xs px-2 py-1 rounded flex items-center gap-1"><Zap size={10} /> Hot</span>}
              {product.discountPercent > 0 && <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded">-{product.discountPercent}%</span>}
            </div>

            <h1 className="text-2xl font-bold text-gray-800 mb-3">{product.name}</h1>

            <div className="mb-4">
              <div className="text-3xl font-bold text-[#FF6600]">{formatPrice(price)}</div>
              {product.salePrice && (
                <div className="text-gray-400 line-through text-base">{formatPrice(product.price)}</div>
              )}
            </div>

            {/* Specs quick */}
            <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2">
              {product.color && <div className="flex justify-between text-sm"><span className="text-gray-500">Màu sắc</span><span className="font-medium">{product.color}</span></div>}
              {product.storage && <div className="flex justify-between text-sm"><span className="text-gray-500">Bộ nhớ</span><span className="font-medium">{product.storage}</span></div>}
              {product.ram && <div className="flex justify-between text-sm"><span className="text-gray-500">RAM</span><span className="font-medium">{product.ram}</span></div>}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-4">
              {product.stock > 0
                ? <><CheckCircle size={16} className="text-green-500" /><span className="text-green-600 text-sm">{product.stock > 10 ? 'Còn hàng' : `Chỉ còn ${product.stock} chiếc`}</span></>
                : <><AlertCircle size={16} className="text-red-500" /><span className="text-red-500 text-sm">Hết hàng</span></>
              }
            </div>

            {/* Quantity */}
            {product.stock > 0 && (
              <div className="flex items-center gap-3 mb-6">
                <span className="text-sm text-gray-600">Số lượng:</span>
                <div className="flex items-center border rounded-lg">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-gray-50 text-lg">-</button>
                  <span className="px-4 py-2 text-sm font-medium">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="px-3 py-2 hover:bg-gray-50 text-lg">+</button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={addingCart || product.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 border-2 border-[#FF6600] text-[#FF6600] py-3 rounded-xl font-medium hover:bg-orange-50 disabled:opacity-50"
              >
                <ShoppingCart size={18} />
                {addingCart ? 'Đang thêm...' : 'Thêm vào giỏ'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="flex-1 bg-[#FF6600] text-white py-3 rounded-xl font-medium hover:bg-[#e55a00] disabled:opacity-50"
              >
                Mua ngay
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-10">
          <div className="flex border-b">
            {[
              { key: 'desc', label: 'Mô tả' },
              { key: 'specs', label: 'Thông số kỹ thuật' }
            ].map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#FF6600] text-[#FF6600]' : 'border-transparent text-gray-600 hover:text-gray-800'}`}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="p-6">
            {activeTab === 'desc' ? (
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{product.description || 'Chưa có mô tả'}</p>
            ) : (
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ['Thương hiệu', product.brand],
                    ['Model', product.model],
                    ['Màu sắc', product.color],
                    ['Bộ nhớ trong', product.storage],
                    ['RAM', product.ram],
                  ].filter(([, v]) => v).map(([k, v]) => (
                    <tr key={k} className="border-b last:border-0">
                      <td className="py-3 text-gray-500 w-1/3">{k}</td>
                      <td className="py-3 font-medium text-gray-800">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Related */}
        {related?.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-4">Sản phẩm liên quan</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {related.slice(0, 4).map(p => <ProductCard key={p.productID} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
