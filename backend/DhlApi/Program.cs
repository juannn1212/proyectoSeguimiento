using DhlApi.Clients;
using DhlApi.Contracts;
using DhlApi.Middleware;
using DhlApi.Persistence;
using DhlApi.Services;
using DhlApi.Validators;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Polly;
using Polly.Extensions.Http;

var builder = WebApplication.CreateBuilder(args);

// Logging
builder.Logging.ClearProviders();
builder.Logging.AddConsole();
builder.Logging.AddDebug();
builder.Logging.SetMinimumLevel(LogLevel.Information);

// Servicios
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddValidatorsFromAssemblyContaining<RateQuoteRequestValidator>();

// CORS (permite frontend durante desarrollo)
var corsPolicy = "AllowFrontend";
builder.Services.AddCors(options =>
{
    options.AddPolicy(corsPolicy, policy =>
        policy
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowAnyOrigin());
});

// EF Core (SQL Server) - cadena de conexión desde configuración
builder.Services.AddDbContext<ApplicationDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") ??
                           Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection");
    if (!string.IsNullOrWhiteSpace(connectionString))
    {
        options.UseSqlServer(connectionString);
    }
});

// Options para DHL
builder.Services.Configure<DhlOptions>(builder.Configuration.GetSection("Dhl"));

// HttpClient + Polly
builder.Services.AddHttpClient("DhlHttpClient")
    .AddTransientHttpErrorPolicy(p => p.WaitAndRetryAsync(new[]
    {
        TimeSpan.FromMilliseconds(300),
        TimeSpan.FromMilliseconds(800),
        TimeSpan.FromMilliseconds(1500)
    }))
    .AddTransientHttpErrorPolicy(p => p.CircuitBreakerAsync(5, TimeSpan.FromSeconds(30)));

// IDhlApiClient (mock temporal mientras se aprueba la API)
builder.Services.AddScoped<IDhlApiClient>(sp =>
{
    var env = sp.GetRequiredService<IHostEnvironment>();
    var opts = sp.GetRequiredService<IOptions<DhlOptions>>().Value;
    
    // Usar mock si estamos en Development o si la API está en "Pending"
    if (env.IsDevelopment())
    {
        var logger = sp.GetRequiredService<ILogger<MockDhlApiClient>>();
        return new MockDhlApiClient(logger);
    }
    
    if (string.IsNullOrWhiteSpace(opts.ApiKey) || string.IsNullOrWhiteSpace(opts.ApiBaseUrl))
    {
        throw new InvalidOperationException("DHL configuration missing. Set Dhl:ApiBaseUrl and Dhl:ApiKey.");
    }
    var httpFactory = sp.GetRequiredService<IHttpClientFactory>();
    var http = httpFactory.CreateClient("DhlHttpClient");
    var httpLogger = sp.GetRequiredService<ILogger<DhlApiHttpClient>>();
    return new DhlApiHttpClient(http, Options.Create(opts), httpLogger);
});

// Servicios de dominio
builder.Services.AddScoped<RatesService>();
builder.Services.AddScoped<ShipmentsService>();
builder.Services.AddScoped<TrackingService>();

var app = builder.Build();

// Pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseMiddleware<RequestLoggingMiddleware>();
app.UseCors(corsPolicy);
app.UseHttpsRedirection();

app.MapControllers();

app.Run();
