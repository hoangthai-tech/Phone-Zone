using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Order;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public class OrdersController(IOrderService orderService) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsCustomer => User.IsInRole("Customer");

    [HttpPost("checkout")]
    [Authorize(Roles = "Customer")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> Checkout([FromBody] CheckoutDto dto)
    {
        var order = await orderService.CheckoutAsync(UserId, dto);
        return Ok(ApiResponse<OrderDto>.Ok(order, "Đặt hàng thành công!"));
    }

    [HttpGet("my-orders")]
    [Authorize(Roles = "Customer")]
    public async Task<ActionResult<ApiResponse<PagedResult<OrderDto>>>> GetMyOrders([FromQuery] OrderQueryParams query)
    {
        var orders = await orderService.GetMyOrdersAsync(UserId, query);
        return Ok(ApiResponse<PagedResult<OrderDto>>.Ok(orders));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> GetOrder(Guid id)
    {
        var customerId = IsCustomer ? UserId : (Guid?)null;
        var order = await orderService.GetOrderByIdAsync(id, customerId);
        if (order == null) return NotFound(ApiResponse<OrderDto>.Fail("Đơn hàng không tồn tại."));
        return Ok(ApiResponse<OrderDto>.Ok(order));
    }

    [HttpPut("{id:guid}/cancel")]
    [Authorize(Roles = "Customer")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> CancelOrder(Guid id)
    {
        var order = await orderService.CancelOrderAsync(id, UserId);
        return Ok(ApiResponse<OrderDto>.Ok(order, "Hủy đơn hàng thành công!"));
    }

    [HttpGet]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<ActionResult<ApiResponse<PagedResult<OrderDto>>>> GetAllOrders([FromQuery] OrderQueryParams query)
    {
        var orders = await orderService.GetAllOrdersAsync(query);
        return Ok(ApiResponse<PagedResult<OrderDto>>.Ok(orders));
    }

    [HttpPut("{id:guid}/status")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> UpdateStatus(Guid id, [FromBody] string status)
    {
        var order = await orderService.UpdateOrderStatusAsync(id, status);
        return Ok(ApiResponse<OrderDto>.Ok(order, "Cập nhật trạng thái thành công!"));
    }
}
