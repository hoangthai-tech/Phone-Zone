using PhoneZone.API.DTOs.Payment;

namespace PhoneZone.API.Services.Interfaces;

public interface IPaymentService
{
    Task<VnPayResponseDto> CreateVnPayPaymentAsync(VnPayRequestDto dto, string ipAddress);
    Task<bool> ProcessVnPayCallbackAsync(IDictionary<string, string> queryParams);
    Task<PaymentStatusDto?> GetPaymentStatusAsync(Guid orderId);
}
