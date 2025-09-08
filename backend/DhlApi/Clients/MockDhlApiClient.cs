using DhlApi.Contracts;

namespace DhlApi.Clients;

public class MockDhlApiClient : IDhlApiClient
{
    public Task<RateQuoteResponse> GetRatesAsync(RateQuoteRequest request, CancellationToken cancellationToken)
    {
        var resp = new RateQuoteResponse
        {
            Services = new List<RateServiceDto>
            {
                new RateServiceDto { ServiceCode = "EXPRESS", TotalPrice = 25.50m, Currency = "USD", EstimatedDeliveryDate = DateTime.UtcNow.AddDays(2) },
                new RateServiceDto { ServiceCode = "ECONOMY", TotalPrice = 15.75m, Currency = "USD", EstimatedDeliveryDate = DateTime.UtcNow.AddDays(4) }
            }
        };
        return Task.FromResult(resp);
    }

    public Task<CreateShipmentResponse> CreateShipmentAsync(CreateShipmentRequest request, CancellationToken cancellationToken)
    {
        var resp = new CreateShipmentResponse
        {
            TrackingNumber = $"JD{Random.Shared.NextInt64(1_000_000_000,9_999_999_999)}",
            LabelPdfBase64 = Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes("PDF-MOCK"))
        };
        return Task.FromResult(resp);
    }

    public Task<TrackingResponse> GetTrackingAsync(string trackingNumber, CancellationToken cancellationToken)
    {
        var resp = new TrackingResponse
        {
            TrackingNumber = trackingNumber,
            Events = new List<TrackingEventDto>
            {
                new TrackingEventDto { Status = "CREATED", Description = "Shipment created", Location = "Origin", Timestamp = DateTime.UtcNow.AddHours(-5) },
                new TrackingEventDto { Status = "IN_TRANSIT", Description = "In transit", Location = "Hub", Timestamp = DateTime.UtcNow.AddHours(-2) }
            }
        };
        return Task.FromResult(resp);
    }
}




