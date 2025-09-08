using DhlApi.Contracts;
using DhlApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace DhlApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TrackingController : ControllerBase
{
    private readonly TrackingService _service;
    public TrackingController(TrackingService service)
    {
        _service = service;
    }

    [HttpGet("{trackingNumber}")]
    public async Task<ActionResult<TrackingResponse>> Get(string trackingNumber, CancellationToken ct)
    {
        var resp = await _service.GetAsync(trackingNumber, ct);
        return Ok(resp);
    }
}




