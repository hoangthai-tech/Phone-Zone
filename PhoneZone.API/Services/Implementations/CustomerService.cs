using AutoMapper;
using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Data;
using PhoneZone.API.DTOs.Customer;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Services.Implementations;

public class CustomerService(ApplicationDbContext db, IMapper mapper) : ICustomerService
{
    public async Task<CustomerProfileDto?> GetProfileAsync(Guid customerId)
    {
        var customer = await db.Customers.FindAsync(customerId);
        return customer == null ? null : mapper.Map<CustomerProfileDto>(customer);
    }

    public async Task<CustomerProfileDto> UpdateProfileAsync(Guid customerId, UpdateProfileDto dto)
    {
        var customer = await db.Customers.FindAsync(customerId)
            ?? throw new KeyNotFoundException("Khách hàng không tồn tại.");

        if (await db.Customers.AnyAsync(c => c.Phone == dto.Phone && c.CustomerID != customerId))
            throw new InvalidOperationException("Số điện thoại đã được sử dụng.");

        customer.FullName = dto.FullName;
        customer.Phone = dto.Phone;
        customer.Address = dto.Address;
        await db.SaveChangesAsync();
        return mapper.Map<CustomerProfileDto>(customer);
    }

    public async Task ChangePasswordAsync(Guid customerId, ChangePasswordDto dto)
    {
        if (dto.NewPassword != dto.ConfirmPassword)
            throw new InvalidOperationException("Mật khẩu xác nhận không khớp.");

        var customer = await db.Customers.FindAsync(customerId)
            ?? throw new KeyNotFoundException("Khách hàng không tồn tại.");

        if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, customer.PasswordHash))
            throw new UnauthorizedAccessException("Mật khẩu hiện tại không đúng.");

        customer.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword, 12);
        await db.SaveChangesAsync();
    }
}
