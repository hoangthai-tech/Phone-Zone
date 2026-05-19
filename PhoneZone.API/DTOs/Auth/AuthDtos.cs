namespace PhoneZone.API.DTOs.Auth;

public record RegisterDto(string FullName, string Phone, string Email, string Password, string? Address);

public record LoginDto(string Email, string Password);

public record StaffLoginDto(string Username, string Password);

public record RefreshTokenDto(string RefreshToken);

public record AuthResponseDto(string AccessToken, string RefreshToken, string Role, Guid UserId, string FullName);

public record StaffDto
{
    public Guid StaffID { get; init; }
    public string FullName { get; init; } = string.Empty;
    public string Username { get; init; } = string.Empty;
    public string Role { get; init; } = string.Empty;
    public DateTime CreatedDate { get; init; }
}
