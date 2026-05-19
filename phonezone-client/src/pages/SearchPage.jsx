import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import ProductCard from '@/components/common/ProductCard'
import ProductCardSkeleton from '@/components/common/ProductCardSkeleton'
import { productApi } from '@/api/products'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''

  const { data, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: () => productApi.getAll({ search: q, pageSize: 24 }),
    enabled: q.length > 0,
    select: res => res.data?.data
  })

  return (
    <>
      <Helmet><title>Tìm kiếm "{q}" | PhoneZone</title></Helmet>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold text-gray-800 mb-2">Kết quả tìm kiếm cho "{q}"</h1>
        <p className="text-sm text-gray-500 mb-6">{data?.totalCount ? `${data.totalCount} sản phẩm` : ''}</p>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : data?.data?.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">Không tìm thấy kết quả</h3>
            <p className="text-gray-500">Thử tìm với từ khóa khác như "iPhone", "Samsung", "Xiaomi"</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {data?.data?.map(p => <ProductCard key={p.productID} product={p} />)}
          </div>
        )}
      </div>
    </>
  )
}
