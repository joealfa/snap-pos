namespace SnapPos.Application.DTOs.Common;

/// <summary>
/// Represents a paginated result containing a subset of data with pagination metadata.
/// </summary>
/// <typeparam name="T">The type of items in the result</typeparam>
public class PagedResult<T>
{
    /// <summary>
    /// The items for the current page
    /// </summary>
    public IReadOnlyList<T> Items { get; init; } = Array.Empty<T>();

    /// <summary>
    /// The current page number (1-based)
    /// </summary>
    public int PageNumber { get; init; }

    /// <summary>
    /// The number of items per page
    /// </summary>
    public int PageSize { get; init; }

    /// <summary>
    /// The total number of items across all pages
    /// </summary>
    public int TotalCount { get; init; }

    /// <summary>
    /// The total number of pages
    /// </summary>
    public int TotalPages { get; init; }

    /// <summary>
    /// Indicates whether there is a previous page
    /// </summary>
    public bool HasPreviousPage => PageNumber > 1;

    /// <summary>
    /// Indicates whether there is a next page
    /// </summary>
    public bool HasNextPage => PageNumber < TotalPages;

    /// <summary>
    /// Creates an empty paged result
    /// </summary>
    public PagedResult()
    {
        Items = Array.Empty<T>();
        PageNumber = 1;
        PageSize = 10;
        TotalCount = 0;
        TotalPages = 0;
    }

    /// <summary>
    /// Creates a paged result with the specified items and pagination metadata
    /// </summary>
    public PagedResult(IEnumerable<T> items, int totalCount, int pageNumber, int pageSize)
    {
        Items = items.ToList().AsReadOnly();
        TotalCount = totalCount;
        PageNumber = pageNumber;
        PageSize = pageSize;
        TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize);
    }
}
