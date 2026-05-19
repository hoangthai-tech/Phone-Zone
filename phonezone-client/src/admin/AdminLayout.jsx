import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingCart, Users, UserCog, LogOut, Menu, X } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useState } from 'react'

const NAV_BASE = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Sản phẩm', icon: Package },
  { to: '/admin/orders', label: 'Đơn hàng', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Khách hàng', icon: Users },
]
const NAV_ADMIN_ONLY = { to: '/admin/staff', label: 'Nhân viên', icon: UserCog }

export default function AdminLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const isAdmin = user?.role === 'Admin'
  const NAV = isAdmin ? [...NAV_BASE, NAV_ADMIN_ONLY] : NAV_BASE

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-60' : 'w-16'} bg-gray-900 text-white flex flex-col transition-all duration-200 flex-shrink-0`}>
        <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-700">
          <div className="bg-[#FF6600] text-white font-bold text-sm px-2 py-1 rounded flex-shrink-0">PZ</div>
          {sidebarOpen && <span className="font-bold text-sm">PhoneZone Admin</span>}
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive ? 'bg-[#FF6600] text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <Icon size={18} className="flex-shrink-0" />
              {sidebarOpen && label}
            </NavLink>
          ))}
        </nav>

        <div className="px-2 pb-4 border-t border-gray-700 pt-4 space-y-2">
          {sidebarOpen && (
            <div className="px-3 py-2 text-xs text-gray-400">
              <div className="font-medium text-gray-300">{user?.name}</div>
              <div>{user?.role}</div>
            </div>
          )}
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-white w-full transition-colors">
            <LogOut size={18} className="flex-shrink-0" />
            {sidebarOpen && 'Đăng xuất'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b px-6 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(o => !o)} className="text-gray-500 hover:text-gray-700">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h1 className="text-lg font-semibold text-gray-800">Quản trị PhoneZone</h1>
        </header>
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
