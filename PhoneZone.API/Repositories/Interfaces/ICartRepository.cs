using PhoneZone.API.Models.Entities;

namespace PhoneZone.API.Repositories.Interfaces;

public interface ICartRepository : IGenericRepository<Cart>
{
    Task<List<Cart>> GetCartByCustomerAsync(Guid customerId);
    Task<Cart?> GetCartItemAsync(Guid customerId, Guid productId);
    Task ClearCartAsync(Guid customerId);
}
