using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Product;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(IProductService productService, IImageService imageService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<ProductDto>>>> GetProducts([FromQuery] ProductQueryParams query)
    {
        var result = await productService.GetProductsAsync(query);
        return Ok(ApiResponse<PagedResult<ProductDto>>.Ok(result));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ProductDto>>> GetProduct(Guid id)
    {
        var product = await productService.GetByIdAsync(id);
        if (product == null) return NotFound(ApiResponse<ProductDto>.Fail("Sản phẩm không tồn tại."));
        return Ok(ApiResponse<ProductDto>.Ok(product));
    }

    [HttpGet("brands")]
    public async Task<ActionResult<ApiResponse<List<string>>>> GetBrands()
    {
        var brands = await productService.GetBrandsAsync();
        return Ok(ApiResponse<List<string>>.Ok(brands));
    }

    [HttpGet("featured")]
    public async Task<ActionResult<ApiResponse<List<ProductDto>>>> GetFeatured()
    {
        var products = await productService.GetFeaturedAsync();
        return Ok(ApiResponse<List<ProductDto>>.Ok(products));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<ActionResult<ApiResponse<ProductDto>>> Create([FromBody] CreateProductDto dto)
    {
        var product = await productService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetProduct), new { id = product.ProductID },
            ApiResponse<ProductDto>.Ok(product, "Thêm sản phẩm thành công!"));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<ActionResult<ApiResponse<ProductDto>>> Update(Guid id, [FromBody] UpdateProductDto dto)
    {
        var product = await productService.UpdateAsync(id, dto);
        return Ok(ApiResponse<ProductDto>.Ok(product, "Cập nhật thành công!"));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await productService.DeleteAsync(id);
        return Ok(ApiResponse<object>.Ok(null!, "Xóa sản phẩm thành công!"));
    }

    [HttpPost("upload-image")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<ActionResult<ApiResponse<string>>> UploadImage(IFormFile file)
    {
        var url = await imageService.UploadImageAsync(file);
        return Ok(ApiResponse<string>.Ok(url, "Upload ảnh thành công!"));
    }
}
