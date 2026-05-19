using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Data;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Order;
using PhoneZone.API.Models.Entities;
using PhoneZone.API.Repositories.Interfaces;

namespace PhoneZone.API.Repositories.Implementations;

public class OrderRepository(ApplicationDbContext db) : GenericRepository<Order>(db), IOrderRepository
{
    public async Task<Order?> GetOrderWithDetailsAsync(Guid orderId) =>
        await _set.Include(o => o.Customer)
                  .Include(o => o.OrderDetails).ThenInclude(od => od.Product)
                  .Include(o => o.Payment)
                  .FirstOrDefaultAsync(o => o.OrderID == orderId);

    public async Task<PagedResult<Order>> GetCustomerOrdersAsync(Guid customerId, OrderQueryParams query)
    {
        var q = _set.Include(o => o.OrderDetails).ThenInclude(od => od.Product)
                    .Include(o => o.Customer)
                    .Where(o => o.CustomerID == customerId);

        if (!string.IsNullOrWhiteSpace(query.Status))
            q = q.Where(o => o.Status == query.Status);

        q = q.OrderByDescending(o => o.OrderDate);

        var total = await q.CountAsync();
        var data = await q.Skip((query.PageIndex - 1) * query.PageSize).Take(query.PageSize).ToListAsync();

        return new PagedResult<Order> { Data = data, PageIndex = query.PageIndex, PageSize = query.PageSize, TotalCount = total };
    }

    public async Task<PagedResult<Order>> GetAllOrdersAsync(OrderQueryParams query)
    {
        var q = _set.Include(o => o.Customer)
                    .Include(o => o.OrderDetails)
                    .AsQueryable();

        if (!string.IsNullOrWhiteSpace(query.Status))
            q = q.Where(o => o.Status == query.Status);

        q = q.OrderByDescending(o => o.OrderDate);

        var total = await q.CountAsync();
        var data = await q.Skip((query.PageIndex - 1) * query.PageSize).Take(query.PageSize).ToListAsync();

        return new PagedResult<Order> { Data = data, PageIndex = query.PageIndex, PageSize = query.PageSize, TotalCount = total };
    }
}
