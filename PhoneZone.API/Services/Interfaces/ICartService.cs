using PhoneZone.API.DTOs.Cart;

namespace PhoneZone.API.Services.Interfaces;

public interface ICartService
{
    Task<List<CartItemDto>> GetCartAsync(Guid customerId);
    Task<CartItemDto> AddToCartAsync(Guid customerId, AddToCartDto dto);
    Task<CartItemDto> UpdateCartAsync(Guid cartId, Guid customerId, UpdateCartDto dto);
    Task RemoveFromCartAsync(Guid cartId, Guid customerId);
    Task ClearCartAsync(Guid customerId);
}
