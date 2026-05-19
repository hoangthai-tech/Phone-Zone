namespace PhoneZone.API.Models.Entities;

public class Order
{
    public Guid OrderID { get; set; } = Guid.NewGuid();
    public Guid CustomerID { get; set; }
    public DateTime OrderDate { get; set; } = DateTime.UtcNow;
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = "Pending";
    public string PaymentMethod { get; set; } = "COD";
    public string? ShippingAddress { get; set; }
    public string? ShippingPhone { get; set; }
    public string? ShippingName { get; set; }
    public string? Note { get; set; }

    public Customer Customer { get; set; } = null!;
    public ICollection<OrderDetail> OrderDetails { get; set; } = [];
    public Payment? Payment { get; set; }
}
