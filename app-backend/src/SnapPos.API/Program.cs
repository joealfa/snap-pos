using SnapPos.API.Configuration;
using SnapPos.API.Extensions;
using SnapPos.Application;
using SnapPos.Infrastructure;
using SnapPos.Infrastructure.Data;
using SnapPos.Infrastructure.Persistence.DbContexts;
using Asp.Versioning.ApiExplorer;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add CORS policy for frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        if (builder.Environment.IsDevelopment())
        {
            // More permissive for development
            policy.AllowAnyOrigin()
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        }
        else
        {
            policy.WithOrigins(
                "http://localhost:5173",
                "http://localhost:4173",
                "https://7f42bmjm.asse.devtunnels.ms:5173"
            ) 
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        }
    });
});

// Add services to the container
builder.Services.AddControllers();

// Add Application services (Business Logic, Services)
builder.Services.AddApplication();

// Add Infrastructure services (DbContext, Repositories, etc.)
builder.Services.AddInfrastructure(builder.Configuration);

// Add API versioning
builder.Services.AddApiVersioningConfiguration();

// Configure OpenAPI with versioning support (using .NET 9 approach)
builder.Services.AddVersionedOpenApi();

// Add Swagger UI for development
builder.Services.AddSwaggerUI();

var app = builder.Build();

// Seed database in development
if (app.Environment.IsDevelopment())
{
    using (var scope = app.Services.CreateScope())
    {
        var services = scope.ServiceProvider;
        try
        {
            var context = services.GetRequiredService<ApplicationDbContext>();
            var logger = services.GetRequiredService<ILogger<Program>>();
            
            // Apply pending migrations (create database if it doesn't exist)
            logger.LogInformation("Applying database migrations...");
            await context.Database.MigrateAsync();
            logger.LogInformation("Database migrations applied successfully.");
            
            // Seed data
            logger.LogInformation("Seeding database...");
            await SeedData.SeedAsync(context);
            logger.LogInformation("Database seeded successfully.");
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "An error occurred while migrating or seeding the database.");
        }
    }
}

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    // Map versioned OpenAPI endpoints (e.g., /openapi/v1.json, /openapi/v2.json)
    app.MapVersionedOpenApi();

    // Enable Swagger UI
    app.UseSwagger();
    
    var apiVersionDescriptionProvider = app.Services.GetRequiredService<IApiVersionDescriptionProvider>();
    
    app.UseSwaggerUI(options =>
    {
        // Create a Swagger endpoint for each discovered API version
        foreach (var description in apiVersionDescriptionProvider.ApiVersionDescriptions)
        {
            var url = $"/swagger/{description.GroupName}/swagger.json";
            var name = $"SnapPos API {description.GroupName.ToUpperInvariant()}";
            options.SwaggerEndpoint(url, name);
        }
        
        options.RoutePrefix = "swagger"; // Swagger UI at /swagger
        options.DocumentTitle = "SnapPos API Documentation";
        options.DisplayRequestDuration();
        options.EnableTryItOutByDefault();
    });
}

app.UseHttpsRedirection();

// Enable CORS
app.UseCors("AllowFrontend");

app.UseAuthorization();

app.MapControllers();

app.Run();
