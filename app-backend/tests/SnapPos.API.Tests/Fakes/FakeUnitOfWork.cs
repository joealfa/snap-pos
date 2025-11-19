using SnapPos.Application.Interfaces;
using SnapPos.Domain.Entities;

namespace SnapPos.API.Tests.Fakes;

public class FakeUnitOfWork : IUnitOfWork
{
    public IProductRepository Products { get; }
    public ICategoryRepository Categories { get; }
    public ISaleRepository Sales { get; }
    public ICustomerRepository Customers { get; }

    public FakeUnitOfWork(IProductRepository products, ICategoryRepository categories, ISaleRepository sales, ICustomerRepository customers)
    { Products = products; Categories = categories; Sales = sales; Customers = customers; }

    public IRepository<T> Repository<T>() where T : class => throw new NotImplementedException();
    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default) => Task.FromResult(0);
    public Task BeginTransactionAsync(CancellationToken cancellationToken = default) { return Task.CompletedTask; }
    public Task CommitTransactionAsync(CancellationToken cancellationToken = default) { return Task.CompletedTask; }
    public Task RollbackTransactionAsync(CancellationToken cancellationToken = default) { return Task.CompletedTask; }
    public void Dispose() { }
}