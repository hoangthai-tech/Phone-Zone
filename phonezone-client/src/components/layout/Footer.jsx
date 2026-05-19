import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-[#FF6600] text-white font-bold text-lg px-2 py-1 rounded">PZ</div>
            <span className="font-bold text-white text-lg">PhoneZone</span>
          </div>
          <p className="text-sm">Chuyên cung cấp điện thoại chính hãng, giá tốt, bảo hành uy tín toàn quốc.</p>
          <div className="flex gap-3 mt-4 text-sm">
            <a href="#" className="hover:text-[#FF6600] border border-gray-600 rounded px-2 py-1">FB</a>
            <a href="#" className="hover:text-[#FF6600] border border-gray-600 rounded px-2 py-1">YT</a>
            <a href="#" className="hover:text-[#FF6600] border border-gray-600 rounded px-2 py-1">IG</a>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-white mb-3">Sản phẩm</h3>
          <ul className="space-y-2 text-sm">
            {['Apple', 'Samsung', 'Xiaomi', 'OPPO', 'Vivo'].map(b => (
              <li key={b}><Link to={`/products?brand=${b}`} className="hover:text-[#FF6600]">{b}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-white mb-3">Hỗ trợ</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="#" className="hover:text-[#FF6600]">Chính sách bảo hành</Link></li>
            <li><Link to="#" className="hover:text-[#FF6600]">Chính sách đổi trả</Link></li>
            <li><Link to="#" className="hover:text-[#FF6600]">Hướng dẫn mua hàng</Link></li>
            <li><Link to="#" className="hover:text-[#FF6600]">Tra cứu đơn hàng</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-white mb-3">Liên hệ</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 text-[#FF6600] flex-shrink-0" /> 123 Nguyễn Văn Bảo, Gò Vấp, TP.HCM</li>
            <li className="flex items-center gap-2"><Phone size={16} className="text-[#FF6600]" /> 1800 6868 (Miễn phí)</li>
            <li className="flex items-center gap-2"><Mail size={16} className="text-[#FF6600]" /> hotro@phonezone.vn</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-700 py-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} PhoneZone. Đồ án môn Công nghệ phần mềm.
      </div>
    </footer>
  )
}
