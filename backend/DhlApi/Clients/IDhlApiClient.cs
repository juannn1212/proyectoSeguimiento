using DhlApi.Contracts;

namespace DhlApi.Clients;

public interface IDhlApiClient
{
    Task<RateQuoteResponse> GetRatesAsync(RateQuoteRequest request, CancellationToken cancellationToken);
    Task<CreateShipmentResponse> CreateShipmentAsync(CreateShipmentRequest request, CancellationToken cancellationToken);
    Task<TrackingResponse> GetTrackingAsync(string trackingNumber, CancellationToken cancellationToken);
}




