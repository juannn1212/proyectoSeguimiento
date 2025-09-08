using DhlApi.Contracts;
using DhlApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace DhlApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RatesController : ControllerBase
{
    private readonly RatesService _service;
    public RatesController(RatesService service)
    {
        _service = service;
    }

    [HttpPost("quote")]
    public async Task<ActionResult<RateQuoteResponse>> Quote([FromBody] RateQuoteRequest request, CancellationToken ct)
    {
        var resp = await _service.QuoteAsync(request, ct);
        return Ok(resp);
    }
}




