using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Product;

namespace PhoneZone.API.Services.Interfaces;

public interface IProductService
{
    Task<PagedResult<ProductDto>> GetProductsAsync(ProductQueryParams query);
    Task<ProductDto?> GetByIdAsync(Guid id);
    Task<List<string>> GetBrandsAsync();
    Task<List<ProductDto>> GetFeaturedAsync();
    Task<ProductDto> CreateAsync(CreateProductDto dto);
    Task<ProductDto> UpdateAsync(Guid id, UpdateProductDto dto);
    Task DeleteAsync(Guid id);
}
