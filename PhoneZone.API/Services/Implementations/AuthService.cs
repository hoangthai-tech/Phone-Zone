using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PhoneZone.API.Data;
using PhoneZone.API.DTOs.Auth;
using PhoneZone.API.Models.Entities;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Services.Implementations;

public class AuthService(ApplicationDbContext db, IConfiguration config) : IAuthService
{
    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        if (await db.Customers.AnyAsync(c => c.Email == dto.Email))
            throw new InvalidOperationException("Email đã được sử dụng.");

        if (await db.Customers.AnyAsync(c => c.Phone == dto.Phone))
            throw new InvalidOperationException("Số điện thoại đã được sử dụng.");

        var customer = new Customer
        {
            FullName = dto.FullName,
            Phone = dto.Phone,
            Email = dto.Email,
            Address = dto.Address,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password, 12)
        };

        db.Customers.Add(customer);
        await db.SaveChangesAsync();

        return await GenerateCustomerTokens(customer);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var customer = await db.Customers.FirstOrDefaultAsync(c => c.Email == dto.Email)
            ?? throw new UnauthorizedAccessException("Email hoặc mật khẩu không đúng.");

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, customer.PasswordHash))
            throw new UnauthorizedAccessException("Email hoặc mật khẩu không đúng.");

        return await GenerateCustomerTokens(customer);
    }

    public async Task<AuthResponseDto> StaffLoginAsync(StaffLoginDto dto)
    {
        var staff = await db.Staff.FirstOrDefaultAsync(s => s.Username == dto.Username)
            ?? throw new UnauthorizedAccessException("Tên đăng nhập hoặc mật khẩu không đúng.");

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, staff.PasswordHash))
            throw new UnauthorizedAccessException("Tên đăng nhập hoặc mật khẩu không đúng.");

        return await GenerateStaffTokens(staff);
    }

    public async Task<AuthResponseDto> RefreshTokenAsync(string refreshToken)
    {
        var customer = await db.Customers.FirstOrDefaultAsync(c =>
            c.RefreshToken == refreshToken && c.RefreshTokenExpiry > DateTime.UtcNow);

        if (customer != null)
            return await GenerateCustomerTokens(customer);

        var staff = await db.Staff.FirstOrDefaultAsync(s =>
            s.RefreshToken == refreshToken && s.RefreshTokenExpiry > DateTime.UtcNow)
            ?? throw new UnauthorizedAccessException("Refresh token không hợp lệ hoặc đã hết hạn.");

        return await GenerateStaffTokens(staff);
    }

    public async Task LogoutAsync(string refreshToken, bool isStaff)
    {
        if (isStaff)
        {
            var staff = await db.Staff.FirstOrDefaultAsync(s => s.RefreshToken == refreshToken);
            if (staff != null) { staff.RefreshToken = null; staff.RefreshTokenExpiry = null; }
        }
        else
        {
            var customer = await db.Customers.FirstOrDefaultAsync(c => c.RefreshToken == refreshToken);
            if (customer != null) { customer.RefreshToken = null; customer.RefreshTokenExpiry = null; }
        }
        await db.SaveChangesAsync();
    }

    private async Task<AuthResponseDto> GenerateCustomerTokens(Customer customer)
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, customer.CustomerID.ToString()),
            new Claim(ClaimTypes.Email, customer.Email),
            new Claim(ClaimTypes.Name, customer.FullName),
            new Claim(ClaimTypes.Role, "Customer")
        };

        var accessToken = CreateJwt(claims);
        var refreshToken = GenerateRefreshToken();

        customer.RefreshToken = refreshToken;
        customer.RefreshTokenExpiry = DateTime.UtcNow.AddDays(config.GetValue<int>("Jwt:RefreshTokenExpiryDays"));
        await db.SaveChangesAsync();

        return new AuthResponseDto(accessToken, refreshToken, "Customer", customer.CustomerID, customer.FullName);
    }

    private async Task<AuthResponseDto> GenerateStaffTokens(Staff staff)
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, staff.StaffID.ToString()),
            new Claim(ClaimTypes.Name, staff.Username),
            new Claim("fullName", staff.FullName),
            new Claim(ClaimTypes.Role, staff.Role)
        };

        var accessToken = CreateJwt(claims);
        var refreshToken = GenerateRefreshToken();

        staff.RefreshToken = refreshToken;
        staff.RefreshTokenExpiry = DateTime.UtcNow.AddDays(config.GetValue<int>("Jwt:RefreshTokenExpiryDays"));
        await db.SaveChangesAsync();

        return new AuthResponseDto(accessToken, refreshToken, staff.Role, staff.StaffID, staff.FullName);
    }

    private string CreateJwt(IEnumerable<Claim> claims)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:SecretKey"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: config["Jwt:Issuer"],
            audience: config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(config.GetValue<int>("Jwt:AccessTokenExpiryMinutes")),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateRefreshToken()
    {
        var bytes = new byte[64];
        RandomNumberGenerator.Fill(bytes);
        return Convert.ToBase64String(bytes);
    }
}
