namespace PhoneZone.API.DTOs.Customer;

public class CustomerProfileDto
{
    public Guid CustomerID { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Address { get; set; }
    public DateTime RegisterDate { get; set; }
}

public record UpdateProfileDto(string FullName, string Phone, string? Address);

public record ChangePasswordDto(string CurrentPassword, string NewPassword, string ConfirmPassword);
