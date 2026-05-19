namespace PhoneZone.API.DTOs.Cart;

public class CartItemDto
{
    public Guid CartID { get; set; }
    public Guid ProductID { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string? ProductImage { get; set; }
    public string Brand { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public int Stock { get; set; }
    public decimal SubTotal => Price * Quantity;
}

public record AddToCartDto(Guid ProductID, int Quantity);

public record UpdateCartDto(int Quantity);
