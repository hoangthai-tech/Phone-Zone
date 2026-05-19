using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhoneZone.API.DTOs.Admin;
using PhoneZone.API.DTOs.Auth;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Customer;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin,Staff")]
public class AdminController(IAdminService adminService) : ControllerBase
{
    [HttpGet("dashboard")]
    public async Task<ActionResult<ApiResponse<DashboardDto>>> GetDashboard()
    {
        var dashboard = await adminService.GetDashboardAsync();
        return Ok(ApiResponse<DashboardDto>.Ok(dashboard));
    }

    [HttpGet("customers")]
    public async Task<ActionResult<ApiResponse<PagedResult<CustomerProfileDto>>>> GetCustomers(
        [FromQuery] string? search, [FromQuery] int page = 1, [FromQuery] int pageSize = 15)
    {
        var customers = await adminService.GetCustomersAsync(search, page, pageSize);
        return Ok(ApiResponse<PagedResult<CustomerProfileDto>>.Ok(customers));
    }

    [HttpGet("staff")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<List<StaffDto>>>> GetStaff()
    {
        var staff = await adminService.GetStaffAsync();
        return Ok(ApiResponse<List<StaffDto>>.Ok(staff));
    }

    [HttpPost("staff")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<StaffDto>>> CreateStaff([FromBody] CreateStaffDto dto)
    {
        var staff = await adminService.CreateStaffAsync(dto);
        return Ok(ApiResponse<StaffDto>.Ok(staff, "Thêm nhân viên thành công!"));
    }

    [HttpPut("staff/{id:guid}/role")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<StaffDto>>> UpdateRole(Guid id, [FromBody] UpdateStaffRoleDto dto)
    {
        var staff = await adminService.UpdateStaffRoleAsync(id, dto.Role);
        return Ok(ApiResponse<StaffDto>.Ok(staff, "Cập nhật vai trò thành công!"));
    }
}
