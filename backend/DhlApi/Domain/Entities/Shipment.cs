namespace DhlApi.Domain.Entities;

public class Shipment
{
    public int Id { get; set; }
    public int? RateQuoteId { get; set; }
    public RateQuote? RateQuote { get; set; }
    public string TrackingNumber { get; set; } = string.Empty;
    public string? LabelUrl { get; set; }
    public byte[]? LabelPdf { get; set; }
    public string Status { get; set; } = "Created";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}




