namespace PhoneZone.API.DTOs.Product;

public class ProductDto
{
    public Guid ProductID { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal? SalePrice { get; set; }
    public int DiscountPercent { get; set; }
    public int Stock { get; set; }
    public string? Description { get; set; }
    public string? ImageURL { get; set; }
    public string? Color { get; set; }
    public string? Storage { get; set; }
    public string? RAM { get; set; }
    public bool IsFeatured { get; set; }
    public DateTime ImportDate { get; set; }
}

public class CreateProductDto
{
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal? SalePrice { get; set; }
    public int Stock { get; set; }
    public string? Description { get; set; }
    public string? ImageURL { get; set; }
    public string? Color { get; set; }
    public string? Storage { get; set; }
    public string? RAM { get; set; }
    public bool IsFeatured { get; set; }
}

public class UpdateProductDto
{
    public string? Name { get; set; }
    public string? Brand { get; set; }
    public string? Model { get; set; }
    public decimal? Price { get; set; }
    public decimal? SalePrice { get; set; }
    public int? Stock { get; set; }
    public string? Description { get; set; }
    public string? ImageURL { get; set; }
    public string? Color { get; set; }
    public string? Storage { get; set; }
    public string? RAM { get; set; }
    public bool? IsFeatured { get; set; }
}

public class ProductQueryParams
{
    public string? Search { get; set; }
    public string? Brand { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public string? Sort { get; set; } = "newest";
    public string? RAM { get; set; }
    public string? Color { get; set; }
    public int PageIndex { get; set; } = 1;
    public int PageSize { get; set; } = 12;
}
