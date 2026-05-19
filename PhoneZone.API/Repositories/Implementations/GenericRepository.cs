using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using PhoneZone.API.Data;
using PhoneZone.API.Repositories.Interfaces;

namespace PhoneZone.API.Repositories.Implementations;

public class GenericRepository<T>(ApplicationDbContext db) : IGenericRepository<T> where T : class
{
    protected readonly DbSet<T> _set = db.Set<T>();

    public async Task<T?> GetByIdAsync(Guid id) => await _set.FindAsync(id);

    public async Task<IEnumerable<T>> GetAllAsync() => await _set.ToListAsync();

    public async Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> predicate) =>
        await _set.Where(predicate).ToListAsync();

    public async Task AddAsync(T entity) => await _set.AddAsync(entity);

    public void Update(T entity) => _set.Update(entity);

    public void Remove(T entity) => _set.Remove(entity);

    public async Task<int> CountAsync(Expression<Func<T, bool>>? predicate = null) =>
        predicate == null ? await _set.CountAsync() : await _set.CountAsync(predicate);
}
