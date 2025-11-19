using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;

namespace SnapPos.API.Tests.Fakes;

public class FakeProductRepository : IProductRepository
{
    private readonly List<Product> _products = new();

    public Task<Product?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => Task.FromResult(_products.FirstOrDefault(p => p.Id == id));
    public Task<IEnumerable<Product>> GetAllAsync(CancellationToken cancellationToken = default)
        => Task.FromResult(_products.Where(p => !p.IsDeleted).AsEnumerable());
    public Task<IEnumerable<Product>> FindAsync(System.Linq.Expressions.Expression<Func<Product, bool>> predicate, CancellationToken cancellationToken = default)
        => Task.FromResult(_products.AsQueryable().Where(predicate).AsEnumerable());
    public Task<Product> AddAsync(Product entity, CancellationToken cancellationToken = default)
    { _products.Add(entity); return Task.FromResult(entity); }
    public Task AddRangeAsync(IEnumerable<Product> entities, CancellationToken cancellationToken = default)
    { _products.AddRange(entities); return Task.CompletedTask; }
    public Task UpdateAsync(Product entity, CancellationToken cancellationToken = default) => Task.CompletedTask;
    public Task DeleteAsync(Product entity, CancellationToken cancellationToken = default)
    { _products.Remove(entity); return Task.CompletedTask; }
    public Task<int> CountAsync(System.Linq.Expressions.Expression<Func<Product, bool>>? predicate = null, CancellationToken cancellationToken = default)
        => Task.FromResult(predicate == null ? _products.Count : _products.AsQueryable().Count(predicate));
    public Task<bool> ExistsAsync(System.Linq.Expressions.Expression<Func<Product, bool>> predicate, CancellationToken cancellationToken = default)
        => Task.FromResult(_products.AsQueryable().Any(predicate));

    public Task<Product?> GetBySkuAsync(string sku, CancellationToken cancellationToken = default)
        => Task.FromResult(_products.FirstOrDefault(p => p.Sku == sku));
    public Task<Product?> GetByBarcodeAsync(string barcode, CancellationToken cancellationToken = default)
        => Task.FromResult(_products.FirstOrDefault(p => p.Barcode == barcode));
    public Task<IEnumerable<Product>> GetByCategoryAsync(Guid categoryId, CancellationToken cancellationToken = default)
        => Task.FromResult(_products.Where(p => p.CategoryId == categoryId && !p.IsDeleted).AsEnumerable());
    public Task<IEnumerable<Product>> GetLowStockProductsAsync(CancellationToken cancellationToken = default)
        => Task.FromResult(_products.Where(p => p.StockQuantity < p.MinStockLevel && !p.IsDeleted).AsEnumerable());
    public Task<IEnumerable<Product>> SearchProductsAsync(string searchTerm, CancellationToken cancellationToken = default)
        => Task.FromResult(_products.Where(p => p.Name.Contains(searchTerm, StringComparison.OrdinalIgnoreCase)).AsEnumerable());
}