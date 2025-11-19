using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;

namespace SnapPos.API.Controllers.v1;

/// <summary>
/// Health check endpoints for API v1
/// </summary>
[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class HealthController : ControllerBase
{
    /// <summary>
    /// Basic health check endpoint
    /// </summary>
    /// <returns>Health status of the API</returns>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Get()
    {
        return Ok(new
        {
            Status = "Healthy",
            Version = "1.0",
            Timestamp = DateTime.UtcNow
        });
    }
}
