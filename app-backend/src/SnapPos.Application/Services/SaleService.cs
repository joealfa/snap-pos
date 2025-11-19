using SnapPos.Application.DTOs;
using SnapPos.Application.DTOs.Common;
using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;
using SnapPos.Domain.Enums;

namespace SnapPos.Application.Services;

public class SaleService : ISaleService
{
    private readonly IUnitOfWork _unitOfWork;
    private const decimal TaxRate = 0.10m; // 10% tax rate

    public SaleService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<IEnumerable<SaleDto>> GetAllSalesAsync(CancellationToken cancellationToken = default)
    {
        var sales = await _unitOfWork.Sales.GetAllAsync(cancellationToken);
        var saleDtos = new List<SaleDto>();

        foreach (var sale in sales)
        {
            var saleWithDetails = await _unitOfWork.Sales.GetWithDetailsAsync(sale.Id, cancellationToken);
            if (saleWithDetails != null)
            {
                saleDtos.Add(MapToDto(saleWithDetails));
            }
        }

        return saleDtos;
    }

    public async Task<PagedResult<SaleDto>> GetPagedSalesAsync(PaginationParameters pagination, CancellationToken cancellationToken = default)
    {
        var (sales, totalCount) = await _unitOfWork.Sales.GetPagedAsync(pagination.Skip, pagination.Take, cancellationToken);
        var saleDtos = sales.Select(MapToDto).ToList();
        return new PagedResult<SaleDto>(saleDtos, totalCount, pagination.PageNumber, pagination.PageSize);
    }

    public async Task<SaleDto?> GetSaleByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var sale = await _unitOfWork.Sales.GetWithDetailsAsync(id, cancellationToken);
        return sale != null ? MapToDto(sale) : null;
    }

    public async Task<SaleDto?> GetSaleBySaleNumberAsync(string saleNumber, CancellationToken cancellationToken = default)
    {
        var sale = await _unitOfWork.Sales.GetBySaleNumberAsync(saleNumber, cancellationToken);
        return sale != null ? MapToDto(sale) : null;
    }

    public async Task<IEnumerable<SaleDto>> GetSalesByCustomerAsync(Guid customerId, CancellationToken cancellationToken = default)
    {
        var sales = await _unitOfWork.Sales.GetByCustomerAsync(customerId, cancellationToken);
        return sales.Select(MapToDto);
    }

    public async Task<IEnumerable<SaleDto>> GetSalesByDateRangeAsync(DateTime startDate, DateTime endDate, CancellationToken cancellationToken = default)
    {
        var sales = await _unitOfWork.Sales.GetByDateRangeAsync(startDate, endDate, cancellationToken);
        return sales.Select(MapToDto);
    }

    public async Task<IEnumerable<SaleDto>> GetSalesByStatusAsync(SaleStatus status, CancellationToken cancellationToken = default)
    {
        var sales = await _unitOfWork.Sales.GetByStatusAsync(status, cancellationToken);
        return sales.Select(MapToDto);
    }

    public async Task<SaleDto> CreateSaleAsync(CreateSaleDto dto, CancellationToken cancellationToken = default)
    {
        await _unitOfWork.BeginTransactionAsync(cancellationToken);

        try
        {
            // Validate customer if provided
            if (dto.CustomerId.HasValue)
            {
                var customer = await _unitOfWork.Customers.GetByIdAsync(dto.CustomerId.Value, cancellationToken);
                if (customer == null)
                {
                    throw new InvalidOperationException($"Customer with ID '{dto.CustomerId}' not found.");
                }
            }

            // Generate sale number
            var saleNumber = await _unitOfWork.Sales.GenerateSaleNumberAsync(cancellationToken);

            // Create sale items and calculate totals
            var saleItems = new List<SaleItem>();
            decimal subtotal = 0;
            decimal totalDiscount = 0;

            foreach (var itemDto in dto.Items)
            {
                var product = await _unitOfWork.Products.GetByIdAsync(itemDto.ProductId, cancellationToken);
                if (product == null)
                {
                    throw new InvalidOperationException($"Product with ID '{itemDto.ProductId}' not found.");
                }

                if (product.StockQuantity < itemDto.Quantity)
                {
                    throw new InvalidOperationException($"Insufficient stock for product '{product.Name}'. Available: {product.StockQuantity}, Requested: {itemDto.Quantity}");
                }

                var itemTotal = (product.Price * itemDto.Quantity) - itemDto.DiscountAmount;
                subtotal += product.Price * itemDto.Quantity;
                totalDiscount += itemDto.DiscountAmount;

                var saleItem = new SaleItem
                {
                    ProductId = itemDto.ProductId,
                    Quantity = itemDto.Quantity,
                    UnitPrice = product.Price,
                    DiscountAmount = itemDto.DiscountAmount,
                    TotalPrice = itemTotal
                };

                saleItems.Add(saleItem);

                // Update stock
                product.StockQuantity -= itemDto.Quantity;
                await _unitOfWork.Products.UpdateAsync(product, cancellationToken);
            }

            var taxAmount = (subtotal - totalDiscount) * TaxRate;
            var totalAmount = subtotal - totalDiscount + taxAmount;

            // Create sale
            var sale = new Sale
            {
                SaleNumber = saleNumber,
                SaleDate = DateTime.UtcNow,
                Subtotal = subtotal,
                TaxAmount = taxAmount,
                DiscountAmount = totalDiscount,
                TotalAmount = totalAmount,
                Status = SaleStatus.Pending,
                Notes = dto.Notes,
                CustomerId = dto.CustomerId,
                SaleItems = saleItems
            };

            // Add payments
            foreach (var paymentDto in dto.Payments)
            {
                var payment = new Payment
                {
                    Amount = paymentDto.Amount,
                    PaymentMethod = paymentDto.PaymentMethod,
                    PaymentDate = DateTime.UtcNow,
                    TransactionReference = paymentDto.TransactionReference,
                    Status = PaymentStatus.Completed
                };

                sale.Payments.Add(payment);
            }

            // Check if fully paid
            var totalPaid = sale.Payments.Sum(p => p.Amount);
            if (totalPaid >= totalAmount)
            {
                sale.Status = SaleStatus.Completed;
            }

            await _unitOfWork.Sales.AddAsync(sale, cancellationToken);
            await _unitOfWork.CommitTransactionAsync(cancellationToken);

            // Reload with details
            var createdSale = await _unitOfWork.Sales.GetWithDetailsAsync(sale.Id, cancellationToken);
            return MapToDto(createdSale!);
        }
        catch
        {
            await _unitOfWork.RollbackTransactionAsync(cancellationToken);
            throw;
        }
    }

    public async Task<SaleDto> CompleteSaleAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var sale = await _unitOfWork.Sales.GetWithDetailsAsync(id, cancellationToken);
        if (sale == null)
        {
            throw new InvalidOperationException($"Sale with ID '{id}' not found.");
        }

        if (sale.Status == SaleStatus.Completed)
        {
            throw new InvalidOperationException("Sale is already completed.");
        }

        if (sale.Status == SaleStatus.Cancelled)
        {
            throw new InvalidOperationException("Cannot complete a cancelled sale.");
        }

        sale.Status = SaleStatus.Completed;
        await _unitOfWork.Sales.UpdateAsync(sale, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return MapToDto(sale);
    }

    public async Task<SaleDto> CancelSaleAsync(Guid id, CancellationToken cancellationToken = default)
    {
        await _unitOfWork.BeginTransactionAsync(cancellationToken);

        try
        {
            var sale = await _unitOfWork.Sales.GetWithDetailsAsync(id, cancellationToken);
            if (sale == null)
            {
                throw new InvalidOperationException($"Sale with ID '{id}' not found.");
            }

            if (sale.Status == SaleStatus.Cancelled)
            {
                throw new InvalidOperationException("Sale already cancelled");
            }

            // Restore stock
            foreach (var item in sale.SaleItems)
            {
                var product = await _unitOfWork.Products.GetByIdAsync(item.ProductId, cancellationToken);
                if (product != null)
                {
                    product.StockQuantity += item.Quantity;
                    await _unitOfWork.Products.UpdateAsync(product, cancellationToken);
                }
            }

            // Handle payment refunds if there are completed/captured payments
            foreach (var payment in sale.Payments)
            {
                if (payment.Status == PaymentStatus.Completed)
                {
                    payment.Status = PaymentStatus.Refunded;
                }
            }

            sale.Status = SaleStatus.Cancelled;
            await _unitOfWork.Sales.UpdateAsync(sale, cancellationToken);
            await _unitOfWork.CommitTransactionAsync(cancellationToken);

            return MapToDto(sale);
        }
        catch
        {
            await _unitOfWork.RollbackTransactionAsync(cancellationToken);
            throw;
        }
    }

    private static SaleDto MapToDto(Sale sale)
    {
        return new SaleDto
        {
            Id = sale.Id,
            SaleNumber = sale.SaleNumber,
            SaleDate = sale.SaleDate,
            Subtotal = sale.Subtotal,
            TaxAmount = sale.TaxAmount,
            DiscountAmount = sale.DiscountAmount,
            TotalAmount = sale.TotalAmount,
            Status = sale.Status,
            Notes = sale.Notes,
            CustomerId = sale.CustomerId,
            CustomerName = sale.Customer != null ? $"{sale.Customer.FirstName} {sale.Customer.LastName}" : null,
            SaleItems = sale.SaleItems.Select(si => new SaleItemDto
            {
                Id = si.Id,
                ProductId = si.ProductId,
                ProductName = si.Product?.Name ?? string.Empty,
                ProductSku = si.Product?.Sku ?? string.Empty,
                Quantity = si.Quantity,
                UnitPrice = si.UnitPrice,
                DiscountAmount = si.DiscountAmount,
                TotalPrice = si.TotalPrice
            }).ToList(),
            Payments = sale.Payments.Select(p => new PaymentDto
            {
                Id = p.Id,
                Amount = p.Amount,
                PaymentMethod = p.PaymentMethod,
                PaymentDate = p.PaymentDate,
                TransactionReference = p.TransactionReference,
                Status = p.Status
            }).ToList()
        };
    }
}
