using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Data;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Product;
using PhoneZone.API.Models.Entities;
using PhoneZone.API.Repositories.Interfaces;

namespace PhoneZone.API.Repositories.Implementations;

public class ProductRepository(ApplicationDbContext db) : GenericRepository<Product>(db), IProductRepository
{
    public async Task<PagedResult<Product>> GetPagedAsync(ProductQueryParams query)
    {
        var q = _set.AsQueryable();

        if (!string.IsNullOrWhiteSpace(query.Search))
            q = q.Where(p => p.Name.Contains(query.Search) || p.Brand.Contains(query.Search) || p.Model.Contains(query.Search));

        if (!string.IsNullOrWhiteSpace(query.Brand))
            q = q.Where(p => p.Brand.ToLower() == query.Brand.ToLower());

        if (query.MinPrice.HasValue)
            q = q.Where(p => (p.SalePrice ?? p.Price) >= query.MinPrice.Value);

        if (query.MaxPrice.HasValue)
            q = q.Where(p => (p.SalePrice ?? p.Price) <= query.MaxPrice.Value);

        if (!string.IsNullOrWhiteSpace(query.RAM))
            q = q.Where(p => p.RAM == query.RAM);

        if (!string.IsNullOrWhiteSpace(query.Color))
            q = q.Where(p => p.Color == query.Color);

        q = query.Sort switch
        {
            "price_asc" => q.OrderBy(p => p.SalePrice ?? p.Price),
            "price_desc" => q.OrderByDescending(p => p.SalePrice ?? p.Price),
            "featured" => q.OrderByDescending(p => p.IsFeatured).ThenByDescending(p => p.ImportDate),
            _ => q.OrderByDescending(p => p.ImportDate)
        };

        var total = await q.CountAsync();
        var data = await q.Skip((query.PageIndex - 1) * query.PageSize).Take(query.PageSize).ToListAsync();

        return new PagedResult<Product>
        {
            Data = data,
            PageIndex = query.PageIndex,
            PageSize = query.PageSize,
            TotalCount = total
        };
    }

    public async Task<List<string>> GetBrandsAsync() =>
        await _set.Select(p => p.Brand).Distinct().OrderBy(b => b).ToListAsync();

    public async Task<List<Product>> GetFeaturedAsync(int take = 8) =>
        await _set.Where(p => p.IsFeatured && p.Stock > 0).OrderByDescending(p => p.ImportDate).Take(take).ToListAsync();
}
