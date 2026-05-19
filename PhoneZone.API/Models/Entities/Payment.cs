namespace PhoneZone.API.Models.Entities;

public class Payment
{
    public Guid PaymentID { get; set; } = Guid.NewGuid();
    public Guid OrderID { get; set; }
    public string PaymentMethod { get; set; } = "COD";
    public DateTime? PaymentDate { get; set; }
    public string PaymentStatus { get; set; } = "Pending";
    public string? TransactionID { get; set; }
    public decimal Amount { get; set; }

    public Order Order { get; set; } = null!;
}
