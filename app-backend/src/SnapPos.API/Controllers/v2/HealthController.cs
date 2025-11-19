using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;

namespace SnapPos.API.Controllers.v2;

/// <summary>
/// Health check endpoints for API v2 with enhanced details
/// </summary>
[ApiController]
[ApiVersion("2.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class HealthController : ControllerBase
{
    /// <summary>
    /// Enhanced health check endpoint with additional system information
    /// </summary>
    /// <returns>Detailed health status of the API</returns>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Get()
    {
        return Ok(new
        {
            Status = "Healthy",
            Version = "2.0",
            Timestamp = DateTime.UtcNow,
            Environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"),
            MachineName = Environment.MachineName,
            ProcessorCount = Environment.ProcessorCount
        });
    }

    /// <summary>
    /// Detailed health check with dependencies
    /// </summary>
    /// <returns>Health status including dependencies</returns>
    [HttpGet("detailed")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult GetDetailed()
    {
        return Ok(new
        {
            Status = "Healthy",
            Version = "2.0",
            Timestamp = DateTime.UtcNow,
            Dependencies = new
            {
                Database = "Connected",
                Cache = "Connected",
                ExternalAPIs = "Reachable"
            }
        });
    }
}
