namespace PhoneZone.API.Models.Entities;

public class Cart
{
    public Guid CartID { get; set; } = Guid.NewGuid();
    public Guid CustomerID { get; set; }
    public Guid ProductID { get; set; }
    public int Quantity { get; set; }
    public DateTime AddedDate { get; set; } = DateTime.UtcNow;

    public Customer Customer { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
