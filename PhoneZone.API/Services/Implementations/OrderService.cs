using AutoMapper;
using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Data;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Order;
using PhoneZone.API.Models.Entities;
using PhoneZone.API.Repositories.Interfaces;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Services.Implementations;

public class OrderService(IUnitOfWork uow, IMapper mapper, ApplicationDbContext db) : IOrderService
{
    public async Task<OrderDto> CheckoutAsync(Guid customerId, CheckoutDto dto)
    {
        var cartItems = await uow.Carts.GetCartByCustomerAsync(customerId);
        if (cartItems.Count == 0)
            throw new InvalidOperationException("Giỏ hàng đang trống.");

        foreach (var item in cartItems)
        {
            if (item.Product.Stock < item.Quantity)
                throw new InvalidOperationException($"Sản phẩm '{item.Product.Name}' chỉ còn {item.Product.Stock} chiếc.");
        }

        var order = new Order
        {
            CustomerID = customerId,
            TotalAmount = cartItems.Sum(i => (i.Product.SalePrice ?? i.Product.Price) * i.Quantity),
            Status = "Pending",
            PaymentMethod = dto.PaymentMethod,
            ShippingName = dto.ShippingName,
            ShippingPhone = dto.ShippingPhone,
            ShippingAddress = dto.ShippingAddress,
            Note = dto.Note
        };

        await uow.Orders.AddAsync(order);

        foreach (var item in cartItems)
        {
            db.OrderDetails.Add(new OrderDetail
            {
                OrderID = order.OrderID,
                ProductID = item.ProductID,
                Quantity = item.Quantity,
                Price = item.Product.SalePrice ?? item.Product.Price
            });
            item.Product.Stock -= item.Quantity;
        }

        db.Payments.Add(new Payment
        {
            OrderID = order.OrderID,
            PaymentMethod = dto.PaymentMethod,
            PaymentStatus = "Pending",
            Amount = order.TotalAmount
        });

        await uow.Carts.ClearCartAsync(customerId);
        await uow.SaveChangesAsync();

        return await GetOrderByIdAsync(order.OrderID) ?? throw new Exception("Lỗi tạo đơn hàng.");
    }

    public async Task<PagedResult<OrderDto>> GetMyOrdersAsync(Guid customerId, OrderQueryParams query)
    {
        var result = await uow.Orders.GetCustomerOrdersAsync(customerId, query);
        return new PagedResult<OrderDto>
        {
            Data = mapper.Map<List<OrderDto>>(result.Data),
            PageIndex = result.PageIndex,
            PageSize = result.PageSize,
            TotalCount = result.TotalCount
        };
    }

    public async Task<OrderDto?> GetOrderByIdAsync(Guid orderId, Guid? customerId = null)
    {
        var order = await uow.Orders.GetOrderWithDetailsAsync(orderId);
        if (order == null) return null;
        if (customerId.HasValue && order.CustomerID != customerId.Value) return null;
        return mapper.Map<OrderDto>(order);
    }

    public async Task<OrderDto> CancelOrderAsync(Guid orderId, Guid customerId)
    {
        var order = await db.Orders.Include(o => o.OrderDetails).ThenInclude(od => od.Product)
            .FirstOrDefaultAsync(o => o.OrderID == orderId && o.CustomerID == customerId)
            ?? throw new KeyNotFoundException("Đơn hàng không tồn tại.");

        if (order.Status != "Pending")
            throw new InvalidOperationException("Chỉ có thể hủy đơn hàng ở trạng thái Chờ xác nhận.");

        order.Status = "Cancelled";
        foreach (var detail in order.OrderDetails)
            detail.Product.Stock += detail.Quantity;

        var payment = await db.Payments.FirstOrDefaultAsync(p => p.OrderID == orderId);
        if (payment != null) payment.PaymentStatus = "Failed";

        await db.SaveChangesAsync();
        return await GetOrderByIdAsync(orderId) ?? throw new Exception();
    }

    public async Task<PagedResult<OrderDto>> GetAllOrdersAsync(OrderQueryParams query)
    {
        var result = await uow.Orders.GetAllOrdersAsync(query);
        return new PagedResult<OrderDto>
        {
            Data = mapper.Map<List<OrderDto>>(result.Data),
            PageIndex = result.PageIndex,
            PageSize = result.PageSize,
            TotalCount = result.TotalCount
        };
    }

    public async Task<OrderDto> UpdateOrderStatusAsync(Guid orderId, string status)
    {
        var order = await db.Orders.FindAsync(orderId)
            ?? throw new KeyNotFoundException("Đơn hàng không tồn tại.");

        order.Status = status;

        if (status == "Delivered")
        {
            var payment = await db.Payments.FirstOrDefaultAsync(p => p.OrderID == orderId);
            if (payment != null && payment.PaymentMethod == "COD")
            {
                payment.PaymentStatus = "Success";
                payment.PaymentDate = DateTime.UtcNow;
            }
        }

        await db.SaveChangesAsync();
        return await GetOrderByIdAsync(orderId) ?? throw new Exception();
    }
}
