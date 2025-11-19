using Microsoft.EntityFrameworkCore;
using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;
using SnapPos.Infrastructure.Persistence.DbContexts;

namespace SnapPos.Infrastructure.Repositories;

public class CategoryRepository : Repository<Category>, ICategoryRepository
{
    public CategoryRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<IEnumerable<Category>> GetActiveCategoriesAsync(CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Where(c => c.IsActive)
            .OrderBy(c => c.Name)
            .ToListAsync(cancellationToken);
    }
}
