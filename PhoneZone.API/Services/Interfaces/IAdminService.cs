using PhoneZone.API.DTOs.Admin;
using PhoneZone.API.DTOs.Auth;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Customer;

namespace PhoneZone.API.Services.Interfaces;

public interface IAdminService
{
    Task<DashboardDto> GetDashboardAsync();
    Task<PagedResult<CustomerProfileDto>> GetCustomersAsync(string? search, int page, int pageSize);
    Task<List<StaffDto>> GetStaffAsync();
    Task<StaffDto> CreateStaffAsync(CreateStaffDto dto);
    Task<StaffDto> UpdateStaffRoleAsync(Guid staffId, string role);
}
