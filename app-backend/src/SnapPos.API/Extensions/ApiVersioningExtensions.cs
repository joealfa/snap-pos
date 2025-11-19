using Asp.Versioning;
using Asp.Versioning.ApiExplorer;

namespace SnapPos.API.Extensions;

/// <summary>
/// Extension methods for configuring API versioning
/// </summary>
public static class ApiVersioningExtensions
{
    /// <summary>
    /// Adds API versioning support to the application
    /// </summary>
    public static IServiceCollection AddApiVersioningConfiguration(this IServiceCollection services)
    {
        services.AddApiVersioning(options =>
        {
            // Specify the default API version
            options.DefaultApiVersion = new ApiVersion(1, 0);

            // Assume default version when not specified
            options.AssumeDefaultVersionWhenUnspecified = true;

            // Report API versions in response headers
            options.ReportApiVersions = true;

            // Read version from URL segment (e.g., /api/v1/products)
            options.ApiVersionReader = new UrlSegmentApiVersionReader();
        })
        .AddApiExplorer(options =>
        {
            // Format version as 'v{major}' (e.g., v1, v2)
            options.GroupNameFormat = "'v'V";

            // Substitute version in URL (e.g., /api/v{version}/products)
            options.SubstituteApiVersionInUrl = true;
        });

        return services;
    }

    /// <summary>
    /// Maps versioned OpenAPI endpoints
    /// </summary>
    public static IEndpointRouteBuilder MapVersionedOpenApi(this IEndpointRouteBuilder app)
    {
        var provider = app.ServiceProvider.GetRequiredService<IApiVersionDescriptionProvider>();

        foreach (var description in provider.ApiVersionDescriptions)
        {
            var versionName = description.GroupName;
            app.MapOpenApi($"/openapi/{versionName}.json")
               .WithName($"OpenAPI {versionName}");
        }

        return app;
    }
}
