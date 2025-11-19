using SnapPos.Application.DTOs;
using SnapPos.Application.DTOs.Common;
using SnapPos.Domain.Enums;

namespace SnapPos.Application.Interfaces;

public interface ISaleService
{
    Task<IEnumerable<SaleDto>> GetAllSalesAsync(CancellationToken cancellationToken = default);
    Task<PagedResult<SaleDto>> GetPagedSalesAsync(PaginationParameters pagination, CancellationToken cancellationToken = default);
    Task<SaleDto?> GetSaleByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<SaleDto?> GetSaleBySaleNumberAsync(string saleNumber, CancellationToken cancellationToken = default);
    Task<IEnumerable<SaleDto>> GetSalesByCustomerAsync(Guid customerId, CancellationToken cancellationToken = default);
    Task<IEnumerable<SaleDto>> GetSalesByDateRangeAsync(DateTime startDate, DateTime endDate, CancellationToken cancellationToken = default);
    Task<IEnumerable<SaleDto>> GetSalesByStatusAsync(SaleStatus status, CancellationToken cancellationToken = default);
    Task<SaleDto> CreateSaleAsync(CreateSaleDto dto, CancellationToken cancellationToken = default);
    Task<SaleDto> CompleteSaleAsync(Guid id, CancellationToken cancellationToken = default);
    Task<SaleDto> CancelSaleAsync(Guid id, CancellationToken cancellationToken = default);
}
