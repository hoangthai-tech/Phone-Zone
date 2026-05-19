export const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

export const formatDate = (date) =>
  new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(date))

export const formatDateTime = (date) =>
  new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date))

export const getStatusColor = (status) => {
  const map = {
    Pending: 'bg-yellow-100 text-yellow-800',
    Confirmed: 'bg-blue-100 text-blue-800',
    Shipping: 'bg-purple-100 text-purple-800',
    Delivered: 'bg-green-100 text-green-800',
    Cancelled: 'bg-red-100 text-red-800',
  }
  return map[status] ?? 'bg-gray-100 text-gray-800'
}

export const getStatusLabel = (status) => {
  const map = {
    Pending: 'Chờ xác nhận',
    Confirmed: 'Đã xác nhận',
    Shipping: 'Đang giao',
    Delivered: 'Đã giao',
    Cancelled: 'Đã hủy',
  }
  return map[status] ?? status
}

export const getPaymentStatusLabel = (status) => {
  const map = { Pending: 'Chờ thanh toán', Success: 'Đã thanh toán', Failed: 'Thất bại', Refunded: 'Hoàn tiền' }
  return map[status] ?? status
}
