using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;
using System.Linq.Expressions;

namespace SnapPos.API.Tests.Fakes;

public class FakeCategoryRepository : ICategoryRepository
{
    private readonly List<Category> _categories = new();
    public Task<Category?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) => Task.FromResult(_categories.FirstOrDefault(c => c.Id == id));
    public Task<IEnumerable<Category>> GetAllAsync(CancellationToken cancellationToken = default) => Task.FromResult(_categories.AsEnumerable());
    public Task<IEnumerable<Category>> FindAsync(Expression<Func<Category, bool>> predicate, CancellationToken cancellationToken = default) => Task.FromResult(_categories.AsQueryable().Where(predicate).AsEnumerable());
    public Task<Category> AddAsync(Category entity, CancellationToken cancellationToken = default) { _categories.Add(entity); return Task.FromResult(entity); }
    public Task AddRangeAsync(IEnumerable<Category> entities, CancellationToken cancellationToken = default) { _categories.AddRange(entities); return Task.CompletedTask; }
    public Task UpdateAsync(Category entity, CancellationToken cancellationToken = default) => Task.CompletedTask;
    public Task DeleteAsync(Category entity, CancellationToken cancellationToken = default) { _categories.Remove(entity); return Task.CompletedTask; }
    public Task<int> CountAsync(Expression<Func<Category, bool>>? predicate = null, CancellationToken cancellationToken = default) => Task.FromResult(predicate == null ? _categories.Count : _categories.AsQueryable().Count(predicate));
    public Task<bool> ExistsAsync(Expression<Func<Category, bool>> predicate, CancellationToken cancellationToken = default) => Task.FromResult(_categories.AsQueryable().Any(predicate));
    public Task<IEnumerable<Category>> GetActiveCategoriesAsync(CancellationToken cancellationToken = default) => Task.FromResult(_categories.Where(c => c.IsActive).AsEnumerable());
}