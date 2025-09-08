namespace DhlApi.Domain.Entities;

public class RateQuote
{
    public int Id { get; set; }
    public string OriginCountry { get; set; } = string.Empty;
    public string OriginPostalCode { get; set; } = string.Empty;
    public string DestinationCountry { get; set; } = string.Empty;
    public string DestinationPostalCode { get; set; } = string.Empty;
    public decimal WeightKg { get; set; }
    public decimal LengthCm { get; set; }
    public decimal WidthCm { get; set; }
    public decimal HeightCm { get; set; }
    public string ServiceCode { get; set; } = string.Empty;
    public decimal TotalPrice { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime? EstimatedDeliveryDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}




