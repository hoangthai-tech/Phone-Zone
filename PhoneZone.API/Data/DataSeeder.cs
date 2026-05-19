using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Models.Entities;

namespace PhoneZone.API.Data;

public static class DataSeeder
{
    // Fixed product GUIDs
    private static readonly Guid P1 = Guid.Parse("d1000001-0000-0000-0000-000000000000");
    private static readonly Guid P2 = Guid.Parse("d1000002-0000-0000-0000-000000000000");
    private static readonly Guid P3 = Guid.Parse("d1000003-0000-0000-0000-000000000000");
    private static readonly Guid P4 = Guid.Parse("d1000004-0000-0000-0000-000000000000");
    private static readonly Guid P5 = Guid.Parse("d1000005-0000-0000-0000-000000000000");
    private static readonly Guid P6 = Guid.Parse("d1000006-0000-0000-0000-000000000000");
    private static readonly Guid P12 = Guid.Parse("d1000012-0000-0000-0000-000000000000");
    private static readonly Guid P15 = Guid.Parse("d1000015-0000-0000-0000-000000000000");

    private static readonly Guid CustomerA = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
    private static readonly Guid CustomerB = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb");
    private static readonly Guid CustomerC = Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc");

    private static readonly Guid Order1 = Guid.Parse("eeeeeeee-0000-0000-0000-000000000001");
    private static readonly Guid Order2 = Guid.Parse("eeeeeeee-0000-0000-0000-000000000002");
    private static readonly Guid Order3 = Guid.Parse("eeeeeeee-0000-0000-0000-000000000003");
    private static readonly Guid Order4 = Guid.Parse("eeeeeeee-0000-0000-0000-000000000004");
    private static readonly Guid Order5 = Guid.Parse("eeeeeeee-0000-0000-0000-000000000005");

    public static async Task SeedAsync(ApplicationDbContext db)
    {
        await db.Database.MigrateAsync();

        if (!await db.Staff.AnyAsync())
        {
            db.Staff.AddRange(
                new Staff
                {
                    StaffID = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    FullName = "Quan tri vien",
                    Username = "admin@gmail.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin.@1", 12),
                    Role = "Admin",
                    CreatedDate = DateTime.UtcNow
                },
                new Staff
                {
                    StaffID = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                    FullName = "Nhan vien 01",
                    Username = "staff01",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff@123", 12),
                    Role = "Staff",
                    CreatedDate = DateTime.UtcNow
                }
            );
        }

        if (!await db.Customers.AnyAsync())
        {
            db.Customers.AddRange(
                new Customer
                {
                    CustomerID = CustomerA,
                    FullName = "Nguyen Van An",
                    Phone = "0901234567",
                    Email = "nguyenvanan@gmail.com",
                    Address = "123 Nguyen Hue, Quan 1, TP.HCM",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Customer@123", 12),
                    RegisterDate = DateTime.UtcNow.AddDays(-30)
                },
                new Customer
                {
                    CustomerID = CustomerB,
                    FullName = "Tran Thi Bich",
                    Phone = "0912345678",
                    Email = "tranthibich@gmail.com",
                    Address = "456 Le Loi, Quan 3, TP.HCM",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Customer@123", 12),
                    RegisterDate = DateTime.UtcNow.AddDays(-15)
                },
                new Customer
                {
                    CustomerID = CustomerC,
                    FullName = "Le Minh Cuong",
                    Phone = "0923456789",
                    Email = "leminhcuong@gmail.com",
                    Address = "789 Hai Ba Trung, Quan Binh Thanh, TP.HCM",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Customer@123", 12),
                    RegisterDate = DateTime.UtcNow.AddDays(-7)
                }
            );
        }

        if (!await db.Products.AnyAsync())
        {
            var products = new List<Product>
            {
                new() { ProductID = P1, Name = "iPhone 15 Pro Max 256GB", Brand = "Apple", Model = "iPhone 15 Pro Max", Price = 34_990_000, SalePrice = 32_990_000, Stock = 25, Color = "Titan Den", Storage = "256GB", RAM = "8GB", IsFeatured = true, Description = "iPhone 15 Pro Max voi chip A17 Pro manh me, man hinh Super Retina XDR 6.7 inch ProMotion 120Hz, he thong camera 48MP the he moi voi zoom quang 5x, thiet ke titan cao cap nhe va ben hon. Ho tro USB-C 3.0 toc do cao va Action Button tien loi.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/iphone15promax.jpg", ImportDate = DateTime.UtcNow.AddDays(-60) },
                new() { ProductID = P2, Name = "iPhone 15 128GB", Brand = "Apple", Model = "iPhone 15", Price = 22_990_000, SalePrice = 21_490_000, Stock = 40, Color = "Hong", Storage = "128GB", RAM = "6GB", IsFeatured = true, Description = "iPhone 15 trang bi chip A16 Bionic, man hinh Super Retina XDR 6.1 inch, camera chinh 48MP Dynamic Island, cong USB-C va thiet ke mau sac tuoi sang.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/iphone15.jpg", ImportDate = DateTime.UtcNow.AddDays(-55) },
                new() { ProductID = P3, Name = "Samsung Galaxy S24 Ultra 256GB", Brand = "Samsung", Model = "Galaxy S24 Ultra", Price = 33_990_000, SalePrice = 29_990_000, Stock = 20, Color = "Titanium Black", Storage = "256GB", RAM = "12GB", IsFeatured = true, Description = "Samsung Galaxy S24 Ultra voi but S Pen tich hop, chip Snapdragon 8 Gen 3, man hinh Dynamic AMOLED 2X 6.8 inch 120Hz, camera 200MP voi zoom 100x Space Zoom, khung titan cao cap.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/s24ultra.jpg", ImportDate = DateTime.UtcNow.AddDays(-50) },
                new() { ProductID = P4, Name = "Samsung Galaxy S24+ 256GB", Brand = "Samsung", Model = "Galaxy S24+", Price = 26_990_000, SalePrice = 24_490_000, Stock = 30, Color = "Cobalt Violet", Storage = "256GB", RAM = "12GB", IsFeatured = false, Description = "Samsung Galaxy S24+ voi Snapdragon 8 Gen 3, man hinh 6.7 inch QHD+ 120Hz, pin 4900mAh sac nhanh 45W, Galaxy AI tich hop.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/s24plus.jpg", ImportDate = DateTime.UtcNow.AddDays(-48) },
                new() { ProductID = P5, Name = "Xiaomi 14 Ultra 512GB", Brand = "Xiaomi", Model = "Xiaomi 14 Ultra", Price = 29_990_000, SalePrice = 27_990_000, Stock = 15, Color = "Trang Titan", Storage = "512GB", RAM = "16GB", IsFeatured = true, Description = "Xiaomi 14 Ultra voi he thong camera Leica 4 ong kinh, chip Snapdragon 8 Gen 3, man hinh LTPO OLED 6.73 inch 120Hz, pin 5000mAh sac nhanh 90W va sac khong day 80W.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/xiaomi14ultra.jpg", ImportDate = DateTime.UtcNow.AddDays(-40) },
                new() { ProductID = P6, Name = "Xiaomi Redmi Note 13 Pro 256GB", Brand = "Xiaomi", Model = "Redmi Note 13 Pro", Price = 8_990_000, SalePrice = 7_990_000, Stock = 60, Color = "Xanh Bien", Storage = "256GB", RAM = "8GB", IsFeatured = false, Description = "Redmi Note 13 Pro voi chip Snapdragon 7s Gen 2, man hinh AMOLED 6.67 inch 120Hz, camera 200MP, pin 5100mAh sac nhanh 67W, thiet ke mong nhe.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/redminote13pro.jpg", ImportDate = DateTime.UtcNow.AddDays(-35) },
                new() { ProductID = Guid.Parse("d1000007-0000-0000-0000-000000000000"), Name = "OPPO Find X7 Ultra 256GB", Brand = "OPPO", Model = "Find X7 Ultra", Price = 28_990_000, SalePrice = 26_990_000, Stock = 12, Color = "Den Sa Mac", Storage = "256GB", RAM = "16GB", IsFeatured = true, Description = "OPPO Find X7 Ultra voi he thong Hasselblad camera chuyen nghiep, chip Snapdragon 8 Gen 3, man hinh LTPO AMOLED 6.82 inch 120Hz, pin 5000mAh SuperVOOC 100W.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/findx7ultra.jpg", ImportDate = DateTime.UtcNow.AddDays(-30) },
                new() { ProductID = Guid.Parse("d1000008-0000-0000-0000-000000000000"), Name = "OPPO Reno11 F 5G 256GB", Brand = "OPPO", Model = "Reno11 F", Price = 9_990_000, SalePrice = 8_990_000, Stock = 45, Color = "Xanh La Bong", Storage = "256GB", RAM = "8GB", IsFeatured = false, Description = "OPPO Reno11 F 5G voi chip MediaTek Dimensity 7050, man hinh AMOLED 6.7 inch 120Hz, camera 64MP OIS, pin 5000mAh SUPERVOOC 67W, thiet ke mong 7.35mm.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/reno11f.jpg", ImportDate = DateTime.UtcNow.AddDays(-25) },
                new() { ProductID = Guid.Parse("d1000009-0000-0000-0000-000000000000"), Name = "Vivo X100 Pro 256GB", Brand = "Vivo", Model = "X100 Pro", Price = 24_990_000, SalePrice = 22_990_000, Stock = 18, Color = "Asteroid Black", Storage = "256GB", RAM = "12GB", IsFeatured = false, Description = "Vivo X100 Pro voi he thong ZEISS camera tien tien, chip Dimensity 9300, man hinh LTPO AMOLED 6.78 inch 120Hz, pin 5400mAh sac nhanh FlashCharge 100W.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/vivox100pro.jpg", ImportDate = DateTime.UtcNow.AddDays(-20) },
                new() { ProductID = Guid.Parse("d1000010-0000-0000-0000-000000000000"), Name = "Samsung Galaxy A55 5G 256GB", Brand = "Samsung", Model = "Galaxy A55", Price = 11_990_000, SalePrice = 10_490_000, Stock = 50, Color = "Awesome Iceblue", Storage = "256GB", RAM = "8GB", IsFeatured = false, Description = "Samsung Galaxy A55 5G voi chip Exynos 1480, man hinh Super AMOLED 6.6 inch 120Hz, camera 50MP OIS, pin 5000mAh sac nhanh 45W, khung nhom chac chan.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/galaxya55.jpg", ImportDate = DateTime.UtcNow.AddDays(-18) },
                new() { ProductID = Guid.Parse("d1000011-0000-0000-0000-000000000000"), Name = "iPhone 14 128GB", Brand = "Apple", Model = "iPhone 14", Price = 18_990_000, SalePrice = 16_990_000, Stock = 35, Color = "Xanh Duong", Storage = "128GB", RAM = "6GB", IsFeatured = false, Description = "iPhone 14 voi chip A15 Bionic, man hinh Super Retina XDR 6.1 inch, camera 12MP chinh voi chup dem cai tien, tinh nang Phat hien Tai nan va SOS khan cap qua ve tinh.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/iphone14.jpg", ImportDate = DateTime.UtcNow.AddDays(-90) },
                new() { ProductID = P12, Name = "Xiaomi POCO X6 Pro 256GB", Brand = "Xiaomi", Model = "POCO X6 Pro", Price = 10_490_000, SalePrice = 9_490_000, Stock = 40, Color = "Xam Titan", Storage = "256GB", RAM = "12GB", IsFeatured = false, Description = "POCO X6 Pro voi chip MediaTek Dimensity 8300-Ultra, man hinh Flow AMOLED 6.67 inch 144Hz, camera 64MP OIS, pin 5000mAh sac nhanh 67W, hieu nang manh me tam trung.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/pocox6pro.jpg", ImportDate = DateTime.UtcNow.AddDays(-14) },
                new() { ProductID = Guid.Parse("d1000013-0000-0000-0000-000000000000"), Name = "Samsung Galaxy Z Fold5 512GB", Brand = "Samsung", Model = "Galaxy Z Fold5", Price = 42_990_000, SalePrice = 38_990_000, Stock = 8, Color = "Phantom Black", Storage = "512GB", RAM = "12GB", IsFeatured = true, Description = "Samsung Galaxy Z Fold5 — dien thoai gap cao cap voi man hinh gap 7.6 inch QXGA+ 120Hz, chip Snapdragon 8 Gen 2, ban le Flex sieu mong, ho tro but S Pen.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/zfold5.jpg", ImportDate = DateTime.UtcNow.AddDays(-45) },
                new() { ProductID = Guid.Parse("d1000014-0000-0000-0000-000000000000"), Name = "OPPO A98 5G 256GB", Brand = "OPPO", Model = "OPPO A98", Price = 8_490_000, SalePrice = null, Stock = 55, Color = "Cool Black", Storage = "256GB", RAM = "8GB", IsFeatured = false, Description = "OPPO A98 5G voi chip Snapdragon 695, man hinh AMOLED 6.72 inch 120Hz, camera 64MP voi Night Mode 2.0, pin 5000mAh SUPERVOOC 67W, RAM mo rong 8GB.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/oppoa98.jpg", ImportDate = DateTime.UtcNow.AddDays(-10) },
                new() { ProductID = P15, Name = "Vivo V29e 5G 256GB", Brand = "Vivo", Model = "V29e", Price = 7_990_000, SalePrice = 7_490_000, Stock = 48, Color = "Forest Green", Storage = "256GB", RAM = "8GB", IsFeatured = false, Description = "Vivo V29e 5G voi chip Snapdragon 695, man hinh AMOLED 6.67 inch 120Hz, camera selfie 50MP Aura Light, pin 4600mAh FlashCharge 44W, thiet ke mong nhe 7.46mm.", ImageURL = "https://res.cloudinary.com/phonezone/image/upload/v1/phonezone/vivov29e.jpg", ImportDate = DateTime.UtcNow.AddDays(-5) }
            };
            db.Products.AddRange(products);
        }

        await db.SaveChangesAsync();

        if (!await db.Orders.AnyAsync())
        {
            var orders = new List<Order>
            {
                new() { OrderID = Order1, CustomerID = CustomerA, OrderDate = DateTime.UtcNow.AddDays(-20), TotalAmount = 32_990_000, Status = "Delivered", PaymentMethod = "VNPay", ShippingName = "Nguyen Van An", ShippingPhone = "0901234567", ShippingAddress = "123 Nguyen Hue, Quan 1, TP.HCM" },
                new() { OrderID = Order2, CustomerID = CustomerB, OrderDate = DateTime.UtcNow.AddDays(-10), TotalAmount = 24_490_000, Status = "Shipping", PaymentMethod = "COD", ShippingName = "Tran Thi Bich", ShippingPhone = "0912345678", ShippingAddress = "456 Le Loi, Quan 3, TP.HCM" },
                new() { OrderID = Order3, CustomerID = CustomerC, OrderDate = DateTime.UtcNow.AddDays(-5), TotalAmount = 7_490_000, Status = "Confirmed", PaymentMethod = "COD", ShippingName = "Le Minh Cuong", ShippingPhone = "0923456789", ShippingAddress = "789 Hai Ba Trung, Quan Binh Thanh, TP.HCM" },
                new() { OrderID = Order4, CustomerID = CustomerA, OrderDate = DateTime.UtcNow.AddDays(-2), TotalAmount = 27_990_000, Status = "Pending", PaymentMethod = "VNPay", ShippingName = "Nguyen Van An", ShippingPhone = "0901234567", ShippingAddress = "123 Nguyen Hue, Quan 1, TP.HCM" },
                new() { OrderID = Order5, CustomerID = CustomerB, OrderDate = DateTime.UtcNow.AddDays(-25), TotalAmount = 30_980_000, Status = "Cancelled", PaymentMethod = "COD", ShippingName = "Tran Thi Bich", ShippingPhone = "0912345678", ShippingAddress = "456 Le Loi, Quan 3, TP.HCM" }
            };
            db.Orders.AddRange(orders);
            await db.SaveChangesAsync();

            db.OrderDetails.AddRange(
                new OrderDetail { OrderID = Order1, ProductID = P1, Quantity = 1, Price = 32_990_000 },
                new OrderDetail { OrderID = Order2, ProductID = P4, Quantity = 1, Price = 24_490_000 },
                new OrderDetail { OrderID = Order3, ProductID = P15, Quantity = 1, Price = 7_490_000 },
                new OrderDetail { OrderID = Order4, ProductID = P5, Quantity = 1, Price = 27_990_000 },
                new OrderDetail { OrderID = Order5, ProductID = P2, Quantity = 1, Price = 21_490_000 },
                new OrderDetail { OrderID = Order5, ProductID = P12, Quantity = 1, Price = 9_490_000 }
            );

            db.Payments.AddRange(
                new Payment { OrderID = Order1, PaymentMethod = "VNPay", PaymentDate = DateTime.UtcNow.AddDays(-20), PaymentStatus = "Success", Amount = 32_990_000, TransactionID = "VNP20240101001" },
                new Payment { OrderID = Order2, PaymentMethod = "COD", PaymentStatus = "Pending", Amount = 24_490_000 },
                new Payment { OrderID = Order3, PaymentMethod = "COD", PaymentStatus = "Pending", Amount = 7_490_000 },
                new Payment { OrderID = Order4, PaymentMethod = "VNPay", PaymentStatus = "Pending", Amount = 27_990_000 },
                new Payment { OrderID = Order5, PaymentMethod = "COD", PaymentStatus = "Failed", Amount = 30_980_000 }
            );

            await db.SaveChangesAsync();
        }
    }
}
