namespace DhlApi.Middleware;

public class RequestLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestLoggingMiddleware> _logger;

    public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var startTime = DateTime.UtcNow;
        var requestId = Guid.NewGuid().ToString("N")[..8];
        
        _logger.LogInformation("[{RequestId}] {Method} {Path} started", 
            requestId, context.Request.Method, context.Request.Path);

        try
        {
            await _next(context);
            
            var duration = DateTime.UtcNow - startTime;
            _logger.LogInformation("[{RequestId}] {Method} {Path} completed in {Duration}ms with {StatusCode}", 
                requestId, context.Request.Method, context.Request.Path, 
                duration.TotalMilliseconds, context.Response.StatusCode);
        }
        catch (Exception ex)
        {
            var duration = DateTime.UtcNow - startTime;
            _logger.LogError(ex, "[{RequestId}] {Method} {Path} failed in {Duration}ms", 
                requestId, context.Request.Method, context.Request.Path, duration.TotalMilliseconds);
            throw;
        }
    }
}
