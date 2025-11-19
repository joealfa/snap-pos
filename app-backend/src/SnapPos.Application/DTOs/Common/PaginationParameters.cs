namespace SnapPos.Application.DTOs.Common;

/// <summary>
/// Standard pagination query parameters
/// </summary>
public class PaginationParameters
{
    private const int MaxPageSize = 100;
    private int _pageSize = 10;

    /// <summary>
    /// The page number to retrieve (1-based, minimum 1)
    /// </summary>
    public int PageNumber { get; set; } = 1;

    /// <summary>
    /// The number of items per page (minimum 1, maximum 100, default 10)
    /// </summary>
    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = value > MaxPageSize ? MaxPageSize : value < 1 ? 1 : value;
    }

    /// <summary>
    /// Calculates the number of items to skip based on page number and size
    /// </summary>
    public int Skip => (PageNumber - 1) * PageSize;

    /// <summary>
    /// Gets the take/limit value (same as PageSize)
    /// </summary>
    public int Take => PageSize;
}
