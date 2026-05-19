using PhoneZone.API.DTOs.Customer;

namespace PhoneZone.API.Services.Interfaces;

public interface ICustomerService
{
    Task<CustomerProfileDto?> GetProfileAsync(Guid customerId);
    Task<CustomerProfileDto> UpdateProfileAsync(Guid customerId, UpdateProfileDto dto);
    Task ChangePasswordAsync(Guid customerId, ChangePasswordDto dto);
}
