using DhlApi.Contracts;
using DhlApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace DhlApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RatesController : ControllerBase
{
    private readonly RatesService _service;
    private readonly ILogger<RatesController> _logger;

    public RatesController(RatesService service, ILogger<RatesController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpPost("quote")]
    public async Task<ActionResult<RateQuoteResponse>> Quote([FromBody] RateQuoteRequest request, CancellationToken ct)
    {
        _logger.LogInformation("Rate quote request: {Origin} -> {Destination}, Weight: {Weight}kg", 
            $"{request.OriginCountry}-{request.OriginPostalCode}",
            $"{request.DestinationCountry}-{request.DestinationPostalCode}",
            request.WeightKg);

        try
        {
            var resp = await _service.QuoteAsync(request, ct);
            _logger.LogInformation("Rate quote successful: {ServiceCount} services returned", resp.Services.Count);
            return Ok(resp);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing rate quote request");
            return StatusCode(500, new { message = "Error obteniendo cotizaciones", details = ex.Message });
        }
    }
}




