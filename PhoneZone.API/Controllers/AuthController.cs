using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PhoneZone.API.DTOs.Auth;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(IAuthService authService) : ControllerBase
{
    [HttpPost("register")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Register([FromBody] RegisterDto dto)
    {
        var result = await authService.RegisterAsync(dto);
        return Ok(ApiResponse<AuthResponseDto>.Ok(result, "Đăng ký thành công!"));
    }

    [HttpPost("login")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Login([FromBody] LoginDto dto)
    {
        var result = await authService.LoginAsync(dto);
        return Ok(ApiResponse<AuthResponseDto>.Ok(result, "Đăng nhập thành công!"));
    }

    [HttpPost("staff/login")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<ApiResponse<AuthResponseDto>>> StaffLogin([FromBody] StaffLoginDto dto)
    {
        var result = await authService.StaffLoginAsync(dto);
        return Ok(ApiResponse<AuthResponseDto>.Ok(result, "Đăng nhập thành công!"));
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Refresh([FromBody] RefreshTokenDto dto)
    {
        var result = await authService.RefreshTokenAsync(dto.RefreshToken);
        return Ok(ApiResponse<AuthResponseDto>.Ok(result));
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout([FromBody] RefreshTokenDto dto, [FromQuery] bool isStaff = false)
    {
        await authService.LogoutAsync(dto.RefreshToken, isStaff);
        return Ok(ApiResponse<object>.Ok(null!, "Đăng xuất thành công!"));
    }
}
