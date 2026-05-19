namespace PhoneZone.API.Models.Entities;

public class Product
{
    public Guid ProductID { get; set; } = Guid.NewGuid();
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
    public bool IsDeleted { get; set; }
    public DateTime ImportDate { get; set; } = DateTime.UtcNow;

    public ICollection<Cart> Carts { get; set; } = [];
    public ICollection<OrderDetail> OrderDetails { get; set; } = [];
}
