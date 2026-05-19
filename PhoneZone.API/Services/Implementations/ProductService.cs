using AutoMapper;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Product;
using PhoneZone.API.Models.Entities;
using PhoneZone.API.Repositories.Interfaces;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Services.Implementations;

public class ProductService(IUnitOfWork uow, IMapper mapper) : IProductService
{
    public async Task<PagedResult<ProductDto>> GetProductsAsync(ProductQueryParams query)
    {
        var result = await uow.Products.GetPagedAsync(query);
        return new PagedResult<ProductDto>
        {
            Data = mapper.Map<List<ProductDto>>(result.Data),
            PageIndex = result.PageIndex,
            PageSize = result.PageSize,
            TotalCount = result.TotalCount
        };
    }

    public async Task<ProductDto?> GetByIdAsync(Guid id)
    {
        var product = await uow.Products.GetByIdAsync(id);
        return product == null ? null : mapper.Map<ProductDto>(product);
    }

    public async Task<List<string>> GetBrandsAsync() =>
        await uow.Products.GetBrandsAsync();

    public async Task<List<ProductDto>> GetFeaturedAsync() =>
        mapper.Map<List<ProductDto>>(await uow.Products.GetFeaturedAsync());

    public async Task<ProductDto> CreateAsync(CreateProductDto dto)
    {
        var product = mapper.Map<Product>(dto);
        await uow.Products.AddAsync(product);
        await uow.SaveChangesAsync();
        return mapper.Map<ProductDto>(product);
    }

    public async Task<ProductDto> UpdateAsync(Guid id, UpdateProductDto dto)
    {
        var product = await uow.Products.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Sản phẩm không tồn tại.");

        if (dto.Name != null) product.Name = dto.Name;
        if (dto.Brand != null) product.Brand = dto.Brand;
        if (dto.Model != null) product.Model = dto.Model;
        if (dto.Price.HasValue) product.Price = dto.Price.Value;
        if (dto.SalePrice.HasValue) product.SalePrice = dto.SalePrice.Value;
        if (dto.Stock.HasValue) product.Stock = dto.Stock.Value;
        if (dto.Description != null) product.Description = dto.Description;
        if (dto.ImageURL != null) product.ImageURL = dto.ImageURL;
        if (dto.Color != null) product.Color = dto.Color;
        if (dto.Storage != null) product.Storage = dto.Storage;
        if (dto.RAM != null) product.RAM = dto.RAM;
        if (dto.IsFeatured.HasValue) product.IsFeatured = dto.IsFeatured.Value;

        uow.Products.Update(product);
        await uow.SaveChangesAsync();
        return mapper.Map<ProductDto>(product);
    }

    public async Task DeleteAsync(Guid id)
    {
        var product = await uow.Products.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Sản phẩm không tồn tại.");
        product.IsDeleted = true;
        uow.Products.Update(product);
        await uow.SaveChangesAsync();
    }
}
