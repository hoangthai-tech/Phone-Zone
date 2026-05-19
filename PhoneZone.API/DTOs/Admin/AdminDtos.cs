namespace PhoneZone.API.DTOs.Admin;

public class DashboardDto
{
    public decimal TodayRevenue { get; set; }
    public int TodayOrders { get; set; }
    public int TotalProducts { get; set; }
    public int NewCustomersThisMonth { get; set; }
    public int LowStockCount { get; set; }
    public List<RevenueChartDto> RevenueChart { get; set; } = [];
    public List<RecentOrderDto> RecentOrders { get; set; } = [];
}

public class RevenueChartDto
{
    public string Date { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
    public int OrderCount { get; set; }
}

public class RecentOrderDto
{
    public Guid OrderID { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
}

public record CreateStaffDto(string FullName, string Username, string Password, string Role);

public record UpdateStaffRoleDto(string Role);
