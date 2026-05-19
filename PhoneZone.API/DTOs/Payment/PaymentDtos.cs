namespace PhoneZone.API.DTOs.Payment;

public class PaymentStatusDto
{
    public Guid PaymentID { get; set; }
    public Guid OrderID { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public string PaymentStatus { get; set; } = string.Empty;
    public DateTime? PaymentDate { get; set; }
    public decimal Amount { get; set; }
    public string? TransactionID { get; set; }
}

public class VnPayRequestDto
{
    public Guid OrderID { get; set; }
    public decimal Amount { get; set; }
    public string OrderInfo { get; set; } = string.Empty;
    public string ReturnUrl { get; set; } = string.Empty;
}

public class VnPayResponseDto
{
    public string PaymentUrl { get; set; } = string.Empty;
}
