using DhlApi.Clients;
using DhlApi.Contracts;
using DhlApi.Domain.Entities;
using DhlApi.Persistence;
using Microsoft.EntityFrameworkCore;

namespace DhlApi.Services;

public class TrackingService
{
    private readonly IDhlApiClient _client;
    private readonly ApplicationDbContext _db;

    public TrackingService(IDhlApiClient client, ApplicationDbContext db)
    {
        _client = client;
        _db = db;
    }

    public async Task<TrackingResponse> GetAsync(string trackingNumber, CancellationToken ct)
    {
        var response = await _client.GetTrackingAsync(trackingNumber, ct);

        var shipment = await _db.Shipments.FirstOrDefaultAsync(s => s.TrackingNumber == trackingNumber, ct);
        if (shipment != null)
        {
            var existing = await _db.TrackingEvents
                .Where(e => e.ShipmentId == shipment.Id)
                .ToListAsync(ct);

            foreach (var ev in response.Events.OrderBy(e => e.Timestamp))
            {
                if (!existing.Any(x => x.Status == ev.Status && x.Timestamp == ev.Timestamp))
                {
                    _db.TrackingEvents.Add(new TrackingEvent
                    {
                        ShipmentId = shipment.Id,
                        Status = ev.Status,
                        Description = ev.Description,
                        Location = ev.Location,
                        Timestamp = ev.Timestamp
                    });
                }
            }
            await _db.SaveChangesAsync(ct);
        }

        return response;
    }
}




