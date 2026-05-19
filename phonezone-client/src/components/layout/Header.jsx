import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Search, User, Menu, X, LogOut, Package } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { authApi } from '@/api/auth'
import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'
import { productApi } from '@/api/products'
import { useDebounce } from '@/hooks/useDebounce'

const BRANDS = ['Apple', 'Samsung', 'Xiaomi', 'OPPO', 'Vivo']

export default function Header() {
  const navigate = useNavigate()
  const { user, isAuthenticated, refreshToken, logout } = useAuthStore()
  const itemCount = useCartStore(s => s.itemCount)
  const [searchQ, setSearchQ] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const debouncedSearch = useDebounce(searchQ, 300)
  const searchRef = useRef(null)

  const { data: suggestions } = useQuery({
    queryKey: ['search-suggest', debouncedSearch],
    queryFn: () => productApi.getAll({ search: debouncedSearch, pageSize: 5 }),
    enabled: debouncedSearch.length > 1,
    select: (res) => res.data?.data?.data ?? []
  })

  useEffect(() => {
    const handler = (e) => {
      if (!searchRef.current?.contains(e.target)) setShowSuggestions(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    try {
      const isStaff = user?.role === 'Admin' || user?.role === 'Staff'
      await authApi.logout(refreshToken, isStaff)
    } catch {}
    logout()
    navigate('/')
    toast.success('Đã đăng xuất')
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQ.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQ.trim())}`)
      setShowSuggestions(false)
    }
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-[#FF6600] text-white text-xs py-1 text-center">
        Miễn phí vận chuyển cho đơn hàng trên 500.000đ | Hotline: 1800 6868
      </div>

      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-4 py-3">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <div className="flex items-center gap-1">
              <div className="bg-[#FF6600] text-white font-bold text-xl px-2 py-1 rounded">PZ</div>
              <span className="font-bold text-xl text-gray-800 hidden sm:block">PhoneZone</span>
            </div>
          </Link>

          {/* Search */}
          <div ref={searchRef} className="flex-1 relative max-w-2xl">
            <form onSubmit={handleSearch} className="flex">
              <input
                value={searchQ}
                onChange={(e) => { setSearchQ(e.target.value); setShowSuggestions(true) }}
                placeholder="Tìm kiếm điện thoại, thương hiệu..."
                className="w-full border-2 border-[#FF6600] rounded-l-lg px-4 py-2 text-sm outline-none"
              />
              <button type="submit" className="bg-[#FF6600] text-white px-4 py-2 rounded-r-lg hover:bg-[#e55a00]">
                <Search size={18} />
              </button>
            </form>
            {showSuggestions && suggestions?.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border rounded-b-lg shadow-lg z-50 mt-1">
                {suggestions.map(p => (
                  <Link
                    key={p.productID}
                    to={`/products/${p.productID}`}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-sm"
                    onClick={() => setShowSuggestions(false)}
                  >
                    <img src={p.imageURL} alt={p.name} className="w-10 h-10 object-cover rounded" onError={e => e.target.src='/placeholder.png'} />
                    <div>
                      <div className="font-medium text-gray-800">{p.name}</div>
                      <div className="text-[#FF6600] text-xs">{(p.salePrice ?? p.price).toLocaleString('vi-VN')}đ</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Cart */}
            <Link to="/cart" className="relative p-2 hover:text-[#FF6600]">
              <ShoppingCart size={24} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FF6600] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>

            {/* User */}
            {isAuthenticated ? (
              <div className="relative">
                <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2 hover:text-[#FF6600]">
                  <User size={22} />
                  <span className="text-sm hidden md:block max-w-24 truncate">{user?.name}</span>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 bg-white border rounded-lg shadow-lg py-2 w-48 z-50">
                    {(user?.role === 'Admin' || user?.role === 'Staff') ? (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm" onClick={() => setShowUserMenu(false)}>
                        <Package size={16} /> Quản trị
                      </Link>
                    ) : (
                      <Link to="/account" className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm" onClick={() => setShowUserMenu(false)}>
                        <User size={16} /> Tài khoản
                      </Link>
                    )}
                    <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm w-full text-red-600">
                      <LogOut size={16} /> Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="bg-[#FF6600] text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#e55a00]">
                Đăng nhập
              </Link>
            )}

            <button className="md:hidden p-2" onClick={() => setMobileMenu(!mobileMenu)}>
              {mobileMenu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Brand nav */}
        <nav className="hidden md:flex gap-1 pb-2 overflow-x-auto">
          {BRANDS.map(brand => (
            <Link
              key={brand}
              to={`/products?brand=${brand}`}
              className="px-4 py-1.5 text-sm font-medium text-gray-700 hover:text-[#FF6600] hover:bg-orange-50 rounded-full whitespace-nowrap"
            >
              {brand}
            </Link>
          ))}
          <Link to="/products" className="px-4 py-1.5 text-sm font-medium text-gray-700 hover:text-[#FF6600] hover:bg-orange-50 rounded-full whitespace-nowrap">
            Tất cả điện thoại
          </Link>
        </nav>
      </div>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="md:hidden bg-white border-t px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {BRANDS.map(brand => (
              <Link key={brand} to={`/products?brand=${brand}`} className="px-3 py-1 text-sm border rounded-full hover:border-[#FF6600] hover:text-[#FF6600]" onClick={() => setMobileMenu(false)}>
                {brand}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
