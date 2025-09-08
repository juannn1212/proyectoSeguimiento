using DhlApi.Contracts;
using DhlApi.Services;
using DhlApi.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DhlApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ShipmentsController : ControllerBase
{
    private readonly ShipmentsService _service;
    private readonly ApplicationDbContext _db;
    private readonly ILogger<ShipmentsController> _logger;

    public ShipmentsController(ShipmentsService service, ApplicationDbContext db, ILogger<ShipmentsController> logger)
    {
        _service = service;
        _db = db;
        _logger = logger;
    }

    [HttpPost]
    public async Task<ActionResult<CreateShipmentResponse>> Create([FromBody] CreateShipmentRequest request, CancellationToken ct)
    {
        try
        {
            var resp = await _service.CreateAsync(request, ct);
            return Ok(resp);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Error interno del servidor" });
        }
    }

    [HttpGet("{trackingNumber}")]
    public async Task<IActionResult> Get(string trackingNumber, CancellationToken ct)
    {
        var shipment = await _db.Shipments
            .Include(s => s.RateQuote)
            .FirstOrDefaultAsync(s => s.TrackingNumber == trackingNumber, ct);

        if (shipment == null)
        {
            return NotFound(new { message = "Envío no encontrado" });
        }

        return Ok(new
        {
            trackingNumber = shipment.TrackingNumber,
            status = shipment.Status,
            createdAt = shipment.CreatedAt,
            hasLabel = shipment.LabelPdf != null || !string.IsNullOrEmpty(shipment.LabelUrl),
            rateQuote = shipment.RateQuote
        });
    }

    [HttpGet("{trackingNumber}/label")]
    public async Task<IActionResult> GetLabel(string trackingNumber, CancellationToken ct)
    {
        _logger.LogInformation("Getting label for tracking: {TrackingNumber}", trackingNumber);
        
        var shipment = await _db.Shipments
            .FirstOrDefaultAsync(s => s.TrackingNumber == trackingNumber, ct);

        _logger.LogInformation("Shipment found: {Found}, HasPdf: {HasPdf}, HasUrl: {HasUrl}", 
            shipment != null, 
            shipment?.LabelPdf?.Length > 0, 
            !string.IsNullOrEmpty(shipment?.LabelUrl));

        if (shipment == null)
        {
            _logger.LogWarning("Shipment not found for tracking: {TrackingNumber}", trackingNumber);
            return NotFound(new { message = "Envío no encontrado" });
        }

        // Si tenemos PDF guardado Y es válido (más de 100 bytes), lo devolvemos
        if (shipment.LabelPdf != null && shipment.LabelPdf.Length > 100)
        {
            _logger.LogInformation("Returning stored PDF, size: {Size} bytes", shipment.LabelPdf.Length);
            return File(shipment.LabelPdf, "application/pdf", $"label_{trackingNumber}.pdf");
        }
        else if (shipment.LabelPdf != null)
        {
            _logger.LogWarning("PDF too small ({Size} bytes), regenerating document", shipment.LabelPdf.Length);
        }

        // Si tenemos URL, redirigimos
        if (!string.IsNullOrEmpty(shipment.LabelUrl))
        {
            _logger.LogInformation("Redirecting to stored URL: {Url}", shipment.LabelUrl);
            return Redirect(shipment.LabelUrl);
        }

        _logger.LogInformation("Generating HTML label for tracking: {TrackingNumber}", trackingNumber);
        
        // Generar HTML que se puede abrir e imprimir
        var labelHtml = $@"<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <title>Etiqueta DHL - {trackingNumber}</title>
    <style>
        body {{ font-family: Arial, sans-serif; margin: 0; padding: 10px; background: #f5f5f5; }}
        .container {{ max-width: 600px; margin: 0 auto; background: white; border: 3px solid #E30613; border-radius: 10px; overflow: hidden; }}
        .header {{ background: #E30613; color: white; text-align: center; padding: 20px; }}
        .tracking {{ background: #FFCC00; text-align: center; padding: 15px; font-size: 20px; font-weight: bold; word-break: break-all; }}
        .section {{ padding: 15px; border-bottom: 1px solid #eee; }}
        .section h3 {{ margin: 0 0 10px 0; font-size: 16px; }}
        .print-btn {{ position: fixed; top: 10px; right: 10px; background: #E30613; color: white; border: none; padding: 10px 15px; border-radius: 5px; cursor: pointer; z-index: 1000; }}
        @media (max-width: 768px) {{
            body {{ padding: 5px; }}
            .container {{ border-radius: 5px; }}
            .header {{ padding: 15px; }}
            .header h1 {{ font-size: 1.5em; margin: 0; }}
            .tracking {{ font-size: 16px; padding: 10px; }}
            .section {{ padding: 10px; }}
            .print-btn {{ top: 5px; right: 5px; padding: 8px 12px; font-size: 12px; }}
        }}
        @media print {{ .print-btn {{ display: none; }} body {{ background: white; padding: 0; }} }}
    </style>
</head>
<body>
    <button class='print-btn' onclick='window.print()'>🖨️ Imprimir</button>
    <div class='container'>
        <div class='header'>
            <h1>DHL EXPRESS</h1>
            <p>ETIQUETA DE ENVÍO</p>
        </div>
        <div class='tracking'>TRACKING: {trackingNumber}</div>
        <div class='section'>
            <h3>📤 REMITENTE</h3>
            <strong>Test Company SAS</strong><br>
            Calle 123 #45-67<br>
            Bogotá, Colombia 110111<br>
            Tel: +57 300 123 4567
        </div>
        <div class='section'>
            <h3>📥 DESTINATARIO</h3>
            <strong>Test Receiver Inc.</strong><br>
            123 Main Street<br>
            Miami, FL 33101, USA<br>
            Tel: +1 305 123 4567
        </div>
        <div class='section'>
            <h3>📦 DETALLES</h3>
            <p><strong>Servicio:</strong> EXPRESS WORLDWIDE</p>
            <p><strong>Peso:</strong> 1.0 kg</p>
            <p><strong>Dimensiones:</strong> 20 x 15 x 10 cm</p>
            <p><strong>Fecha:</strong> {DateTime.Now:dd/MM/yyyy HH:mm}</p>
        </div>
    </div>
</body>
</html>";
        _logger.LogInformation("Returning HTML label, length: {Length} chars", labelHtml.Length);
        return Content(labelHtml, "text/html");
    }

    [HttpGet("{trackingNumber}/invoice")]
    public async Task<IActionResult> GetInvoice(string trackingNumber, CancellationToken ct)
    {
        _logger.LogInformation("Getting invoice for tracking: {TrackingNumber}", trackingNumber);
        
        var shipment = await _db.Shipments
            .Include(s => s.RateQuote)
            .FirstOrDefaultAsync(s => s.TrackingNumber == trackingNumber, ct);

        if (shipment == null)
        {
            _logger.LogWarning("Shipment not found for invoice: {TrackingNumber}", trackingNumber);
            return NotFound(new { message = "Envío no encontrado" });
        }

        _logger.LogInformation("Generating beautiful HTML invoice for tracking: {TrackingNumber}", trackingNumber);

        // Generar factura HTML súper bonita y profesional
        var invoiceHtml = $@"<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <title>Factura Comercial DHL - {trackingNumber}</title>
    <style>
        body {{ font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 10px; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); }}
        .invoice {{ max-width: 900px; margin: 0 auto; background: white; box-shadow: 0 20px 40px rgba(0,0,0,0.1); border-radius: 15px; overflow: hidden; }}
        .header {{ background: linear-gradient(135deg, #E30613 0%, #FF6B35 100%); color: white; text-align: center; padding: 30px 15px; }}
        .header h1 {{ margin: 0; font-size: 2em; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }}
        .header p {{ margin: 10px 0 0 0; font-size: 1em; opacity: 0.9; }}
        .info-bar {{ background: #FFCC00; padding: 15px; text-align: center; font-weight: bold; color: #333; font-size: 14px; }}
        .content {{ padding: 20px; }}
        .company-grid {{ display: grid; grid-template-columns: 1fr; gap: 20px; margin: 20px 0; }}
        .company-card {{ background: #f8f9fa; border-radius: 10px; padding: 20px; border-left: 5px solid #E30613; }}
        .company-card h3 {{ margin: 0 0 15px 0; color: #E30613; font-size: 1.1em; }}
        .company-card strong {{ display: block; font-size: 1em; margin-bottom: 8px; }}
        .products-table {{ width: 100%; border-collapse: collapse; margin: 20px 0; border-radius: 10px; overflow: hidden; box-shadow: 0 5px 15px rgba(0,0,0,0.08); }}
        .products-table th {{ background: linear-gradient(135deg, #E30613 0%, #FF6B35 100%); color: white; padding: 12px 8px; text-align: left; font-weight: bold; font-size: 12px; }}
        .products-table td {{ padding: 12px 8px; border-bottom: 1px solid #eee; font-size: 12px; }}
        .products-table tr:hover {{ background: #f8f9fa; }}
        .totals {{ background: #f8f9fa; border-radius: 10px; padding: 20px; margin: 20px 0; }}
        .totals-table {{ width: 100%; }}
        .totals-table td {{ padding: 6px 0; border-bottom: 1px solid #ddd; font-size: 13px; }}
        .total-final {{ background: #E30613; color: white; font-weight: bold; }}
        .declaration {{ background: #e3f2fd; border-radius: 10px; padding: 20px; margin: 20px 0; border-left: 5px solid #2196f3; }}
        .signature {{ text-align: center; margin: 30px 0; }}
        .signature-line {{ border-top: 2px solid #333; width: 250px; margin: 20px auto 10px auto; }}
        .footer {{ text-align: center; color: #666; font-size: 0.8em; padding: 15px; background: #f8f9fa; }}
        .print-btn {{ position: fixed; top: 10px; right: 10px; background: #E30613; color: white; border: none; padding: 12px 16px; border-radius: 8px; cursor: pointer; font-weight: bold; box-shadow: 0 5px 15px rgba(227,6,19,0.3); z-index: 1000; }}
        .print-btn:hover {{ background: #c4050f; transform: translateY(-2px); }}
        
        @media (min-width: 768px) {{
            body {{ padding: 20px; }}
            .header {{ padding: 40px 20px; }}
            .header h1 {{ font-size: 2.5em; }}
            .content {{ padding: 40px; }}
            .company-grid {{ grid-template-columns: 1fr 1fr; gap: 30px; margin: 30px 0; }}
            .company-card {{ padding: 25px; }}
            .products-table th {{ padding: 15px; font-size: 14px; }}
            .products-table td {{ padding: 15px; font-size: 14px; }}
            .totals {{ padding: 25px; margin: 30px 0; }}
            .totals-table {{ max-width: 400px; margin-left: auto; }}
            .totals-table td {{ font-size: 14px; }}
            .print-btn {{ top: 20px; right: 20px; padding: 15px 20px; }}
        }}
        
        @media print {{ .print-btn {{ display: none; }} body {{ background: white; padding: 0; }} }}
    </style>
</head>
<body>
    <button class='print-btn' onclick='window.print()'>🖨️ Imprimir PDF</button>
    
    <div class='invoice'>
        <div class='header'>
            <h1>🚚 DHL EXPRESS</h1>
            <p>FACTURA COMERCIAL / COMMERCIAL INVOICE</p>
        </div>
        
        <div class='info-bar'>
            📄 Envío: {trackingNumber} | 📅 Fecha: {DateTime.Now:dd/MM/yyyy} | 🧾 Factura: INV-{trackingNumber[^6..]}
        </div>
        
        <div class='content'>
            <div class='company-grid'>
                <div class='company-card'>
                    <h3>📤 EXPORTADOR / EXPORTER</h3>
                    <strong>Test Company SAS</strong>
                    <div>NIT: 900.123.456-7</div>
                    <div>Calle 123 #45-67, Oficina 890</div>
                    <div>Bogotá D.C., Colombia 110111</div>
                    <div>📞 +57 300 123 4567</div>
                    <div>✉️ export@testcompany.com</div>
                </div>
                
                <div class='company-card'>
                    <h3>📥 CONSIGNATARIO / CONSIGNEE</h3>
                    <strong>Test Receiver Inc.</strong>
                    <div>Tax ID: 12-3456789</div>
                    <div>123 Main Street, Suite 456</div>
                    <div>Miami, FL 33101, USA</div>
                    <div>📞 +1 (305) 123-4567</div>
                    <div>✉️ import@receiver.com</div>
                </div>
            </div>
            
            <table class='products-table'>
                <thead>
                    <tr>
                        <th>📦 DESCRIPCIÓN / DESCRIPTION</th>
                        <th>QTY</th>
                        <th>💰 VALOR UNIT.</th>
                        <th>⚖️ PESO</th>
                        <th>🌍 ORIGEN</th>
                        <th>💵 TOTAL</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>
                            <strong>Documentos comerciales y productos varios</strong><br>
                            <em style='color: #666;'>Commercial documents and miscellaneous products</em><br>
                            <small style='color: #999;'>HS Code: 4901.99.00</small>
                        </td>
                        <td>1 PCS</td>
                        <td>$100.00</td>
                        <td>1.0 kg</td>
                        <td>🇨🇴 Colombia</td>
                        <td><strong>$100.00</strong></td>
                    </tr>
                </tbody>
            </table>
            
            <div class='totals'>
                <h3 style='margin-top: 0; color: #E30613;'>💰 RESUMEN DE COSTOS</h3>
                <table class='totals-table'>
                    <tr><td>Subtotal mercancías:</td><td style='text-align: right;'><strong>$100.00 USD</strong></td></tr>
                    <tr><td>🚚 Flete DHL Express:</td><td style='text-align: right;'><strong>$45.50 USD</strong></td></tr>
                    <tr><td>🛡️ Seguro de mercancías:</td><td style='text-align: right;'><strong>$2.00 USD</strong></td></tr>
                    <tr><td>📋 Manejo documentario:</td><td style='text-align: right;'><strong>$3.00 USD</strong></td></tr>
                    <tr><td>🏛️ Impuestos estimados:</td><td style='text-align: right;'><strong>$4.55 USD</strong></td></tr>
                    <tr class='total-final'><td style='padding: 15px 0;'>💎 TOTAL GENERAL:</td><td style='text-align: right; padding: 15px 0;'><strong>$155.05 USD</strong></td></tr>
                </table>
            </div>
            
            <div class='declaration'>
                <h3 style='margin-top: 0; color: #2196f3;'>📋 DECLARACIÓN ADUANERA</h3>
                <p><strong>Certifico bajo juramento que:</strong></p>
                <ul style='margin: 15px 0; padding-left: 20px;'>
                    <li>La información contenida en esta factura es verdadera y correcta</li>
                    <li>El valor declarado representa el precio realmente pagado</li>
                    <li>Las mercancías descritas son exactas y completas</li>
                    <li>Cumplo con todas las regulaciones de exportación aplicables</li>
                </ul>
                <p><em>Esta declaración se hace bajo las penalidades de perjurio según las leyes aplicables.</em></p>
            </div>
            
            <div class='signature'>
                <div class='signature-line'></div>
                <p><strong>Firma autorizada del exportador</strong></p>
                <p style='font-size: 0.9em; color: #666;'>Nombre: _________________ Fecha: {DateTime.Now:dd/MM/yyyy}</p>
            </div>
        </div>
        
        <div class='footer'>
            <strong>📋 DOCUMENTO OFICIAL PARA DECLARACIÓN ADUANERA</strong><br>
            Generado automáticamente el {DateTime.Now:dd/MM/yyyy} a las {DateTime.Now:HH:mm}<br>
            DHL Express - Sistema de gestión de envíos internacionales<br>
            <em>Este documento es válido para propósitos comerciales y aduaneros</em>
        </div>
    </div>
</body>
</html>";

        _logger.LogInformation("Returning beautiful HTML invoice, length: {Length} chars", invoiceHtml.Length);
        return Content(invoiceHtml, "text/html");
    }

    private byte[] GenerateMockLabelPdf(string trackingNumber)
    {
        var content = $@"ETIQUETA DE ENVÍO DHL EXPRESS
        
Tracking Number: {trackingNumber}
Fecha: {DateTime.Now:dd/MM/yyyy HH:mm}

REMITENTE:
Test Company
Origin City, CO 110111

DESTINATARIO:  
Test Receiver
Destination City, US 33101

SERVICIO: EXPRESS WORLDWIDE
PESO: 1.0 kg
DIMENSIONES: 10x10x10 cm

*** ETIQUETA GENERADA PARA DEMO ***";

        return System.Text.Encoding.UTF8.GetBytes(content);
    }

    private byte[] GenerateMockInvoicePdf(string trackingNumber, Domain.Entities.Shipment shipment)
    {
        var content = $@"FACTURA COMERCIAL - DHL EXPRESS

Número de envío: {trackingNumber}
Fecha: {DateTime.Now:dd/MM/yyyy HH:mm}

DETALLES DE FACTURACIÓN:
- Servicio: EXPRESS WORLDWIDE
- Peso: 1.0 kg  
- Dimensiones: 10x10x10 cm
- Costo base: $45.50 USD
- Impuestos: $4.55 USD
- Total: $50.05 USD

REMITENTE:
Test Company
Origin City, CO 110111

DESTINATARIO:
Test Receiver  
Destination City, US 33101

*** FACTURA GENERADA PARA DEMO ***
Válida para propósitos de demostración únicamente.";

        return System.Text.Encoding.UTF8.GetBytes(content);
    }

    private byte[] GenerateSimplePdf(string content)
    {
        // Generar un PDF básico pero válido usando solo .NET
        var pdfContent = $@"%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Resources <<
/Font <<
/F1 4 0 R
>>
>>
/Contents 5 0 R
>>
endobj

4 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

5 0 obj
<<
/Length {content.Length + 100}
>>
stream
BT
/F1 12 Tf
50 750 Td
({content.Replace("\n", ") Tj 0 -15 Td (")}) Tj
ET
endstream
endobj

xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000269 00000 n 
0000000337 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
{400 + content.Length}
%%EOF";

        return System.Text.Encoding.UTF8.GetBytes(pdfContent);
    }

    private string GenerateShippingLabelHtml(string trackingNumber, Domain.Entities.Shipment shipment)
    {
        return $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <title>Etiqueta DHL - {trackingNumber}</title>
    <style>
        body {{ font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }}
        .label {{ background: white; border: 3px solid #E30613; padding: 30px; max-width: 600px; margin: 0 auto; }}
        .header {{ text-align: center; background: #E30613; color: white; padding: 20px; margin: -30px -30px 20px -30px; }}
        .tracking {{ font-size: 24px; font-weight: bold; text-align: center; background: #FFCC00; padding: 15px; margin: 20px 0; }}
        .section {{ margin: 15px 0; padding: 15px; background: #f9f9f9; border-left: 4px solid #E30613; }}
        .row {{ display: flex; justify-content: space-between; margin: 10px 0; }}
        .barcode {{ text-align: center; font-family: monospace; font-size: 18px; letter-spacing: 3px; margin: 20px 0; }}
        .print-btn {{ position: fixed; top: 20px; right: 20px; background: #E30613; color: white; border: none; padding: 15px 20px; border-radius: 5px; cursor: pointer; font-weight: bold; }}
        @media print {{ .print-btn {{ display: none; }} body {{ background: white; margin: 0; }} }}
    </style>
    <script>
        function printPDF() {{
            window.print();
        }}
    </script>
</head>
<body>
    <div class='label'>
        <div class='header'>
            <h1>DHL EXPRESS</h1>
            <p>ETIQUETA DE ENVÍO INTERNACIONAL</p>
        </div>
        
        <div class='tracking'>
            TRACKING: {trackingNumber}
        </div>
        
        <div class='section'>
            <h3>📤 REMITENTE</h3>
            <strong>Test Company SAS</strong><br>
            Calle 123 #45-67<br>
            Bogotá, Colombia 110111<br>
            Tel: +57 300 123 4567<br>
            Email: test@company.com
        </div>
        
        <div class='section'>
            <h3>📥 DESTINATARIO</h3>
            <strong>Test Receiver Inc.</strong><br>
            123 Main Street<br>
            Miami, FL 33101, USA<br>
            Tel: +1 305 123 4567<br>
            Email: receiver@test.com
        </div>
        
        <div class='section'>
            <h3>📦 DETALLES DEL ENVÍO</h3>
            <div class='row'><span><strong>Servicio:</strong></span><span>EXPRESS WORLDWIDE</span></div>
            <div class='row'><span><strong>Peso:</strong></span><span>1.0 kg</span></div>
            <div class='row'><span><strong>Dimensiones:</strong></span><span>20 x 15 x 10 cm</span></div>
            <div class='row'><span><strong>Fecha:</strong></span><span>{DateTime.Now:dd/MM/yyyy HH:mm}</span></div>
        </div>
        
        <div class='barcode'>
            ||||| {trackingNumber} |||||
        </div>
        
        <div style='text-align: center; font-size: 12px; color: #666; margin-top: 30px;'>
            <strong>INSTRUCCIONES:</strong><br>
            1. Pegue esta etiqueta en su paquete de forma visible<br>
            2. Asegúrese de que el código de tracking sea legible<br>
            3. El paquete debe estar listo para recolección<br><br>
            <em>Documento generado el {DateTime.Now:dd/MM/yyyy HH:mm}</em>
        </div>
    </div>
    
    <button class='print-btn' onclick='printPDF()'>🖨️ Imprimir como PDF</button>
</body>
</html>";
    }

    private string GenerateInvoiceHtml(string trackingNumber, Domain.Entities.Shipment shipment)
    {
        return $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <title>Factura Comercial - {trackingNumber}</title>
    <style>
        body {{ font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }}
        .invoice {{ background: white; border: 2px solid #E30613; padding: 30px; max-width: 800px; margin: 0 auto; }}
        .header {{ text-align: center; background: #E30613; color: white; padding: 20px; margin: -30px -30px 20px -30px; }}
        .info-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }}
        .section {{ padding: 15px; background: #f9f9f9; border-left: 4px solid #E30613; }}
        table {{ width: 100%; border-collapse: collapse; margin: 20px 0; }}
        th, td {{ border: 1px solid #ddd; padding: 12px; text-align: left; }}
        th {{ background: #E30613; color: white; }}
        .totals {{ text-align: right; margin: 20px 0; }}
        .total-row {{ font-weight: bold; font-size: 18px; color: #E30613; }}
    </style>
</head>
<body>
    <div class='invoice'>
        <div class='header'>
            <h1>FACTURA COMERCIAL / COMMERCIAL INVOICE</h1>
            <p>DHL EXPRESS - Documento Oficial</p>
        </div>
        
        <div style='text-align: center; margin: 20px 0;'>
            <strong>Número de envío:</strong> {trackingNumber} | 
            <strong>Fecha:</strong> {DateTime.Now:dd/MM/yyyy} |
            <strong>Factura:</strong> INV-{trackingNumber[^6..]}
        </div>
        
        <div class='info-grid'>
            <div class='section'>
                <h3>📤 EXPORTADOR / EXPORTER</h3>
                <strong>Test Company SAS</strong><br>
                NIT: 900123456-7<br>
                Calle 123 #45-67<br>
                Bogotá, Colombia 110111<br>
                Tel: +57 300 123 4567<br>
                Email: export@company.com
            </div>
            
            <div class='section'>
                <h3>📥 CONSIGNATARIO / CONSIGNEE</h3>
                <strong>Test Receiver Inc.</strong><br>
                Tax ID: 12-3456789<br>
                123 Main Street<br>
                Miami, FL 33101, USA<br>
                Tel: +1 305 123 4567<br>
                Email: import@receiver.com
            </div>
        </div>
        
        <table>
            <thead>
                <tr>
                    <th>DESCRIPCIÓN / DESCRIPTION</th>
                    <th>CANT.</th>
                    <th>VALOR UNIT.</th>
                    <th>PESO (kg)</th>
                    <th>PAÍS ORIGEN</th>
                    <th>VALOR TOTAL</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Documentos comerciales y productos varios<br><em>Commercial documents and miscellaneous products</em></td>
                    <td>1</td>
                    <td>$100.00</td>
                    <td>1.0</td>
                    <td>Colombia</td>
                    <td>$100.00</td>
                </tr>
            </tbody>
        </table>
        
        <div class='totals'>
            <table style='width: 300px; margin-left: auto;'>
                <tr><td>Subtotal mercancías:</td><td><strong>$100.00 USD</strong></td></tr>
                <tr><td>Flete DHL Express:</td><td><strong>$45.50 USD</strong></td></tr>
                <tr><td>Seguro:</td><td><strong>$2.00 USD</strong></td></tr>
                <tr><td>Impuestos estimados:</td><td><strong>$4.55 USD</strong></td></tr>
                <tr class='total-row'><td>TOTAL GENERAL:</td><td><strong>$152.05 USD</strong></td></tr>
            </table>
        </div>
        
        <div class='section' style='margin-top: 30px;'>
            <h3>📋 DECLARACIÓN</h3>
            <p>Certifico que la información contenida en esta factura es verdadera y correcta, 
            que el valor declarado representa el precio realmente pagado por las mercancías descritas, 
            y que todos los datos son exactos.</p>
            
            <div style='margin-top: 30px; text-align: center;'>
                <div style='border-top: 2px solid #333; width: 300px; margin: 0 auto;'></div>
                <p><strong>Firma del exportador</strong></p>
            </div>
        </div>
        
        <div style='text-align: center; font-size: 12px; color: #666; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;'>
            <strong>Válido para propósitos aduaneros</strong><br>
            Documento generado automáticamente el {DateTime.Now:dd/MM/yyyy HH:mm}<br>
            DHL Express - Sistema de gestión de envíos
        </div>
    </div>
</body>
</html>";
    }
}