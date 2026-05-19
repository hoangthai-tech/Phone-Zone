using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Data;
using PhoneZone.API.DTOs.Payment;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Services.Implementations;

public class PaymentService(ApplicationDbContext db, IConfiguration config) : IPaymentService
{
    public async Task<VnPayResponseDto> CreateVnPayPaymentAsync(VnPayRequestDto dto, string ipAddress)
    {
        var vnpUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
        var tmnCode = config["VnPay:TmnCode"] ?? "PHONEZONE";
        var hashSecret = config["VnPay:HashSecret"] ?? "PHONEZONE_HASH_SECRET_KEY";

        var orderId = dto.OrderID.ToString("N")[..8].ToUpper();
        var amount = (long)(dto.Amount * 100);

        var vnpParams = new SortedDictionary<string, string>
        {
            ["vnp_Version"] = "2.1.0",
            ["vnp_Command"] = "pay",
            ["vnp_TmnCode"] = tmnCode,
            ["vnp_Amount"] = amount.ToString(),
            ["vnp_CurrCode"] = "VND",
            ["vnp_TxnRef"] = orderId,
            ["vnp_OrderInfo"] = Uri.EscapeDataString(dto.OrderInfo),
            ["vnp_OrderType"] = "billpayment",
            ["vnp_Locale"] = "vn",
            ["vnp_ReturnUrl"] = dto.ReturnUrl,
            ["vnp_IpAddr"] = ipAddress,
            ["vnp_CreateDate"] = DateTime.Now.ToString("yyyyMMddHHmmss"),
            ["vnp_ExpireDate"] = DateTime.Now.AddMinutes(15).ToString("yyyyMMddHHmmss")
        };

        var signData = string.Join("&", vnpParams.Select(kv => $"{kv.Key}={kv.Value}"));
        var signature = HmacSha512(hashSecret, signData);

        var paymentUrl = vnpUrl + "?" + string.Join("&", vnpParams.Select(kv => $"{kv.Key}={kv.Value}")) + $"&vnp_SecureHash={signature}";

        return new VnPayResponseDto { PaymentUrl = paymentUrl };
    }

    public async Task<bool> ProcessVnPayCallbackAsync(IDictionary<string, string> queryParams)
    {
        var hashSecret = config["VnPay:HashSecret"] ?? "PHONEZONE_HASH_SECRET_KEY";
        queryParams.TryGetValue("vnp_SecureHash", out var vnpSecureHash); vnpSecureHash ??= "";
        queryParams.TryGetValue("vnp_ResponseCode", out var responseCode); responseCode ??= "";
        queryParams.TryGetValue("vnp_TxnRef", out var txnRef); txnRef ??= "";
        queryParams.TryGetValue("vnp_TransactionNo", out var transactionId); transactionId ??= "";

        var signParams = queryParams
            .Where(kv => kv.Key.StartsWith("vnp_") && kv.Key != "vnp_SecureHash")
            .OrderBy(kv => kv.Key)
            .ToDictionary(kv => kv.Key, kv => kv.Value);

        var signData = string.Join("&", signParams.Select(kv => $"{kv.Key}={kv.Value}"));
        var expectedHash = HmacSha512(hashSecret, signData);

        if (!expectedHash.Equals(vnpSecureHash, StringComparison.OrdinalIgnoreCase))
            return false;

        if (responseCode != "00") return false;

        var order = await db.Orders
            .FirstOrDefaultAsync(o => o.OrderID.ToString("N").StartsWith(txnRef.ToLower()));

        if (order == null) return false;

        var payment = await db.Payments.FirstOrDefaultAsync(p => p.OrderID == order.OrderID);
        if (payment != null)
        {
            payment.PaymentStatus = "Success";
            payment.PaymentDate = DateTime.UtcNow;
            payment.TransactionID = transactionId;
            order.Status = "Confirmed";
            await db.SaveChangesAsync();
        }

        return true;
    }

    public async Task<PaymentStatusDto?> GetPaymentStatusAsync(Guid orderId)
    {
        var payment = await db.Payments.FirstOrDefaultAsync(p => p.OrderID == orderId);
        if (payment == null) return null;

        return new PaymentStatusDto
        {
            PaymentID = payment.PaymentID,
            OrderID = payment.OrderID,
            PaymentMethod = payment.PaymentMethod,
            PaymentStatus = payment.PaymentStatus,
            PaymentDate = payment.PaymentDate,
            Amount = payment.Amount,
            TransactionID = payment.TransactionID
        };
    }

    private static string HmacSha512(string key, string data)
    {
        using var hmac = new HMACSHA512(Encoding.UTF8.GetBytes(key));
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(data));
        return BitConverter.ToString(hash).Replace("-", "").ToLower();
    }
}
