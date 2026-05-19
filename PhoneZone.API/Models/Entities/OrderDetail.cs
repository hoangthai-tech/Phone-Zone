namespace PhoneZone.API.Models.Entities;

public class OrderDetail
{
    public Guid OrderDetailID { get; set; } = Guid.NewGuid();
    public Guid OrderID { get; set; }
    public Guid ProductID { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }

    public Order Order { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
