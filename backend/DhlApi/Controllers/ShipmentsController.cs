using DhlApi.Contracts;
using DhlApi.Services;
using DhlApi.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DhlApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ShipmentsController : ControllerBase
{
    private readonly ShipmentsService _service;
    private readonly ApplicationDbContext _db;

    public ShipmentsController(ShipmentsService service, ApplicationDbContext db)
    {
        _service = service;
        _db = db;
    }

    [HttpPost]
    public async Task<ActionResult<CreateShipmentResponse>> Create([FromBody] CreateShipmentRequest request, CancellationToken ct)
    {
        try
        {
            var resp = await _service.CreateAsync(request, ct);
            return Ok(resp);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Error interno del servidor" });
        }
    }

    [HttpGet("{trackingNumber}")]
    public async Task<IActionResult> Get(string trackingNumber, CancellationToken ct)
    {
        var shipment = await _db.Shipments
            .Include(s => s.RateQuote)
            .FirstOrDefaultAsync(s => s.TrackingNumber == trackingNumber, ct);

        if (shipment == null)
        {
            return NotFound(new { message = "Envío no encontrado" });
        }

        return Ok(new
        {
            trackingNumber = shipment.TrackingNumber,
            status = shipment.Status,
            createdAt = shipment.CreatedAt,
            hasLabel = shipment.LabelPdf != null || !string.IsNullOrEmpty(shipment.LabelUrl),
            rateQuote = shipment.RateQuote
        });
    }

    [HttpGet("{trackingNumber}/label")]
    public async Task<IActionResult> GetLabel(string trackingNumber, CancellationToken ct)
    {
        var shipment = await _db.Shipments
            .FirstOrDefaultAsync(s => s.TrackingNumber == trackingNumber, ct);

        if (shipment == null)
        {
            return NotFound(new { message = "Envío no encontrado" });
        }

        // Si tenemos PDF guardado, lo devolvemos
        if (shipment.LabelPdf != null && shipment.LabelPdf.Length > 0)
        {
            return File(shipment.LabelPdf, "application/pdf", $"label_{trackingNumber}.pdf");
        }

        // Si tenemos URL, redirigimos
        if (!string.IsNullOrEmpty(shipment.LabelUrl))
        {
            return Redirect(shipment.LabelUrl);
        }

        return NotFound(new { message = "Etiqueta no disponible" });
    }
}