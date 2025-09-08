using DhlApi.Contracts;
using DhlApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace DhlApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TrackingController : ControllerBase
{
    private readonly TrackingService _service;
    private readonly ILogger<TrackingController> _logger;

    public TrackingController(TrackingService service, ILogger<TrackingController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpGet("{trackingNumber}")]
    public async Task<ActionResult<TrackingResponse>> Get(string trackingNumber, CancellationToken ct)
    {
        _logger.LogInformation("Tracking request for: {TrackingNumber}", trackingNumber);

        try
        {
            var resp = await _service.GetAsync(trackingNumber, ct);
            _logger.LogInformation("Tracking successful: {EventCount} events found", resp.Events.Count);
            return Ok(resp);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting tracking for {TrackingNumber}", trackingNumber);
            return StatusCode(500, new { message = "Error obteniendo tracking", details = ex.Message });
        }
    }
}




