using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Order;

namespace PhoneZone.API.Services.Interfaces;

public interface IOrderService
{
    Task<OrderDto> CheckoutAsync(Guid customerId, CheckoutDto dto);
    Task<PagedResult<OrderDto>> GetMyOrdersAsync(Guid customerId, OrderQueryParams query);
    Task<OrderDto?> GetOrderByIdAsync(Guid orderId, Guid? customerId = null);
    Task<OrderDto> CancelOrderAsync(Guid orderId, Guid customerId);
    Task<PagedResult<OrderDto>> GetAllOrdersAsync(OrderQueryParams query);
    Task<OrderDto> UpdateOrderStatusAsync(Guid orderId, string status);
}
