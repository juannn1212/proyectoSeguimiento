using iTextSharp.text;
using iTextSharp.text.pdf;
using DhlApi.Domain.Entities;

namespace DhlApi.Services;

public class PdfService
{
    public byte[] GenerateShippingLabel(string trackingNumber, Shipment shipment)
    {
        using var memoryStream = new MemoryStream();
        var document = new Document(PageSize.A4);
        var writer = PdfWriter.GetInstance(document, memoryStream);
        
        document.Open();

        // Header DHL
        var headerFont = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 20, new BaseColor(227, 6, 19));
        var titleFont = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 16);
        var normalFont = FontFactory.GetFont(FontFactory.HELVETICA, 12);
        var smallFont = FontFactory.GetFont(FontFactory.HELVETICA, 10);

        // Logo y título
        var header = new Paragraph("DHL EXPRESS", headerFont);
        header.Alignment = Element.ALIGN_CENTER;
        header.SpacingAfter = 20;
        document.Add(header);

        // Número de tracking prominente
        var trackingPara = new Paragraph($"TRACKING: {trackingNumber}", titleFont);
        trackingPara.Alignment = Element.ALIGN_CENTER;
        trackingPara.SpacingAfter = 30;
        document.Add(trackingPara);

        // Tabla de información del envío
        var table = new PdfPTable(2);
        table.WidthPercentage = 100;
        table.SpacingAfter = 20;

        // Remitente
        var senderCell = new PdfPCell();
        senderCell.AddElement(new Paragraph("REMITENTE", titleFont));
        senderCell.AddElement(new Paragraph("Test Company", normalFont));
        senderCell.AddElement(new Paragraph("Origin City, CO 110111", normalFont));
        senderCell.AddElement(new Paragraph("Tel: +57 300 123 4567", smallFont));
        senderCell.AddElement(new Paragraph("Email: test@test.com", smallFont));
        senderCell.Padding = 15;

        // Destinatario
        var receiverCell = new PdfPCell();
        receiverCell.AddElement(new Paragraph("DESTINATARIO", titleFont));
        receiverCell.AddElement(new Paragraph("Test Receiver", normalFont));
        receiverCell.AddElement(new Paragraph("Destination City, US 33101", normalFont));
        receiverCell.AddElement(new Paragraph("Tel: +1 305 123 4567", smallFont));
        receiverCell.AddElement(new Paragraph("Email: receiver@test.com", smallFont));
        receiverCell.Padding = 15;

        table.AddCell(senderCell);
        table.AddCell(receiverCell);
        document.Add(table);

        // Detalles del servicio
        var serviceTable = new PdfPTable(4);
        serviceTable.WidthPercentage = 100;
        serviceTable.SpacingAfter = 20;

        serviceTable.AddCell(new PdfPCell(new Phrase("SERVICIO", titleFont)) { Padding = 10 });
        serviceTable.AddCell(new PdfPCell(new Phrase("PESO", titleFont)) { Padding = 10 });
        serviceTable.AddCell(new PdfPCell(new Phrase("DIMENSIONES", titleFont)) { Padding = 10 });
        serviceTable.AddCell(new PdfPCell(new Phrase("FECHA", titleFont)) { Padding = 10 });

        serviceTable.AddCell(new PdfPCell(new Phrase("EXPRESS WORLDWIDE", normalFont)) { Padding = 10 });
        serviceTable.AddCell(new PdfPCell(new Phrase("1.0 kg", normalFont)) { Padding = 10 });
        serviceTable.AddCell(new PdfPCell(new Phrase("20x15x10 cm", normalFont)) { Padding = 10 });
        serviceTable.AddCell(new PdfPCell(new Phrase(DateTime.Now.ToString("dd/MM/yyyy"), normalFont)) { Padding = 10 });

        document.Add(serviceTable);

        // Código de barras simulado
        var barcode = new Paragraph($"||||| {trackingNumber} |||||", FontFactory.GetFont(FontFactory.COURIER, 14));
        barcode.Alignment = Element.ALIGN_CENTER;
        barcode.SpacingBefore = 20;
        barcode.SpacingAfter = 20;
        document.Add(barcode);

        // Footer
        var footer = new Paragraph("ETIQUETA GENERADA PARA DEMOSTRACIÓN\nPegue esta etiqueta en su paquete", smallFont);
        footer.Alignment = Element.ALIGN_CENTER;
        document.Add(footer);

        document.Close();
        return memoryStream.ToArray();
    }

    public byte[] GenerateCommercialInvoice(string trackingNumber, Shipment shipment)
    {
        using var memoryStream = new MemoryStream();
        var document = new Document(PageSize.A4);
        var writer = PdfWriter.GetInstance(document, memoryStream);
        
        document.Open();

        var headerFont = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 18, new BaseColor(227, 6, 19));
        var titleFont = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 14);
        var normalFont = FontFactory.GetFont(FontFactory.HELVETICA, 11);
        var smallFont = FontFactory.GetFont(FontFactory.HELVETICA, 9);

        // Header
        var header = new Paragraph("FACTURA COMERCIAL / COMMERCIAL INVOICE", headerFont);
        header.Alignment = Element.ALIGN_CENTER;
        header.SpacingAfter = 20;
        document.Add(header);

        // Info de la factura
        var invoiceInfo = new PdfPTable(2);
        invoiceInfo.WidthPercentage = 100;
        invoiceInfo.SpacingAfter = 20;

        invoiceInfo.AddCell(new PdfPCell(new Phrase($"Número de envío: {trackingNumber}", normalFont)) { Border = 0, Padding = 5 });
        invoiceInfo.AddCell(new PdfPCell(new Phrase($"Fecha: {DateTime.Now:dd/MM/yyyy}", normalFont)) { Border = 0, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });
        invoiceInfo.AddCell(new PdfPCell(new Phrase("Factura No: INV-" + trackingNumber[^6..], normalFont)) { Border = 0, Padding = 5 });
        invoiceInfo.AddCell(new PdfPCell(new Phrase($"Moneda: USD", normalFont)) { Border = 0, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });

        document.Add(invoiceInfo);

        // Tabla de direcciones
        var addressTable = new PdfPTable(2);
        addressTable.WidthPercentage = 100;
        addressTable.SpacingAfter = 20;

        var exporterCell = new PdfPCell();
        exporterCell.AddElement(new Paragraph("EXPORTADOR / EXPORTER", titleFont));
        exporterCell.AddElement(new Paragraph("Test Company SAS", normalFont));
        exporterCell.AddElement(new Paragraph("Calle 123 #45-67", normalFont));
        exporterCell.AddElement(new Paragraph("Bogotá, Colombia 110111", normalFont));
        exporterCell.AddElement(new Paragraph("NIT: 900123456-7", smallFont));
        exporterCell.AddElement(new Paragraph("Tel: +57 300 123 4567", smallFont));
        exporterCell.Padding = 10;

        var consigneeCell = new PdfPCell();
        consigneeCell.AddElement(new Paragraph("CONSIGNATARIO / CONSIGNEE", titleFont));
        consigneeCell.AddElement(new Paragraph("Test Receiver Inc.", normalFont));
        consigneeCell.AddElement(new Paragraph("123 Main Street", normalFont));
        consigneeCell.AddElement(new Paragraph("Miami, FL 33101, USA", normalFont));
        consigneeCell.AddElement(new Paragraph("Tax ID: 12-3456789", smallFont));
        consigneeCell.AddElement(new Paragraph("Tel: +1 305 123 4567", smallFont));
        consigneeCell.Padding = 10;

        addressTable.AddCell(exporterCell);
        addressTable.AddCell(consigneeCell);
        document.Add(addressTable);

        // Tabla de productos
        var productTable = new PdfPTable(6);
        productTable.WidthPercentage = 100;
        productTable.SetWidths(new float[] { 3, 1, 2, 1, 2, 2 });
        productTable.SpacingAfter = 20;

        // Headers
        var lightGray = new BaseColor(240, 240, 240);
        productTable.AddCell(new PdfPCell(new Phrase("DESCRIPCIÓN", titleFont)) { BackgroundColor = lightGray, Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("CANT.", titleFont)) { BackgroundColor = lightGray, Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("VALOR UNIT.", titleFont)) { BackgroundColor = lightGray, Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("PESO", titleFont)) { BackgroundColor = lightGray, Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("PAÍS ORIGEN", titleFont)) { BackgroundColor = lightGray, Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("VALOR TOTAL", titleFont)) { BackgroundColor = lightGray, Padding = 8 });

        // Datos del producto
        productTable.AddCell(new PdfPCell(new Phrase("Documentos comerciales y productos varios", normalFont)) { Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("1", normalFont)) { Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("$100.00", normalFont)) { Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("1.0 kg", normalFont)) { Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("Colombia", normalFont)) { Padding = 8 });
        productTable.AddCell(new PdfPCell(new Phrase("$100.00", normalFont)) { Padding = 8 });

        document.Add(productTable);

        // Totales
        var totalsTable = new PdfPTable(2);
        totalsTable.WidthPercentage = 60;
        totalsTable.HorizontalAlignment = Element.ALIGN_RIGHT;
        totalsTable.SpacingAfter = 20;

        totalsTable.AddCell(new PdfPCell(new Phrase("Subtotal:", normalFont)) { Border = 0, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });
        totalsTable.AddCell(new PdfPCell(new Phrase("$100.00 USD", normalFont)) { Border = 0, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });

        totalsTable.AddCell(new PdfPCell(new Phrase("Flete:", normalFont)) { Border = 0, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });
        totalsTable.AddCell(new PdfPCell(new Phrase("$45.50 USD", normalFont)) { Border = 0, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });

        totalsTable.AddCell(new PdfPCell(new Phrase("Impuestos:", normalFont)) { Border = 0, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });
        totalsTable.AddCell(new PdfPCell(new Phrase("$4.55 USD", normalFont)) { Border = 0, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });

        totalsTable.AddCell(new PdfPCell(new Phrase("TOTAL:", titleFont)) { Border = Rectangle.TOP_BORDER, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });
        totalsTable.AddCell(new PdfPCell(new Phrase("$150.05 USD", titleFont)) { Border = Rectangle.TOP_BORDER, Padding = 5, HorizontalAlignment = Element.ALIGN_RIGHT });

        document.Add(totalsTable);

        // Declaración
        var declaration = new Paragraph("DECLARACIÓN:", titleFont);
        declaration.SpacingBefore = 20;
        declaration.SpacingAfter = 10;
        document.Add(declaration);

        var declarationText = new Paragraph(
            "Certifico que la información contenida en esta factura es verdadera y correcta, " +
            "que el valor declarado representa el precio realmente pagado o por pagar por las mercancías descritas, " +
            "y que todos los datos son exactos.",
            normalFont);
        declarationText.SpacingAfter = 30;
        document.Add(declarationText);

        // Firma
        var signature = new Paragraph("_________________________", normalFont);
        signature.Alignment = Element.ALIGN_CENTER;
        document.Add(signature);
        
        var signatureLabel = new Paragraph("Firma del exportador", smallFont);
        signatureLabel.Alignment = Element.ALIGN_CENTER;
        document.Add(signatureLabel);

        document.Close();
        return memoryStream.ToArray();
    }
}
