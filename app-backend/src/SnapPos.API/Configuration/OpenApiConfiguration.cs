using Asp.Versioning.ApiExplorer;
using Microsoft.OpenApi.Models;

namespace SnapPos.API.Configuration;

/// <summary>
/// Configures OpenAPI document generation for each API version using .NET 9 approach
/// </summary>
public static class OpenApiConfiguration
{
    /// <summary>
    /// Adds OpenAPI documents for all API versions
    /// </summary>
    public static IServiceCollection AddVersionedOpenApi(this IServiceCollection services)
    {
        // Get the API version provider
        var serviceProvider = services.BuildServiceProvider();
        var provider = serviceProvider.GetRequiredService<IApiVersionDescriptionProvider>();

        // Add an OpenAPI document for each discovered API version
        foreach (var description in provider.ApiVersionDescriptions)
        {
            var versionName = description.GroupName;

            services.AddOpenApi(versionName, options =>
            {
                // Add document transformer to set API info
                options.AddDocumentTransformer((document, context, cancellationToken) =>
                {
                    document.Info = new OpenApiInfo
                    {
                        Title = $"SnapPos API",
                        Version = description.ApiVersion.ToString(),
                        Description = description.IsDeprecated
                            ? $"This API version ({versionName}) has been deprecated."
                            : $"Point of Sale API - Version {versionName}",
                        Contact = new OpenApiContact
                        {
                            Name = "SnapPos Development Team",
                            Email = "dev@snappos.com"
                        }
                    };

                    return Task.CompletedTask;
                });

                // Filter endpoints by version
                options.AddOperationTransformer((operation, context, cancellationToken) =>
                {
                    // Add version information to operation
                    operation.Tags =
                    [
                        new() { Name = $"Version {versionName}" }
                    ];

                    return Task.CompletedTask;
                });
            });
        }

        return services;
    }

    /// <summary>
    /// Adds Swagger UI with support for versioned APIs
    /// </summary>
    public static IServiceCollection AddSwaggerUI(this IServiceCollection services)
    {
        services.AddEndpointsApiExplorer();
        
        services.AddSwaggerGen(options =>
        {
            // Get the API version provider
            var serviceProvider = services.BuildServiceProvider();
            var provider = serviceProvider.GetRequiredService<IApiVersionDescriptionProvider>();

            // Create a Swagger document for each discovered API version
            foreach (var description in provider.ApiVersionDescriptions)
            {
                options.SwaggerDoc(description.GroupName, new OpenApiInfo
                {
                    Title = "SnapPos API",
                    Version = description.ApiVersion.ToString(),
                    Description = description.IsDeprecated
                        ? $"This API version has been deprecated."
                        : $"Point of Sale API - Version {description.GroupName}",
                    Contact = new OpenApiContact
                    {
                        Name = "SnapPos Development Team",
                        Email = "dev@snappos.com"
                    }
                });
            }

            // Configure Swagger to include only endpoints for each version
            options.DocInclusionPredicate((docName, apiDesc) =>
            {
                // Get the group name from the API description
                var groupName = apiDesc.GroupName;
                
                if (string.IsNullOrEmpty(groupName))
                {
                    return false;
                }

                return groupName == docName;
            });
        });

        return services;
    }
}