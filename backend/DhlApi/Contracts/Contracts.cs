namespace DhlApi.Contracts;

public class RateQuoteRequest
{
    public string OriginCountry { get; set; } = string.Empty;
    public string OriginPostalCode { get; set; } = string.Empty;
    public string DestinationCountry { get; set; } = string.Empty;
    public string DestinationPostalCode { get; set; } = string.Empty;
    public decimal WeightKg { get; set; }
    public decimal LengthCm { get; set; }
    public decimal WidthCm { get; set; }
    public decimal HeightCm { get; set; }
}

public class RateServiceDto
{
    public string ServiceCode { get; set; } = string.Empty;
    public decimal TotalPrice { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime? EstimatedDeliveryDate { get; set; }
}

public class RateQuoteResponse
{
    public List<RateServiceDto> Services { get; set; } = new();
}

public class CreateShipmentRequest
{
    public int? RateQuoteId { get; set; }
    public string? ServiceCode { get; set; }
    public RateQuoteRequest? Details { get; set; }
}

public class CreateShipmentResponse
{
    public string TrackingNumber { get; set; } = string.Empty;
    public string? LabelUrl { get; set; }
    public string? LabelPdfBase64 { get; set; }
}

public class TrackingEventDto
{
    public string Status { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Location { get; set; }
    public DateTime Timestamp { get; set; }
}

public class TrackingResponse
{
    public string TrackingNumber { get; set; } = string.Empty;
    public List<TrackingEventDto> Events { get; set; } = new();
}




