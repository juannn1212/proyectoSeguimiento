using DhlApi.Contracts;

namespace DhlApi.Clients;

public class MockDhlApiClient : IDhlApiClient
{
    private readonly ILogger<MockDhlApiClient> _logger;

    public MockDhlApiClient(ILogger<MockDhlApiClient> logger)
    {
        _logger = logger;
    }

    public Task<RateQuoteResponse> GetRatesAsync(RateQuoteRequest request, CancellationToken cancellationToken)
    {
        _logger.LogInformation("MOCK: Getting rates from {Origin} to {Destination}", 
            $"{request.OriginCountry}-{request.OriginPostalCode}",
            $"{request.DestinationCountry}-{request.DestinationPostalCode}");
            
        var resp = new RateQuoteResponse
        {
            Services = new List<RateServiceDto>
            {
                new RateServiceDto { ServiceCode = "EXPRESS WORLDWIDE", TotalPrice = 45.50m, Currency = "USD", EstimatedDeliveryDate = DateTime.UtcNow.AddDays(2) },
                new RateServiceDto { ServiceCode = "EXPRESS 12:00", TotalPrice = 65.25m, Currency = "USD", EstimatedDeliveryDate = DateTime.UtcNow.AddDays(1) },
                new RateServiceDto { ServiceCode = "EXPRESS 10:30", TotalPrice = 85.75m, Currency = "USD", EstimatedDeliveryDate = DateTime.UtcNow.AddDays(1) }
            }
        };
        
        _logger.LogInformation("MOCK: Returning {ServiceCount} rate options", resp.Services.Count);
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




