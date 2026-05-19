using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Data;
using PhoneZone.API.Models.Entities;
using PhoneZone.API.Repositories.Interfaces;

namespace PhoneZone.API.Repositories.Implementations;

public class CartRepository(ApplicationDbContext db) : GenericRepository<Cart>(db), ICartRepository
{
    public async Task<List<Cart>> GetCartByCustomerAsync(Guid customerId) =>
        await _set.Include(c => c.Product).Where(c => c.CustomerID == customerId).ToListAsync();

    public async Task<Cart?> GetCartItemAsync(Guid customerId, Guid productId) =>
        await _set.FirstOrDefaultAsync(c => c.CustomerID == customerId && c.ProductID == productId);

    public async Task ClearCartAsync(Guid customerId)
    {
        var items = await _set.Where(c => c.CustomerID == customerId).ToListAsync();
        _set.RemoveRange(items);
    }
}
