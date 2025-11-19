using SnapPos.Domain.Entities;
using SnapPos.Domain.Enums;

namespace SnapPos.Application.Interfaces;

public interface ISaleRepository : IRepository<Sale>
{
    Task<Sale?> GetBySaleNumberAsync(string saleNumber, CancellationToken cancellationToken = default);
    Task<Sale?> GetWithDetailsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IEnumerable<Sale>> GetByCustomerAsync(Guid customerId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Sale>> GetByDateRangeAsync(DateTime startDate, DateTime endDate, CancellationToken cancellationToken = default);
    Task<IEnumerable<Sale>> GetByStatusAsync(SaleStatus status, CancellationToken cancellationToken = default);
    Task<string> GenerateSaleNumberAsync(CancellationToken cancellationToken = default);
    Task<(IEnumerable<Sale> Sales, int TotalCount)> GetPagedAsync(int skip, int take, CancellationToken cancellationToken = default);
}
