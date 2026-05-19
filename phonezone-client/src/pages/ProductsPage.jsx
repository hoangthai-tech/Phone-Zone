import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { SlidersHorizontal, X } from 'lucide-react'
import ProductCard from '@/components/common/ProductCard'
import ProductCardSkeleton from '@/components/common/ProductCardSkeleton'
import { productApi } from '@/api/products'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price_asc', label: 'Giá thấp đến cao' },
  { value: 'price_desc', label: 'Giá cao đến thấp' },
  { value: 'featured', label: 'Nổi bật' },
]

const PRICE_RANGES = [
  { label: 'Dưới 5 triệu', min: 0, max: 5_000_000 },
  { label: '5 - 10 triệu', min: 5_000_000, max: 10_000_000 },
  { label: '10 - 20 triệu', min: 10_000_000, max: 20_000_000 },
  { label: '20 - 30 triệu', min: 20_000_000, max: 30_000_000 },
  { label: 'Trên 30 triệu', min: 30_000_000, max: undefined },
]

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilter, setShowFilter] = useState(false)

  const brand = searchParams.get('brand') ?? ''
  const sort = searchParams.get('sort') ?? 'newest'
  const pageIndex = parseInt(searchParams.get('page') ?? '1')
  const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined
  const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined

  const { data: brandsData } = useQuery({
    queryKey: ['brands'],
    queryFn: productApi.getBrands,
    select: res => res.data?.data ?? []
  })

  const { data, isLoading } = useQuery({
    queryKey: ['products', { brand, sort, pageIndex, minPrice, maxPrice }],
    queryFn: () => productApi.getAll({ brand, sort, pageIndex, pageSize: 12, minPrice, maxPrice }),
    select: res => res.data?.data
  })

  const setParam = (key, val) => {
    const params = new URLSearchParams(searchParams)
    if (val) params.set(key, val); else params.delete(key)
    if (key !== 'page') params.delete('page')
    setSearchParams(params)
  }

  const setPriceRange = (range) => {
    const params = new URLSearchParams(searchParams)
    if (range.min != null) params.set('minPrice', range.min); else params.delete('minPrice')
    if (range.max != null) params.set('maxPrice', range.max); else params.delete('maxPrice')
    params.delete('page')
    setSearchParams(params)
  }

  const clearFilters = () => {
    const params = new URLSearchParams()
    if (sort) params.set('sort', sort)
    setSearchParams(params)
  }

  const hasFilter = brand || minPrice || maxPrice

  return (
    <>
      <Helmet>
        <title>{brand ? `${brand} | PhoneZone` : 'Tất cả điện thoại | PhoneZone'}</title>
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="text-sm text-gray-500 mb-4">
          <span>Trang chủ</span> › <span className="text-gray-800">{brand || 'Tất cả điện thoại'}</span>
        </div>

        <div className="flex gap-6">
          {/* Sidebar filter (desktop) */}
          <aside className="hidden md:block w-56 flex-shrink-0">
            <div className="bg-white rounded-xl p-4 shadow-sm sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Bộ lọc</h3>
                {hasFilter && <button onClick={clearFilters} className="text-xs text-[#FF6600] hover:underline">Xóa tất cả</button>}
              </div>

              <div className="mb-5">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Thương hiệu</h4>
                <div className="space-y-1">
                  <button onClick={() => setParam('brand', '')} className={`block w-full text-left text-sm px-2 py-1 rounded hover:bg-orange-50 ${!brand ? 'text-[#FF6600] font-medium' : 'text-gray-600'}`}>Tất cả</button>
                  {brandsData?.map(b => (
                    <button key={b} onClick={() => setParam('brand', b)} className={`block w-full text-left text-sm px-2 py-1 rounded hover:bg-orange-50 ${brand === b ? 'text-[#FF6600] font-medium' : 'text-gray-600'}`}>{b}</button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Khoảng giá</h4>
                <div className="space-y-1">
                  <button onClick={() => setPriceRange({})} className={`block w-full text-left text-sm px-2 py-1 rounded hover:bg-orange-50 ${!minPrice && !maxPrice ? 'text-[#FF6600] font-medium' : 'text-gray-600'}`}>Tất cả</button>
                  {PRICE_RANGES.map(r => (
                    <button key={r.label} onClick={() => setPriceRange(r)} className={`block w-full text-left text-sm px-2 py-1 rounded hover:bg-orange-50 ${minPrice === r.min && maxPrice === r.max ? 'text-[#FF6600] font-medium' : 'text-gray-600'}`}>{r.label}</button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Sort bar */}
            <div className="flex items-center justify-between mb-4 bg-white rounded-xl px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2">
                <button className="md:hidden flex items-center gap-1 text-sm text-gray-600" onClick={() => setShowFilter(!showFilter)}>
                  <SlidersHorizontal size={16} /> Lọc
                </button>
                <span className="text-sm text-gray-500">
                  {data?.totalCount ? `${data.totalCount} sản phẩm` : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 hidden sm:block">Sắp xếp:</span>
                <select value={sort} onChange={e => setParam('sort', e.target.value)} className="text-sm border rounded-lg px-2 py-1 outline-none focus:border-[#FF6600]">
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            {/* Active filters */}
            {hasFilter && (
              <div className="flex flex-wrap gap-2 mb-3">
                {brand && <span className="bg-orange-100 text-[#FF6600] text-xs px-2 py-1 rounded-full flex items-center gap-1">{brand} <button onClick={() => setParam('brand', '')}><X size={12} /></button></span>}
                {(minPrice || maxPrice) && <span className="bg-orange-100 text-[#FF6600] text-xs px-2 py-1 rounded-full flex items-center gap-1">Khoảng giá <button onClick={() => setPriceRange({})}><X size={12} /></button></span>}
              </div>
            )}

            {/* Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {isLoading
                ? Array.from({ length: 12 }).map((_, i) => <ProductCardSkeleton key={i} />)
                : data?.data?.map(p => <ProductCard key={p.productID} product={p} />)
              }
            </div>

            {/* Empty state */}
            {!isLoading && data?.data?.length === 0 && (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">📦</div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Không tìm thấy sản phẩm</h3>
                <p className="text-gray-500 text-sm mb-4">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
                <button onClick={clearFilters} className="bg-[#FF6600] text-white px-4 py-2 rounded-lg text-sm">Xóa bộ lọc</button>
              </div>
            )}

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setParam('page', p)} className={`w-9 h-9 rounded-lg text-sm font-medium ${p === pageIndex ? 'bg-[#FF6600] text-white' : 'bg-white text-gray-700 hover:border-[#FF6600] border'}`}>{p}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
