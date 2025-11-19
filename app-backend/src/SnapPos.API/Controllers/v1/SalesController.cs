using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;
using SnapPos.Application.DTOs;
using SnapPos.Application.DTOs.Common;
using SnapPos.Application.Interfaces;
using SnapPos.Domain.Enums;

namespace SnapPos.API.Controllers.v1;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class SalesController : ControllerBase
{
    private readonly ISaleService _saleService;

    public SalesController(ISaleService saleService)
    {
        _saleService = saleService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SaleDto>>> GetAll(CancellationToken cancellationToken)
    {
        var sales = await _saleService.GetAllSalesAsync(cancellationToken);
        return Ok(sales);
    }

    [HttpGet("paged")]
    public async Task<ActionResult<PagedResult<SaleDto>>> GetPaged(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var pagination = new PaginationParameters
        {
            PageNumber = pageNumber,
            PageSize = pageSize
        };

        var result = await _saleService.GetPagedSalesAsync(pagination, cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<SaleDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var sale = await _saleService.GetSaleByIdAsync(id, cancellationToken);
        if (sale == null)
        {
            return NotFound();
        }
        return Ok(sale);
    }

    [HttpGet("number/{saleNumber}")]
    public async Task<ActionResult<SaleDto>> GetBySaleNumber(string saleNumber, CancellationToken cancellationToken)
    {
        var sale = await _saleService.GetSaleBySaleNumberAsync(saleNumber, cancellationToken);
        if (sale == null)
        {
            return NotFound();
        }
        return Ok(sale);
    }

    [HttpGet("customer/{customerId:guid}")]
    public async Task<ActionResult<IEnumerable<SaleDto>>> GetByCustomer(Guid customerId, CancellationToken cancellationToken)
    {
        var sales = await _saleService.GetSalesByCustomerAsync(customerId, cancellationToken);
        return Ok(sales);
    }

    [HttpGet("date-range")]
    public async Task<ActionResult<IEnumerable<SaleDto>>> GetByDateRange(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate,
        CancellationToken cancellationToken)
    {
        var sales = await _saleService.GetSalesByDateRangeAsync(startDate, endDate, cancellationToken);
        return Ok(sales);
    }

    [HttpGet("status/{status}")]
    public async Task<ActionResult<IEnumerable<SaleDto>>> GetByStatus(SaleStatus status, CancellationToken cancellationToken)
    {
        var sales = await _saleService.GetSalesByStatusAsync(status, cancellationToken);
        return Ok(sales);
    }

    [HttpPost]
    public async Task<ActionResult<SaleDto>> Create([FromBody] CreateSaleDto dto, CancellationToken cancellationToken)
    {
        try
        {
            var sale = await _saleService.CreateSaleAsync(dto, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = sale.Id }, sale);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("{id:guid}/complete")]
    public async Task<ActionResult<SaleDto>> Complete(Guid id, CancellationToken cancellationToken)
    {
        try
        {
            var sale = await _saleService.CompleteSaleAsync(id, cancellationToken);
            return Ok(sale);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("{id:guid}/cancel")]
    public async Task<ActionResult<SaleDto>> Cancel(Guid id, CancellationToken cancellationToken)
    {
        try
        {
            var sale = await _saleService.CancelSaleAsync(id, cancellationToken);
            return Ok(sale);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
