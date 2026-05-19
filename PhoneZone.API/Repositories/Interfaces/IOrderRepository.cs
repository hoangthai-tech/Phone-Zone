using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Order;
using PhoneZone.API.Models.Entities;

namespace PhoneZone.API.Repositories.Interfaces;

public interface IOrderRepository : IGenericRepository<Order>
{
    Task<Order?> GetOrderWithDetailsAsync(Guid orderId);
    Task<PagedResult<Order>> GetCustomerOrdersAsync(Guid customerId, OrderQueryParams query);
    Task<PagedResult<Order>> GetAllOrdersAsync(OrderQueryParams query);
}
