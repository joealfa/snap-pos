using Microsoft.EntityFrameworkCore;
using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;
using SnapPos.Infrastructure.Persistence.DbContexts;

namespace SnapPos.Infrastructure.Repositories;

public class CustomerRepository : Repository<Customer>, ICustomerRepository
{
    public CustomerRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<Customer?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .FirstOrDefaultAsync(c => c.Email == email, cancellationToken);
    }

    public async Task<Customer?> GetByPhoneAsync(string phone, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .FirstOrDefaultAsync(c => c.PhoneNumber == phone, cancellationToken);
    }

    public async Task<IEnumerable<Customer>> SearchCustomersAsync(string searchTerm, CancellationToken cancellationToken = default)
    {
        var lowerSearchTerm = searchTerm.ToLower();
        return await _dbSet
            .Where(c => c.IsActive &&
                   (c.FirstName.ToLower().Contains(lowerSearchTerm) ||
                    c.LastName.ToLower().Contains(lowerSearchTerm) ||
                    (c.Email != null && c.Email.ToLower().Contains(lowerSearchTerm)) ||
                    (c.PhoneNumber != null && c.PhoneNumber.Contains(searchTerm))))
            .ToListAsync(cancellationToken);
    }
}
