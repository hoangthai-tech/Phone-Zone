using AutoMapper;
using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Data;
using PhoneZone.API.DTOs.Cart;
using PhoneZone.API.Models.Entities;
using PhoneZone.API.Repositories.Interfaces;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Services.Implementations;

public class CartService(IUnitOfWork uow, IMapper mapper, ApplicationDbContext db) : ICartService
{
    public async Task<List<CartItemDto>> GetCartAsync(Guid customerId)
    {
        var items = await uow.Carts.GetCartByCustomerAsync(customerId);
        return mapper.Map<List<CartItemDto>>(items);
    }

    public async Task<CartItemDto> AddToCartAsync(Guid customerId, AddToCartDto dto)
    {
        var product = await db.Products.FindAsync(dto.ProductID)
            ?? throw new KeyNotFoundException("Sản phẩm không tồn tại.");

        if (product.Stock < dto.Quantity)
            throw new InvalidOperationException($"Sản phẩm chỉ còn {product.Stock} chiếc.");

        var existing = await uow.Carts.GetCartItemAsync(customerId, dto.ProductID);
        if (existing != null)
        {
            var newQty = existing.Quantity + dto.Quantity;
            if (product.Stock < newQty)
                throw new InvalidOperationException($"Sản phẩm chỉ còn {product.Stock} chiếc.");
            existing.Quantity = newQty;
            uow.Carts.Update(existing);
            await uow.SaveChangesAsync();
            existing.Product = product;
            return mapper.Map<CartItemDto>(existing);
        }

        var cart = new Cart { CustomerID = customerId, ProductID = dto.ProductID, Quantity = dto.Quantity };
        await uow.Carts.AddAsync(cart);
        await uow.SaveChangesAsync();
        cart.Product = product;
        return mapper.Map<CartItemDto>(cart);
    }

    public async Task<CartItemDto> UpdateCartAsync(Guid cartId, Guid customerId, UpdateCartDto dto)
    {
        var cart = await db.Carts.Include(c => c.Product)
            .FirstOrDefaultAsync(c => c.CartID == cartId && c.CustomerID == customerId)
            ?? throw new KeyNotFoundException("Không tìm thấy sản phẩm trong giỏ hàng.");

        if (cart.Product.Stock < dto.Quantity)
            throw new InvalidOperationException($"Sản phẩm chỉ còn {cart.Product.Stock} chiếc.");

        cart.Quantity = dto.Quantity;
        await uow.SaveChangesAsync();
        return mapper.Map<CartItemDto>(cart);
    }

    public async Task RemoveFromCartAsync(Guid cartId, Guid customerId)
    {
        var cart = await db.Carts.FirstOrDefaultAsync(c => c.CartID == cartId && c.CustomerID == customerId)
            ?? throw new KeyNotFoundException("Không tìm thấy sản phẩm trong giỏ hàng.");
        uow.Carts.Remove(cart);
        await uow.SaveChangesAsync();
    }

    public async Task ClearCartAsync(Guid customerId)
    {
        await uow.Carts.ClearCartAsync(customerId);
        await uow.SaveChangesAsync();
    }
}
