using Microsoft.Extensions.DependencyInjection;
using SnapPos.Application.Interfaces;
using SnapPos.Application.Services;

namespace SnapPos.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // Register services
        services.AddScoped<IProductService, ProductService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<ICustomerService, CustomerService>();
        services.AddScoped<ISaleService, SaleService>();

        return services;
    }
}
