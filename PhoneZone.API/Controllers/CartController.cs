using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhoneZone.API.DTOs.Cart;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Controllers;

[ApiController]
[Route("api/cart")]
[Authorize(Roles = "Customer")]
public class CartController(ICartService cartService) : ControllerBase
{
    private Guid CustomerId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<CartItemDto>>>> GetCart()
    {
        var cart = await cartService.GetCartAsync(CustomerId);
        return Ok(ApiResponse<List<CartItemDto>>.Ok(cart));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<CartItemDto>>> AddToCart([FromBody] AddToCartDto dto)
    {
        var item = await cartService.AddToCartAsync(CustomerId, dto);
        return Ok(ApiResponse<CartItemDto>.Ok(item, "Đã thêm vào giỏ hàng!"));
    }

    [HttpPut("{cartId:guid}")]
    public async Task<ActionResult<ApiResponse<CartItemDto>>> UpdateCart(Guid cartId, [FromBody] UpdateCartDto dto)
    {
        var item = await cartService.UpdateCartAsync(cartId, CustomerId, dto);
        return Ok(ApiResponse<CartItemDto>.Ok(item));
    }

    [HttpDelete("{cartId:guid}")]
    public async Task<IActionResult> RemoveItem(Guid cartId)
    {
        await cartService.RemoveFromCartAsync(cartId, CustomerId);
        return Ok(ApiResponse<object>.Ok(null!, "Đã xóa khỏi giỏ hàng!"));
    }

    [HttpDelete("clear")]
    public async Task<IActionResult> ClearCart()
    {
        await cartService.ClearCartAsync(CustomerId);
        return Ok(ApiResponse<object>.Ok(null!, "Đã xóa toàn bộ giỏ hàng!"));
    }
}
