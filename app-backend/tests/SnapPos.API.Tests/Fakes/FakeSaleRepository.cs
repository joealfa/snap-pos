using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;
using SnapPos.Domain.Enums;
using System.Linq.Expressions;

namespace SnapPos.API.Tests.Fakes;

public class FakeSaleRepository : ISaleRepository
{
    private readonly List<Sale> _sales = new();
    private int _sequence = 1000;

    public Task<Sale?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) => Task.FromResult(_sales.FirstOrDefault(s => s.Id == id));
    public Task<IEnumerable<Sale>> GetAllAsync(CancellationToken cancellationToken = default) => Task.FromResult(_sales.AsEnumerable());
    public Task<IEnumerable<Sale>> FindAsync(Expression<Func<Sale, bool>> predicate, CancellationToken cancellationToken = default) => Task.FromResult(_sales.AsQueryable().Where(predicate).AsEnumerable());
    public Task<Sale> AddAsync(Sale entity, CancellationToken cancellationToken = default) { if (entity.Id == Guid.Empty) entity.Id = Guid.NewGuid(); _sales.Add(entity); return Task.FromResult(entity); }
    public Task AddRangeAsync(IEnumerable<Sale> entities, CancellationToken cancellationToken = default) { foreach (var e in entities) { if (e.Id == Guid.Empty) e.Id = Guid.NewGuid(); } _sales.AddRange(entities); return Task.CompletedTask; }
    public Task UpdateAsync(Sale entity, CancellationToken cancellationToken = default) => Task.CompletedTask;
    public Task DeleteAsync(Sale entity, CancellationToken cancellationToken = default) { _sales.Remove(entity); return Task.CompletedTask; }
    public Task<int> CountAsync(Expression<Func<Sale, bool>>? predicate = null, CancellationToken cancellationToken = default) => Task.FromResult(predicate == null ? _sales.Count : _sales.AsQueryable().Count(predicate));
    public Task<bool> ExistsAsync(Expression<Func<Sale, bool>> predicate, CancellationToken cancellationToken = default) => Task.FromResult(_sales.AsQueryable().Any(predicate));

    public Task<Sale?> GetWithDetailsAsync(Guid id, CancellationToken cancellationToken = default) => GetByIdAsync(id, cancellationToken);
    public Task<Sale?> GetBySaleNumberAsync(string saleNumber, CancellationToken cancellationToken = default) => Task.FromResult(_sales.FirstOrDefault(s => s.SaleNumber == saleNumber));
    public Task<IEnumerable<Sale>> GetByCustomerAsync(Guid customerId, CancellationToken cancellationToken = default) => Task.FromResult(_sales.Where(s => s.CustomerId == customerId).AsEnumerable());
    public Task<IEnumerable<Sale>> GetByDateRangeAsync(DateTime startDate, DateTime endDate, CancellationToken cancellationToken = default) => Task.FromResult(_sales.Where(s => s.SaleDate >= startDate && s.SaleDate <= endDate).AsEnumerable());
    public Task<IEnumerable<Sale>> GetByStatusAsync(SaleStatus status, CancellationToken cancellationToken = default) => Task.FromResult(_sales.Where(s => s.Status == status).AsEnumerable());
    public Task<string> GenerateSaleNumberAsync(CancellationToken cancellationToken = default) => Task.FromResult($"S{_sequence++}");
    public Task<(IEnumerable<Sale> Sales, int TotalCount)> GetPagedAsync(int skip, int take, CancellationToken cancellationToken = default)
    {
        var ordered = _sales.OrderByDescending(s => s.SaleDate);
        var totalCount = _sales.Count;
        var pagedSales = ordered.Skip(skip).Take(take).AsEnumerable();
        return Task.FromResult((pagedSales, totalCount));
    }
}