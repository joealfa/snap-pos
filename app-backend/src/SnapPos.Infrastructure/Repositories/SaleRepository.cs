using Microsoft.EntityFrameworkCore;
using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;
using SnapPos.Domain.Enums;
using SnapPos.Infrastructure.Persistence.DbContexts;

namespace SnapPos.Infrastructure.Repositories;

public class SaleRepository : Repository<Sale>, ISaleRepository
{
    public SaleRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<Sale?> GetBySaleNumberAsync(string saleNumber, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(s => s.Customer)
            .Include(s => s.SaleItems)
                .ThenInclude(si => si.Product)
            .Include(s => s.Payments)
            .FirstOrDefaultAsync(s => s.SaleNumber == saleNumber, cancellationToken);
    }

    public async Task<Sale?> GetWithDetailsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(s => s.Customer)
            .Include(s => s.SaleItems)
                .ThenInclude(si => si.Product)
                    .ThenInclude(p => p.Category)
            .Include(s => s.Payments)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
    }

    public async Task<IEnumerable<Sale>> GetByCustomerAsync(Guid customerId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(s => s.SaleItems)
            .Include(s => s.Payments)
            .Where(s => s.CustomerId == customerId)
            .OrderByDescending(s => s.SaleDate)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Sale>> GetByDateRangeAsync(DateTime startDate, DateTime endDate, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(s => s.Customer)
            .Include(s => s.SaleItems)
            .Include(s => s.Payments)
            .Where(s => s.SaleDate >= startDate && s.SaleDate <= endDate)
            .OrderByDescending(s => s.SaleDate)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Sale>> GetByStatusAsync(SaleStatus status, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(s => s.Customer)
            .Include(s => s.SaleItems)
            .Include(s => s.Payments)
            .Where(s => s.Status == status)
            .OrderByDescending(s => s.SaleDate)
            .ToListAsync(cancellationToken);
    }

    public async Task<string> GenerateSaleNumberAsync(CancellationToken cancellationToken = default)
    {
        var today = DateTime.UtcNow.Date;
        var todayStart = today;
        var todayEnd = today.AddDays(1);

        var todaySalesCount = await _dbSet
            .CountAsync(s => s.SaleDate >= todayStart && s.SaleDate < todayEnd, cancellationToken);

        var saleNumber = $"SL-{DateTime.UtcNow:yyyyMMdd}-{(todaySalesCount + 1):D4}";
        return saleNumber;
    }

    public async Task<(IEnumerable<Sale> Sales, int TotalCount)> GetPagedAsync(int skip, int take, CancellationToken cancellationToken = default)
    {
        var query = _dbSet
            .Include(s => s.Customer)
            .Include(s => s.SaleItems)
                .ThenInclude(si => si.Product)
            .Include(s => s.Payments)
            .OrderByDescending(s => s.SaleDate);

        var totalCount = await query.CountAsync(cancellationToken);

        var sales = await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);

        return (sales, totalCount);
    }
}
