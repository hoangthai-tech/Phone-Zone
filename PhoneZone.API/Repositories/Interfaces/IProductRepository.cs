using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Product;
using PhoneZone.API.Models.Entities;

namespace PhoneZone.API.Repositories.Interfaces;

public interface IProductRepository : IGenericRepository<Product>
{
    Task<PagedResult<Product>> GetPagedAsync(ProductQueryParams query);
    Task<List<string>> GetBrandsAsync();
    Task<List<Product>> GetFeaturedAsync(int take = 8);
}
