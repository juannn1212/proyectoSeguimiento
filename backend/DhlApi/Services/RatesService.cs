using DhlApi.Clients;
using DhlApi.Contracts;
using DhlApi.Domain.Entities;
using DhlApi.Persistence;

namespace DhlApi.Services;

public class RatesService
{
    private readonly IDhlApiClient _client;
    private readonly ApplicationDbContext _db;

    public RatesService(IDhlApiClient client, ApplicationDbContext db)
    {
        _client = client;
        _db = db;
    }

    public async Task<RateQuoteResponse> QuoteAsync(RateQuoteRequest request, CancellationToken ct)
    {
        var response = await _client.GetRatesAsync(request, ct);
        // Persist simple snapshot of first service (MVP)
        var best = response.Services.OrderBy(s => s.TotalPrice).FirstOrDefault();
        if (best != null)
        {
            var entity = new RateQuote
            {
                OriginCountry = request.OriginCountry,
                OriginPostalCode = request.OriginPostalCode,
                DestinationCountry = request.DestinationCountry,
                DestinationPostalCode = request.DestinationPostalCode,
                WeightKg = request.WeightKg,
                LengthCm = request.LengthCm,
                WidthCm = request.WidthCm,
                HeightCm = request.HeightCm,
                ServiceCode = best.ServiceCode,
                TotalPrice = best.TotalPrice,
                Currency = best.Currency,
                EstimatedDeliveryDate = best.EstimatedDeliveryDate
            };
            _db.RateQuotes.Add(entity);
            await _db.SaveChangesAsync(ct);
        }
        return response;
    }
}




