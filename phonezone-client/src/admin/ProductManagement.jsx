import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { Plus, Search, Pencil, Trash2, X, Upload } from 'lucide-react'
import { adminApi } from '@/api/admin'
import { productApi } from '@/api/products'
import { formatPrice } from '@/utils/format'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'

const EMPTY_FORM = {
  name: '', brand: '', price: '', salePrice: '', stock: '',
  color: '', storage: '', ram: '', description: '', isFeatured: false
}

export default function ProductManagement() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const { register, handleSubmit, reset, setValue } = useForm({ defaultValues: EMPTY_FORM })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', search, page],
    queryFn: () => productApi.getAll({ search, pageIndex: page, pageSize: 10 }),
    select: res => res.data?.data
  })

  const saveMut = useMutation({
    mutationFn: async (formData) => {
      const body = {
        ...formData,
        price: Number(formData.price),
        salePrice: formData.salePrice ? Number(formData.salePrice) : null,
        stock: Number(formData.stock),
      }
      if (imageFile) {
        const fd = new FormData()
        fd.append('file', imageFile)
        const imgRes = await adminApi.uploadImage(fd)
        body.imageUrl = imgRes.data?.data?.url
      }
      if (editing) return adminApi.updateProduct(editing.productID, body)
      return adminApi.createProduct(body)
    },
    onSuccess: () => {
      toast.success(editing ? 'Cập nhật thành công!' : 'Thêm sản phẩm thành công!')
      qc.invalidateQueries({ queryKey: ['admin-products'] })
      closeModal()
    },
    onError: err => toast.error(err.response?.data?.message ?? 'Lỗi')
  })

  const deleteMut = useMutation({
    mutationFn: adminApi.deleteProduct,
    onSuccess: () => { toast.success('Đã xóa sản phẩm'); qc.invalidateQueries({ queryKey: ['admin-products'] }) },
    onError: err => toast.error(err.response?.data?.message ?? 'Lỗi xóa')
  })

  const openCreate = () => { setEditing(null); reset(EMPTY_FORM); setImageFile(null); setImagePreview(''); setModalOpen(true) }
  const openEdit = (p) => {
    setEditing(p)
    reset({ name: p.name, brand: p.brand, price: p.price, salePrice: p.salePrice ?? '', stock: p.stock, color: p.color ?? '', storage: p.storage ?? '', ram: p.ram ?? '', description: p.description ?? '', isFeatured: p.isFeatured ?? false })
    setImagePreview(p.imageUrl ?? '')
    setImageFile(null)
    setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditing(null) }

  const handleImage = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setImageFile(f)
    setImagePreview(URL.createObjectURL(f))
  }

  return (
    <>
      <Helmet><title>Quản lý sản phẩm | PhoneZone Admin</title></Helmet>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">Sản phẩm</h2>
          <button onClick={openCreate} className="flex items-center gap-2 bg-[#FF6600] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#e55a00]">
            <Plus size={16} /> Thêm sản phẩm
          </button>
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="relative max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Tìm sản phẩm..." className="pl-9 pr-3 py-2 border rounded-lg text-sm w-full outline-none focus:border-[#FF6600]"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 border-b">
                <tr>
                  <th className="text-left px-4 py-3">Sản phẩm</th>
                  <th className="text-left px-4 py-3">Thương hiệu</th>
                  <th className="text-right px-4 py-3">Giá</th>
                  <th className="text-right px-4 py-3">Tồn kho</th>
                  <th className="text-center px-4 py-3">Nổi bật</th>
                  <th className="text-center px-4 py-3">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
                  ))
                ) : data?.data?.map(p => (
                  <tr key={p.productID} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.imageUrl && <img src={p.imageUrl} className="w-10 h-10 object-cover rounded" alt="" />}
                        <span className="font-medium text-gray-800 truncate max-w-[200px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.brand}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatPrice(p.salePrice ?? p.price)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={p.stock < 5 ? 'text-red-500 font-medium' : 'text-gray-700'}>{p.stock}</span>
                    </td>
                    <td className="px-4 py-3 text-center">{p.isFeatured ? '✓' : ''}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-gray-100 text-blue-500"><Pencil size={15} /></button>
                        <button onClick={() => { if (confirm('Xóa sản phẩm này?')) deleteMut.mutate(p.productID) }} className="p-1.5 rounded hover:bg-gray-100 text-red-500"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data?.totalPages > 1 && (
            <div className="px-4 py-3 border-t flex items-center justify-between">
              <span className="text-sm text-gray-500">Tổng: {data.totalCount} sản phẩm</span>
              <div className="flex gap-1">
                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded text-sm ${page === p ? 'bg-[#FF6600] text-white' : 'hover:bg-gray-100 text-gray-600'}`}>{p}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="font-semibold text-gray-800">{editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'}</h3>
              <button onClick={closeModal}><X size={20} className="text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit(d => saveMut.mutate(d))} className="p-6 space-y-4">
              {/* Image */}
              <div>
                <label className="block text-sm text-gray-600 mb-1">Hình ảnh</label>
                <div className="flex items-center gap-3">
                  {imagePreview && <img src={imagePreview} className="w-16 h-16 object-cover rounded-lg border" alt="" />}
                  <label className="flex items-center gap-2 border rounded-lg px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
                    <Upload size={16} /> Chọn ảnh
                    <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                  </label>
                </div>
              </div>

              {[['Tên sản phẩm *', 'name', 'text'], ['Thương hiệu *', 'brand', 'text'], ['Giá gốc (đ) *', 'price', 'number'], ['Giá khuyến mãi (đ)', 'salePrice', 'number'], ['Tồn kho *', 'stock', 'number'], ['Màu sắc', 'color', 'text'], ['Bộ nhớ', 'storage', 'text'], ['RAM', 'ram', 'text']].map(([label, key, type]) => (
                <div key={key}>
                  <label className="block text-sm text-gray-600 mb-1">{label}</label>
                  <input type={type} {...register(key)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF6600]" />
                </div>
              ))}

              <div>
                <label className="block text-sm text-gray-600 mb-1">Mô tả</label>
                <textarea {...register('description')} rows={3} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF6600]" />
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input type="checkbox" {...register('isFeatured')} className="rounded" />
                Sản phẩm nổi bật
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Hủy</button>
                <button type="submit" disabled={saveMut.isPending} className="px-5 py-2 bg-[#FF6600] text-white rounded-lg text-sm font-medium hover:bg-[#e55a00] disabled:opacity-60">
                  {saveMut.isPending ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
