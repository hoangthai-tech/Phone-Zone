using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Customer;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Controllers;

[ApiController]
[Route("api/customers")]
[Authorize(Roles = "Customer")]
public class CustomersController(ICustomerService customerService) : ControllerBase
{
    private Guid CustomerId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet("profile")]
    public async Task<ActionResult<ApiResponse<CustomerProfileDto>>> GetProfile()
    {
        var profile = await customerService.GetProfileAsync(CustomerId);
        if (profile == null) return NotFound(ApiResponse<CustomerProfileDto>.Fail("Không tìm thấy thông tin."));
        return Ok(ApiResponse<CustomerProfileDto>.Ok(profile));
    }

    [HttpPut("profile")]
    public async Task<ActionResult<ApiResponse<CustomerProfileDto>>> UpdateProfile([FromBody] UpdateProfileDto dto)
    {
        var profile = await customerService.UpdateProfileAsync(CustomerId, dto);
        return Ok(ApiResponse<CustomerProfileDto>.Ok(profile, "Cập nhật thông tin thành công!"));
    }

    [HttpPut("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
    {
        await customerService.ChangePasswordAsync(CustomerId, dto);
        return Ok(ApiResponse<object>.Ok(null!, "Đổi mật khẩu thành công!"));
    }
}
