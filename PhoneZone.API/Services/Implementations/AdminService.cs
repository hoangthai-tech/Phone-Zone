using AutoMapper;
using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Data;
using PhoneZone.API.DTOs.Admin;
using PhoneZone.API.DTOs.Auth;
using PhoneZone.API.DTOs.Common;
using PhoneZone.API.DTOs.Customer;
using PhoneZone.API.Models.Entities;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Services.Implementations;

public class AdminService(ApplicationDbContext db, IMapper mapper) : IAdminService
{
    public async Task<DashboardDto> GetDashboardAsync()
    {
        var today = DateTime.UtcNow.Date;
        var monthStart = new DateTime(today.Year, today.Month, 1);
        var sevenDaysAgo = today.AddDays(-6);

        var todayOrders = await db.Orders
            .Where(o => o.OrderDate >= today && o.Status != "Cancelled")
            .ToListAsync();

        var revenueChart = await db.Orders
            .Where(o => o.OrderDate >= sevenDaysAgo && o.Status == "Delivered")
            .GroupBy(o => o.OrderDate.Date)
            .Select(g => new RevenueChartDto
            {
                Date = g.Key.ToString("dd/MM"),
                Revenue = g.Sum(o => o.TotalAmount),
                OrderCount = g.Count()
            })
            .OrderBy(r => r.Date)
            .ToListAsync();

        var recentOrders = await db.Orders
            .Include(o => o.Customer)
            .OrderByDescending(o => o.OrderDate)
            .Take(10)
            .Select(o => new RecentOrderDto
            {
                OrderID = o.OrderID,
                CustomerName = o.Customer.FullName,
                TotalAmount = o.TotalAmount,
                Status = o.Status,
                OrderDate = o.OrderDate
            })
            .ToListAsync();

        return new DashboardDto
        {
            TodayRevenue = todayOrders.Where(o => o.Status == "Delivered").Sum(o => o.TotalAmount),
            TodayOrders = todayOrders.Count,
            TotalProducts = await db.Products.CountAsync(),
            NewCustomersThisMonth = await db.Customers.CountAsync(c => c.RegisterDate >= monthStart),
            LowStockCount = await db.Products.CountAsync(p => p.Stock <= 5 && !p.IsDeleted),
            RevenueChart = revenueChart,
            RecentOrders = recentOrders
        };
    }

    public async Task<PagedResult<CustomerProfileDto>> GetCustomersAsync(string? search, int page, int pageSize)
    {
        var query = db.Customers.AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(c => c.FullName.Contains(search) || c.Email.Contains(search) || c.Phone.Contains(search));

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(c => c.RegisterDate)
            .Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PagedResult<CustomerProfileDto>
        {
            Data = mapper.Map<List<CustomerProfileDto>>(items),
            PageIndex = page, PageSize = pageSize, TotalCount = total
        };
    }

    public async Task<List<StaffDto>> GetStaffAsync() =>
        mapper.Map<List<StaffDto>>(await db.Staff.OrderBy(s => s.CreatedDate).ToListAsync());

    public async Task<StaffDto> CreateStaffAsync(CreateStaffDto dto)
    {
        if (await db.Staff.AnyAsync(s => s.Username == dto.Username))
            throw new InvalidOperationException("Tên đăng nhập đã tồn tại.");

        var staff = new Staff
        {
            FullName = dto.FullName,
            Username = dto.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password, 12),
            Role = dto.Role
        };

        db.Staff.Add(staff);
        await db.SaveChangesAsync();
        return mapper.Map<StaffDto>(staff);
    }

    public async Task<StaffDto> UpdateStaffRoleAsync(Guid staffId, string role)
    {
        var staff = await db.Staff.FindAsync(staffId)
            ?? throw new KeyNotFoundException("Nhân viên không tồn tại.");
        staff.Role = role;
        await db.SaveChangesAsync();
        return mapper.Map<StaffDto>(staff);
    }
}
