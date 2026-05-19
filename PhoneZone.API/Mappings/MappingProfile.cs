using AutoMapper;
using PhoneZone.API.DTOs.Auth;
using PhoneZone.API.DTOs.Cart;
using PhoneZone.API.DTOs.Customer;
using PhoneZone.API.DTOs.Order;
using PhoneZone.API.DTOs.Product;
using PhoneZone.API.Models.Entities;

namespace PhoneZone.API.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Customer, CustomerProfileDto>();
        CreateMap<RegisterDto, Customer>()
            .ForMember(d => d.PasswordHash, opt => opt.Ignore());

        CreateMap<Product, ProductDto>()
            .ForMember(d => d.DiscountPercent, opt => opt.MapFrom(s =>
                s.SalePrice.HasValue && s.Price > 0
                    ? (int)Math.Round((s.Price - s.SalePrice.Value) / s.Price * 100)
                    : 0));
        CreateMap<CreateProductDto, Product>();
        CreateMap<UpdateProductDto, Product>()
            .ForAllMembers(opt => opt.Condition((src, dest, srcMember) => srcMember != null));

        CreateMap<Cart, CartItemDto>()
            .ForMember(d => d.ProductName, opt => opt.MapFrom(s => s.Product.Name))
            .ForMember(d => d.ProductImage, opt => opt.MapFrom(s => s.Product.ImageURL))
            .ForMember(d => d.Price, opt => opt.MapFrom(s => s.Product.SalePrice ?? s.Product.Price))
            .ForMember(d => d.Brand, opt => opt.MapFrom(s => s.Product.Brand))
            .ForMember(d => d.Stock, opt => opt.MapFrom(s => s.Product.Stock));

        CreateMap<Order, OrderDto>()
            .ForMember(d => d.CustomerName, opt => opt.MapFrom(s => s.Customer.FullName))
            .ForMember(d => d.CustomerEmail, opt => opt.MapFrom(s => s.Customer.Email));
        CreateMap<OrderDetail, OrderDetailDto>()
            .ForMember(d => d.ProductName, opt => opt.MapFrom(s => s.Product.Name))
            .ForMember(d => d.ProductImage, opt => opt.MapFrom(s => s.Product.ImageURL));

        CreateMap<Staff, StaffDto>();
    }
}
