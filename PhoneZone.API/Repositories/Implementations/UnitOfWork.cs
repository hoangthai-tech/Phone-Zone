using PhoneZone.API.Data;
using PhoneZone.API.Repositories.Interfaces;

namespace PhoneZone.API.Repositories.Implementations;

public class UnitOfWork(ApplicationDbContext db,
    IProductRepository products,
    ICartRepository carts,
    IOrderRepository orders) : IUnitOfWork
{
    public IProductRepository Products { get; } = products;
    public ICartRepository Carts { get; } = carts;
    public IOrderRepository Orders { get; } = orders;

    public async Task<int> SaveChangesAsync() => await db.SaveChangesAsync();

    public void Dispose() => db.Dispose();
}
