using Microsoft.EntityFrameworkCore;
using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;
using SnapPos.Infrastructure.Persistence.DbContexts;

namespace SnapPos.Infrastructure.Repositories;

public class ProductRepository : Repository<Product>, IProductRepository
{
    public ProductRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<Product?> GetBySkuAsync(string sku, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Sku == sku, cancellationToken);
    }

    public async Task<Product?> GetByBarcodeAsync(string barcode, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Barcode == barcode, cancellationToken);
    }

    public async Task<IEnumerable<Product>> GetByCategoryAsync(Guid categoryId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(p => p.Category)
            .Where(p => p.CategoryId == categoryId && p.IsActive)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Product>> GetLowStockProductsAsync(CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.MinStockLevel.HasValue && p.StockQuantity <= p.MinStockLevel)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Product>> SearchProductsAsync(string searchTerm, CancellationToken cancellationToken = default)
    {
        var lowerSearchTerm = searchTerm.ToLower();
        return await _dbSet
            .Include(p => p.Category)
            .Where(p => p.IsActive &&
                   (p.Name.ToLower().Contains(lowerSearchTerm) ||
                    p.Sku.ToLower().Contains(lowerSearchTerm) ||
                    (p.Barcode != null && p.Barcode.ToLower().Contains(lowerSearchTerm))))
            .ToListAsync(cancellationToken);
    }
}
