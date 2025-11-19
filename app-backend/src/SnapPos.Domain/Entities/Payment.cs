using SnapPos.Domain.Enums;

namespace SnapPos.Domain.Entities;

public class Payment : BaseEntity
{
    public decimal Amount { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public DateTime PaymentDate { get; set; }
    public string? TransactionReference { get; set; }
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;

    // Foreign keys
    public Guid SaleId { get; set; }

    // Navigation properties
    public Sale Sale { get; set; } = null!;
}