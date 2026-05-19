using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Models.Entities;

namespace PhoneZone.API.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Cart> Carts => Set<Cart>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderDetail> OrderDetails => Set<OrderDetail>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Staff> Staff => Set<Staff>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Customer>(e =>
        {
            e.HasKey(x => x.CustomerID);
            e.Property(x => x.FullName).HasMaxLength(100).IsRequired();
            e.Property(x => x.Phone).HasMaxLength(15).IsRequired();
            e.Property(x => x.Email).HasMaxLength(100).IsRequired();
            e.Property(x => x.Address).HasMaxLength(255);
            e.Property(x => x.PasswordHash).HasMaxLength(255).IsRequired();
            e.HasIndex(x => x.Phone).IsUnique();
            e.HasIndex(x => x.Email).IsUnique();
        });

        modelBuilder.Entity<Product>(e =>
        {
            e.HasKey(x => x.ProductID);
            e.Property(x => x.Name).HasMaxLength(150).IsRequired();
            e.Property(x => x.Brand).HasMaxLength(50).IsRequired();
            e.Property(x => x.Model).HasMaxLength(100).IsRequired();
            e.Property(x => x.Price).HasPrecision(18, 2).IsRequired();
            e.Property(x => x.SalePrice).HasPrecision(18, 2);
            e.Property(x => x.ImageURL).HasMaxLength(500);
            e.Property(x => x.Color).HasMaxLength(50);
            e.Property(x => x.Storage).HasMaxLength(20);
            e.Property(x => x.RAM).HasMaxLength(20);
            e.HasQueryFilter(x => !x.IsDeleted);
        });

        modelBuilder.Entity<Cart>(e =>
        {
            e.HasKey(x => x.CartID);
            e.HasOne(x => x.Customer).WithMany(x => x.Carts).HasForeignKey(x => x.CustomerID).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Product).WithMany(x => x.Carts).HasForeignKey(x => x.ProductID).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Order>(e =>
        {
            e.HasKey(x => x.OrderID);
            e.Property(x => x.TotalAmount).HasPrecision(18, 2).IsRequired();
            e.Property(x => x.Status).HasMaxLength(30).IsRequired();
            e.Property(x => x.PaymentMethod).HasMaxLength(30).IsRequired();
            e.Property(x => x.ShippingAddress).HasMaxLength(255);
            e.Property(x => x.ShippingPhone).HasMaxLength(15);
            e.Property(x => x.ShippingName).HasMaxLength(100);
            e.HasOne(x => x.Customer).WithMany(x => x.Orders).HasForeignKey(x => x.CustomerID).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<OrderDetail>(e =>
        {
            e.HasKey(x => x.OrderDetailID);
            e.Property(x => x.Price).HasPrecision(18, 2).IsRequired();
            e.HasOne(x => x.Order).WithMany(x => x.OrderDetails).HasForeignKey(x => x.OrderID).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Product).WithMany(x => x.OrderDetails).HasForeignKey(x => x.ProductID).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Payment>(e =>
        {
            e.HasKey(x => x.PaymentID);
            e.Property(x => x.PaymentMethod).HasMaxLength(30).IsRequired();
            e.Property(x => x.PaymentStatus).HasMaxLength(20).IsRequired();
            e.Property(x => x.TransactionID).HasMaxLength(100);
            e.Property(x => x.Amount).HasPrecision(18, 2).IsRequired();
            e.HasOne(x => x.Order).WithOne(x => x.Payment).HasForeignKey<Payment>(x => x.OrderID).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(x => x.OrderID).IsUnique();
        });

        modelBuilder.Entity<Staff>(e =>
        {
            e.HasKey(x => x.StaffID);
            e.Property(x => x.FullName).HasMaxLength(100).IsRequired();
            e.Property(x => x.Username).HasMaxLength(50).IsRequired();
            e.Property(x => x.PasswordHash).HasMaxLength(255).IsRequired();
            e.Property(x => x.Role).HasMaxLength(20).IsRequired();
            e.HasIndex(x => x.Username).IsUnique();
        });
    }
}
