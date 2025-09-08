using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using DhlApi.Contracts;
using DhlApi.Services;
using Microsoft.Extensions.Options;

namespace DhlApi.Clients;

public class DhlApiHttpClient : IDhlApiClient
{
    private readonly HttpClient _httpClient;
    private readonly DhlOptions _options;
    private readonly ILogger<DhlApiHttpClient> _logger;

    public DhlApiHttpClient(HttpClient httpClient, IOptions<DhlOptions> options, ILogger<DhlApiHttpClient> logger)
    {
        _httpClient = httpClient;
        _options = options.Value;
        _logger = logger;
        
        if (!string.IsNullOrWhiteSpace(_options.ApiBaseUrl))
        {
            // Asegurar que la URL base termine con /
            var baseUrl = _options.ApiBaseUrl.TrimEnd('/') + "/";
            _httpClient.BaseAddress = new Uri(baseUrl);
        }
        // Configurar autenticación con API Key + Secret
        if (!string.IsNullOrWhiteSpace(_options.ApiKey) && !string.IsNullOrWhiteSpace(_options.ApiSecret))
        {
            // Basic Auth: username = ApiKey, password = ApiSecret
            var basicAuth = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{_options.ApiKey}:{_options.ApiSecret}"));
            _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", basicAuth);
            
            _logger.LogInformation("Authentication configured with API Key: {ApiKey}", _options.ApiKey[..8] + "***");
        }
        _httpClient.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
    }

    public async Task<RateQuoteResponse> GetRatesAsync(RateQuoteRequest request, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Requesting rates from {Origin} to {Destination}", 
            $"{request.OriginCountry}-{request.OriginPostalCode}",
            $"{request.DestinationCountry}-{request.DestinationPostalCode}");

        // Mapear a formato MyDHL API estándar
        var dhlRequest = new
        {
            customerDetails = new
            {
                shipperDetails = new
                {
                    postalAddress = new
                    {
                        postalCode = request.OriginPostalCode,
                        cityName = "Origin City",
                        countryCode = request.OriginCountry
                    },
                    contactInformation = new
                    {
                        fullName = "Test Shipper",
                        companyName = "Test Company",
                        phone = "+1234567890",
                        email = "test@test.com"
                    }
                },
                receiverDetails = new
                {
                    postalAddress = new
                    {
                        postalCode = request.DestinationPostalCode,
                        cityName = "Destination City", 
                        countryCode = request.DestinationCountry
                    },
                    contactInformation = new
                    {
                        fullName = "Test Receiver",
                        companyName = "Test Company",
                        phone = "+1234567890",
                        email = "test@test.com"
                    }
                }
            },
            accounts = new[]
            {
                new { typeCode = "shipper", number = _options.AccountNumber ?? "123456789" }
            },
            packages = new[]
            {
                new
                {
                    weight = request.WeightKg,
                    dimensions = new
                    {
                        length = request.LengthCm,
                        width = request.WidthCm,
                        height = request.HeightCm
                    },
                    typeCode = "BOX"
                }
            },
            plannedShippingDateAndTime = DateTime.UtcNow.AddDays(1).ToString("yyyy-MM-ddTHH:mm:ss"),
            unitOfMeasurement = "metric",
            currencyCode = "USD",
            isCustomsDeclarable = false
        };

        var json = JsonSerializer.Serialize(dhlRequest, JsonOptions);
        var content = new StringContent(json, Encoding.UTF8, "application/json");
        
        try
        {
            _logger.LogInformation("Calling DHL API: POST /rates with payload size: {Size} bytes", json.Length);
            
            var fullUrl = $"{_options.ApiBaseUrl.TrimEnd('/')}/rates";
            _logger.LogInformation("Full URL being called: {Url}", fullUrl);
            var response = await _httpClient.PostAsync(fullUrl, content, cancellationToken);
            
            _logger.LogInformation("DHL API response: {StatusCode} {ReasonPhrase}", 
                (int)response.StatusCode, response.ReasonPhrase);
            
            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync(cancellationToken);
                _logger.LogError("DHL API error {StatusCode}: {Error}", response.StatusCode, errorContent);
                _logger.LogInformation("Request payload was: {Payload}", json);
                throw new HttpRequestException($"DHL API error {response.StatusCode}: {response.ReasonPhrase}");
            }

            var body = await response.Content.ReadAsStringAsync(cancellationToken);
            _logger.LogInformation("DHL API success: Response size: {Size} bytes", body.Length);
            
            var dhlResponse = JsonSerializer.Deserialize<dynamic>(body, JsonOptions);
            
            // Mapear respuesta de MyDHL a nuestro formato
            var services = new List<RateServiceDto>();
            
            // TODO: Mapear la respuesta real de MyDHL cuando tengamos las keys
            // Por ahora devolvemos datos de ejemplo
            services.Add(new RateServiceDto 
            { 
                ServiceCode = "EXPRESS", 
                TotalPrice = 25.50m, 
                Currency = "USD", 
                EstimatedDeliveryDate = DateTime.UtcNow.AddDays(2) 
            });
            
            _logger.LogInformation("Mapped {ServiceCount} services from DHL response", services.Count);
            return new RateQuoteResponse { Services = services };
        }
        catch (HttpRequestException)
        {
            throw;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing rates request");
            throw new InvalidOperationException("Error procesando cotización", ex);
        }
    }

    public async Task<CreateShipmentResponse> CreateShipmentAsync(CreateShipmentRequest request, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Creating shipment for rate quote {RateQuoteId}", request.RateQuoteId);

        // Mapear a formato MyDHL API para crear shipment
        var dhlRequest = new
        {
            plannedShippingDateAndTime = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss"),
            pickup = new { isRequested = false },
            productCode = request.ServiceCode ?? "EXPRESS",
            // ... resto del mapeo según documentación MyDHL
        };

        var json = JsonSerializer.Serialize(dhlRequest, JsonOptions);
        var content = new StringContent(json, Encoding.UTF8, "application/json");
        
        try
        {
            var response = await _httpClient.PostAsync("/shipments", content, cancellationToken);
            
            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync(cancellationToken);
                _logger.LogWarning("DHL API returned {StatusCode}: {Error}", response.StatusCode, SanitizeForLog(errorContent));
                throw new HttpRequestException($"DHL API error: {response.StatusCode}");
            }

            var body = await response.Content.ReadAsStringAsync(cancellationToken);
            
            // TODO: Mapear respuesta real de MyDHL
            // Por ahora devolvemos datos de ejemplo
            return new CreateShipmentResponse
            {
                TrackingNumber = $"JD{Random.Shared.NextInt64(1_000_000_000, 9_999_999_999)}",
                LabelPdfBase64 = Convert.ToBase64String(Encoding.UTF8.GetBytes("PDF-MOCK-DATA"))
            };
        }
        catch (HttpRequestException)
        {
            throw;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating shipment");
            throw new InvalidOperationException("Error creando envío", ex);
        }
    }

    public async Task<TrackingResponse> GetTrackingAsync(string trackingNumber, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Requesting tracking for {TrackingNumber}", SanitizeForLog(trackingNumber));

        try
        {
            var response = await _httpClient.GetAsync($"/tracking?shipmentTrackingNumber={trackingNumber}", cancellationToken);
            
            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync(cancellationToken);
                _logger.LogWarning("DHL API returned {StatusCode}: {Error}", response.StatusCode, SanitizeForLog(errorContent));
                throw new HttpRequestException($"DHL API error: {response.StatusCode}");
            }

            var body = await response.Content.ReadAsStringAsync(cancellationToken);
            
            // TODO: Mapear respuesta real de MyDHL
            // Por ahora devolvemos datos de ejemplo
            return new TrackingResponse
            {
                TrackingNumber = trackingNumber,
                Events = new List<TrackingEventDto>
                {
                    new TrackingEventDto { Status = "CREATED", Description = "Shipment created", Location = "Origin", Timestamp = DateTime.UtcNow.AddHours(-5) },
                    new TrackingEventDto { Status = "IN_TRANSIT", Description = "In transit", Location = "Hub", Timestamp = DateTime.UtcNow.AddHours(-2) }
                }
            };
        }
        catch (HttpRequestException)
        {
            throw;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting tracking");
            throw new InvalidOperationException("Error obteniendo tracking", ex);
        }
    }

    private static string SanitizeForLog(string input)
    {
        // Remover información sensible de logs
        if (string.IsNullOrEmpty(input)) return input;
        
        // Ocultar números de tracking parcialmente
        if (input.Length > 6)
        {
            return input[..3] + "***" + input[^3..];
        }
        
        return input.Length > 2 ? input[..2] + "***" : "***";
    }

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };
}