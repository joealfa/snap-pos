using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;
using System.Linq.Expressions;

namespace SnapPos.API.Tests.Fakes;

public class FakeCustomerRepository : ICustomerRepository
{
    private readonly List<Customer> _customers = new();
    public Task<Customer?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) => Task.FromResult(_customers.FirstOrDefault(c => c.Id == id));
    public Task<IEnumerable<Customer>> GetAllAsync(CancellationToken cancellationToken = default) => Task.FromResult(_customers.AsEnumerable());
    public Task<IEnumerable<Customer>> FindAsync(Expression<Func<Customer, bool>> predicate, CancellationToken cancellationToken = default) => Task.FromResult(_customers.AsQueryable().Where(predicate).AsEnumerable());
    public Task<Customer> AddAsync(Customer entity, CancellationToken cancellationToken = default) { _customers.Add(entity); return Task.FromResult(entity); }
    public Task AddRangeAsync(IEnumerable<Customer> entities, CancellationToken cancellationToken = default) { _customers.AddRange(entities); return Task.CompletedTask; }
    public Task UpdateAsync(Customer entity, CancellationToken cancellationToken = default) => Task.CompletedTask;
    public Task DeleteAsync(Customer entity, CancellationToken cancellationToken = default) { _customers.Remove(entity); return Task.CompletedTask; }
    public Task<int> CountAsync(Expression<Func<Customer, bool>>? predicate = null, CancellationToken cancellationToken = default) => Task.FromResult(predicate == null ? _customers.Count : _customers.AsQueryable().Count(predicate));
    public Task<bool> ExistsAsync(Expression<Func<Customer, bool>> predicate, CancellationToken cancellationToken = default) => Task.FromResult(_customers.AsQueryable().Any(predicate));
    public Task<Customer?> GetByEmailAsync(string email, CancellationToken cancellationToken = default) => Task.FromResult(_customers.FirstOrDefault(c => c.Email == email));
    public Task<Customer?> GetByPhoneAsync(string phone, CancellationToken cancellationToken = default) => Task.FromResult(_customers.FirstOrDefault(c => c.PhoneNumber == phone));
    public Task<IEnumerable<Customer>> SearchCustomersAsync(string searchTerm, CancellationToken cancellationToken = default) => Task.FromResult(_customers.Where(c => (c.FirstName + " " + c.LastName).Contains(searchTerm, StringComparison.OrdinalIgnoreCase)).AsEnumerable());
}