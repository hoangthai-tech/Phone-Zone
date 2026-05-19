using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Payment;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Controllers;

[ApiController]
[Route("api/payments")]
public class PaymentsController(IPaymentService paymentService) : ControllerBase
{
    [HttpPost("vnpay/create")]
    [Authorize(Roles = "Customer")]
    public async Task<ActionResult<ApiResponse<VnPayResponseDto>>> CreateVnPayPayment([FromBody] VnPayRequestDto dto)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1";
        var result = await paymentService.CreateVnPayPaymentAsync(dto, ipAddress);
        return Ok(ApiResponse<VnPayResponseDto>.Ok(result));
    }

    [HttpGet("vnpay/return")]
    public async Task<IActionResult> VnPayReturn([FromQuery] Dictionary<string, string> queryParams)
    {
        var success = await paymentService.ProcessVnPayCallbackAsync(queryParams);
        var clientUrl = HttpContext.RequestServices.GetRequiredService<IConfiguration>()["ClientUrl"];
        var redirectUrl = success
            ? $"{clientUrl}/payment-success"
            : $"{clientUrl}/payment-failed";
        return Redirect(redirectUrl);
    }

    [HttpGet("{orderId:guid}")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<PaymentStatusDto>>> GetPaymentStatus(Guid orderId)
    {
        var status = await paymentService.GetPaymentStatusAsync(orderId);
        if (status == null) return NotFound(ApiResponse<PaymentStatusDto>.Fail("Không tìm thấy thông tin thanh toán."));
        return Ok(ApiResponse<PaymentStatusDto>.Ok(status));
    }
}
