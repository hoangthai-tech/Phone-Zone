import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Zap, Star, TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import ProductCard from '@/components/common/ProductCard'
import ProductCardSkeleton from '@/components/common/ProductCardSkeleton'
import { productApi } from '@/api/products'
import { formatPrice } from '@/utils/format'

const BANNERS = [
  { id: 1, bg: 'from-orange-500 to-red-600', title: 'iPhone 15 Pro Max', sub: 'Chip A17 Pro | Camera 48MP | USB-C', price: 'Từ 32.990.000đ', brand: 'Apple' },
  { id: 2, bg: 'from-blue-600 to-blue-800', title: 'Samsung Galaxy S24 Ultra', sub: 'Snapdragon 8 Gen 3 | Camera 200MP | S Pen', price: 'Từ 29.990.000đ', brand: 'Samsung' },
  { id: 3, bg: 'from-green-600 to-teal-700', title: 'Xiaomi 14 Ultra', sub: 'Leica Camera | Snapdragon 8 Gen 3 | 90W', price: 'Từ 27.990.000đ', brand: 'Xiaomi' },
]

const BRAND_ICONS = [
  { name: 'Apple', color: '#000', bg: '#f5f5f5', icon: '🍎' },
  { name: 'Samsung', color: '#1428A0', bg: '#e8ecf8', icon: '📱' },
  { name: 'Xiaomi', color: '#FF6900', bg: '#fff0e6', icon: '📲' },
  { name: 'OPPO', color: '#1D8348', bg: '#e8f5e9', icon: '📳' },
  { name: 'Vivo', color: '#415FFF', bg: '#ebedff', icon: '📵' },
]

function BannerCarousel() {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setCurrent(c => (c + 1) % BANNERS.length), 4000)
    return () => clearInterval(timer)
  }, [])

  const banner = BANNERS[current]

  return (
    <div className={`bg-gradient-to-r ${banner.bg} rounded-2xl p-8 md:p-12 text-white relative overflow-hidden min-h-48`}>
      <div className="relative z-10">
        <div className="text-sm font-medium mb-2 opacity-90">{banner.brand}</div>
        <h2 className="text-2xl md:text-4xl font-bold mb-2">{banner.title}</h2>
        <p className="text-sm md:text-base opacity-90 mb-4">{banner.sub}</p>
        <div className="text-xl font-bold mb-6">{banner.price}</div>
        <Link to={`/products?brand=${banner.brand}`} className="bg-white text-gray-800 px-5 py-2 rounded-lg font-medium hover:bg-gray-100 inline-block">
          Mua ngay
        </Link>
      </div>

      {/* Dots */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        {BANNERS.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-white w-6' : 'bg-white/50'}`} />
        ))}
      </div>

      {/* Arrows */}
      <button onClick={() => setCurrent(c => (c - 1 + BANNERS.length) % BANNERS.length)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-1 rounded-full">
        <ChevronLeft size={20} />
      </button>
      <button onClick={() => setCurrent(c => (c + 1) % BANNERS.length)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-1 rounded-full">
        <ChevronRight size={20} />
      </button>
    </div>
  )
}

export default function HomePage() {
  const { data: featuredRes, isLoading: featuredLoading } = useQuery({
    queryKey: ['featured'],
    queryFn: productApi.getFeatured,
    select: res => res.data?.data ?? []
  })

  const { data: newRes, isLoading: newLoading } = useQuery({
    queryKey: ['new-products'],
    queryFn: () => productApi.getAll({ sort: 'newest', pageSize: 8 }),
    select: res => res.data?.data?.data ?? []
  })

  const { data: saleRes } = useQuery({
    queryKey: ['sale-products'],
    queryFn: () => productApi.getAll({ sort: 'featured', pageSize: 4 }),
    select: res => res.data?.data?.data ?? []
  })

  return (
    <>
      <Helmet>
        <title>PhoneZone - Điện thoại chính hãng giá tốt</title>
        <meta name="description" content="PhoneZone - Mua điện thoại chính hãng Apple, Samsung, Xiaomi, OPPO, Vivo với giá tốt nhất, bảo hành chính hãng." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">
        {/* Banner */}
        <BannerCarousel />

        {/* Brands */}
        <section>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Thương hiệu nổi bật</h2>
          <div className="grid grid-cols-5 gap-3">
            {BRAND_ICONS.map(b => (
              <Link
                key={b.name}
                to={`/products?brand=${b.name}`}
                className="flex flex-col items-center gap-2 p-3 rounded-xl border hover:border-[#FF6600] hover:shadow-sm group"
                style={{ backgroundColor: b.bg }}
              >
                <span className="text-3xl">{b.icon}</span>
                <span className="text-sm font-medium" style={{ color: b.color }}>{b.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Flash Sale */}
        {saleRes && saleRes.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-[#FF6600] text-white px-3 py-1 rounded-lg flex items-center gap-2">
                <Zap size={16} className="fill-white" />
                <span className="font-bold">Flash Sale</span>
              </div>
              <span className="text-gray-500 text-sm">Giảm đến 20% hôm nay</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {saleRes.map(p => <ProductCard key={p.productID} product={p} />)}
            </div>
          </section>
        )}

        {/* Featured */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Star size={20} className="text-[#FF6600] fill-[#FF6600]" />
              <h2 className="text-xl font-bold text-gray-800">Sản phẩm nổi bật</h2>
            </div>
            <Link to="/products?sort=featured" className="text-[#FF6600] text-sm hover:underline">Xem tất cả →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredLoading
              ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : featuredRes?.map(p => <ProductCard key={p.productID} product={p} />)
            }
          </div>
        </section>

        {/* New arrivals */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp size={20} className="text-[#FF6600]" />
              <h2 className="text-xl font-bold text-gray-800">Mới nhất</h2>
            </div>
            <Link to="/products?sort=newest" className="text-[#FF6600] text-sm hover:underline">Xem tất cả →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {newLoading
              ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : newRes?.map(p => <ProductCard key={p.productID} product={p} />)
            }
          </div>
        </section>
      </div>
    </>
  )
}
