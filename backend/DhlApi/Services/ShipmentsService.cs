using DhlApi.Clients;
using DhlApi.Contracts;
using DhlApi.Domain.Entities;
using DhlApi.Persistence;
using Microsoft.EntityFrameworkCore;

namespace DhlApi.Services;

public class ShipmentsService
{
    private readonly IDhlApiClient _client;
    private readonly ApplicationDbContext _db;

    public ShipmentsService(IDhlApiClient client, ApplicationDbContext db)
    {
        _client = client;
        _db = db;
    }

    public async Task<CreateShipmentResponse> CreateAsync(CreateShipmentRequest request, CancellationToken ct)
    {
        RateQuoteRequest? details = request.Details;
        if (request.RateQuoteId.HasValue && details == null)
        {
            var quote = await _db.RateQuotes.FirstOrDefaultAsync(r => r.Id == request.RateQuoteId.Value, ct);
            if (quote != null)
            {
                details = new RateQuoteRequest
                {
                    OriginCountry = quote.OriginCountry,
                    OriginPostalCode = quote.OriginPostalCode,
                    DestinationCountry = quote.DestinationCountry,
                    DestinationPostalCode = quote.DestinationPostalCode,
                    WeightKg = quote.WeightKg,
                    LengthCm = quote.LengthCm,
                    WidthCm = quote.WidthCm,
                    HeightCm = quote.HeightCm
                };
            }
        }

        if (details == null)
        {
            throw new InvalidOperationException("Missing shipment details");
        }

        var apiResp = await _client.CreateShipmentAsync(new CreateShipmentRequest
        {
            RateQuoteId = request.RateQuoteId,
            ServiceCode = request.ServiceCode,
            Details = details
        }, ct);

        var shipment = new Shipment
        {
            RateQuoteId = request.RateQuoteId,
            TrackingNumber = apiResp.TrackingNumber,
            LabelUrl = apiResp.LabelUrl,
            LabelPdf = string.IsNullOrWhiteSpace(apiResp.LabelPdfBase64) ? null : Convert.FromBase64String(apiResp.LabelPdfBase64)
        };

        _db.Shipments.Add(shipment);
        await _db.SaveChangesAsync(ct);
        return apiResp;
    }
}




