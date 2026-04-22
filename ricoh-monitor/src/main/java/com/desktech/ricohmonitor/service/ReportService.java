package com.desktech.ricohmonitor.service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import com.desktech.ricohmonitor.entity.Counter;
import com.desktech.ricohmonitor.entity.Printer;
import com.desktech.ricohmonitor.repository.CounterRepository;
import com.desktech.ricohmonitor.repository.PrinterRepository;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Service de génération des rapports.
 *
 * CORRECTION — Conflit d'imports résolu :
 * Apache POI et iText 7 définissent tous les deux des classes "Table" et "Cell".
 * Solution : utiliser les noms complets qualifiés (fully qualified names) :
 *   - com.itextpdf.layout.element.Table  (pour les tableaux PDF)
 *   - com.itextpdf.layout.element.Cell   (pour les cellules PDF)
 *   - org.apache.poi.ss.usermodel.Cell   (pour les cellules Excel)
 * Et renommer les méthodes helper pour éviter toute confusion.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ReportService {

    private final PrinterRepository printerRepository;
    private final CounterRepository counterRepository;

    private static final DateTimeFormatter DATE_FORMAT =
        DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    // ════════════════════════════════════════════════════════════════════
    //  GÉNÉRATION PDF — iText 7
    // ════════════════════════════════════════════════════════════════════
    public byte[] generatePdf() throws Exception {
        log.info("Génération du rapport PDF...");
        ByteArrayOutputStream baos = new ByteArrayOutputStream();

        PdfWriter writer = new PdfWriter(baos);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        DeviceRgb navyColor = new DeviceRgb(27, 42, 74);
        DeviceRgb blueColor = new DeviceRgb(36, 113, 163);
        DeviceRgb lightBlue = new DeviceRgb(235, 245, 251);
        DeviceRgb redColor  = new DeviceRgb(192, 57, 43);

        document.add(new Paragraph("RAPPORT DE MONITORING — IMPRIMANTES RICOH")
            .setFontSize(18).setBold().setFontColor(navyColor)
            .setTextAlignment(TextAlignment.CENTER).setMarginBottom(5));

        document.add(new Paragraph("Desktech — Généré le "
            + LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")))
            .setFontSize(11).setFontColor(blueColor)
            .setTextAlignment(TextAlignment.CENTER).setMarginBottom(20));

        document.add(new Paragraph("─".repeat(80))
            .setFontColor(blueColor).setFontSize(8).setMarginBottom(15));

        // ★ Nom complet qualifié pour éviter l'ambiguïté avec POI
        float[] columnWidths = {1.5f, 2f, 2f, 1.5f, 1.5f, 1.5f, 1.5f};
        com.itextpdf.layout.element.Table table =
            new com.itextpdf.layout.element.Table(
                UnitValue.createPercentArray(columnWidths));
        table.setWidth(UnitValue.createPercentValue(100));

        String[] headers = {"Adresse IP", "Nom", "Modèle", "État",
                            "Pages N&B", "Pages Couleur", "Toner Noir"};
        for (String header : headers) {
            com.itextpdf.layout.element.Cell cell =
                new com.itextpdf.layout.element.Cell()
                    .add(new Paragraph(header).setBold().setFontColor(ColorConstants.WHITE))
                    .setBackgroundColor(navyColor)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setPadding(6);
            table.addHeaderCell(cell);
        }

        List<Printer> printers = printerRepository.findAll();
        boolean altRow = false;

        for (Printer printer : printers) {
            Optional<Counter> lastCounter =
                counterRepository.findTopByPrinterIdOrderByCollectedAtDesc(printer.getId());

            DeviceRgb rowBg = altRow ? lightBlue : new DeviceRgb(255, 255, 255);

            DeviceRgb statusColor = switch (printer.getStatus()) {
                case "idle"     -> new DeviceRgb(30, 132, 73);
                case "error"    -> redColor;
                case "printing" -> new DeviceRgb(183, 149, 11);
                default         -> new DeviceRgb(93, 109, 126);
            };

            addPdfCell(table, printer.getIpAddress(), rowBg, false, null);
            addPdfCell(table, printer.getName()  != null ? printer.getName()  : "—", rowBg, false, null);
            addPdfCell(table, printer.getModel() != null ? printer.getModel() : "—", rowBg, false, null);
            addPdfCell(table, printer.getStatus(), rowBg, true, statusColor);

            if (lastCounter.isPresent()) {
                Counter c = lastCounter.get();
                addPdfCell(table, String.format("%,d", c.getBwCount()),    rowBg, false, null);
                addPdfCell(table, String.format("%,d", c.getColorCount()), rowBg, false, null);
                DeviceRgb tonerColor = c.getTonerBlack() < 20 ? redColor : null;
                addPdfCell(table, c.getTonerBlack() + "%", rowBg, tonerColor != null, tonerColor);
            } else {
                addPdfCell(table, "N/A", rowBg, false, null);
                addPdfCell(table, "N/A", rowBg, false, null);
                addPdfCell(table, "N/A", rowBg, false, null);
            }
            altRow = !altRow;
        }

        document.add(table);
        document.add(new Paragraph("\n"));
        document.add(new Paragraph("Résumé")
            .setBold().setFontSize(13).setFontColor(navyColor));

        long totalPrinters  = printerRepository.count();
        long onlinePrinters = printerRepository.countByStatus("idle");
        long errorPrinters  = printerRepository.countByStatus("error");
        long lowToner       = printerRepository.findWithLowToner(20).size();

        document.add(new Paragraph(String.format(
            "Total : %d  |  En ligne : %d  |  En erreur : %d  |  Toner faible : %d",
            totalPrinters, onlinePrinters, errorPrinters, lowToner))
            .setFontSize(10).setFontColor(blueColor));

        document.add(new Paragraph("\n"));
        document.add(new Paragraph(
            "Document généré automatiquement par le système de monitoring Ricoh — Desktech")
            .setFontSize(9)
            .setFontColor(new DeviceRgb(150, 150, 150))
            .setTextAlignment(TextAlignment.CENTER));

        document.close();
        log.info("Rapport PDF généré ({} imprimantes)", printers.size());
        return baos.toByteArray();
    }

    /**
     * Ajoute une cellule iText au tableau PDF.
     * Renommée addPdfCell pour éviter toute confusion avec les cellules POI.
     */
    private void addPdfCell(
            com.itextpdf.layout.element.Table table,
            String text,
            DeviceRgb bg,
            boolean bold,
            DeviceRgb textColor) {

        Paragraph p = new Paragraph(text).setFontSize(9);
        if (bold && textColor != null) {
            p.setFontColor(textColor).setBold();
        }
        com.itextpdf.layout.element.Cell cell =
            new com.itextpdf.layout.element.Cell()
                .add(p)
                .setBackgroundColor(bg)
                .setTextAlignment(TextAlignment.CENTER)
                .setPadding(5);
        table.addCell(cell);
    }

    // ════════════════════════════════════════════════════════════════════
    //  GÉNÉRATION EXCEL — Apache POI
    //  NB : dans cette section, les types Cell et Table viennent
    //       uniquement de Apache POI — pas de conflit ici.
    // ════════════════════════════════════════════════════════════════════
    public byte[] generateExcel() throws Exception {
        log.info("Génération du rapport Excel...");
        ByteArrayOutputStream baos = new ByteArrayOutputStream();

        try (XSSFWorkbook workbook = new XSSFWorkbook()) {

            Sheet sheet1 = workbook.createSheet("Imprimantes");

            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle titleStyle  = createTitleStyle(workbook);
            CellStyle altRowStyle = createAltRowStyle(workbook);
            CellStyle normalStyle = createNormalStyle(workbook);
            CellStyle redStyle    = createRedStyle(workbook);

            // Titre
            Row titleRow = sheet1.createRow(0);
            org.apache.poi.ss.usermodel.Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue(
                "Rapport Imprimantes Ricoh — Desktech — " +
                LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));
            titleCell.setCellStyle(titleStyle);
            sheet1.addMergedRegion(new CellRangeAddress(0, 0, 0, 8));

            // En-têtes colonnes
            Row headerRow = sheet1.createRow(2);
            String[] columns = {
                "ID", "Adresse IP", "Adresse MAC", "Nom", "Modèle",
                "État", "Pages N&B", "Pages Couleur", "Toner Noir (%)"
            };
            for (int i = 0; i < columns.length; i++) {
                org.apache.poi.ss.usermodel.Cell hCell = headerRow.createCell(i);
                hCell.setCellValue(columns[i]);
                hCell.setCellStyle(headerStyle);
                sheet1.setColumnWidth(i, 4000);
            }
            sheet1.setColumnWidth(1, 5000);
            sheet1.setColumnWidth(3, 6000);
            sheet1.setColumnWidth(4, 7000);

            List<Printer> printers = printerRepository.findAll();
            int rowNum = 3;

            for (Printer printer : printers) {
                Row row = sheet1.createRow(rowNum++);
                CellStyle rowStyle = rowNum % 2 == 0 ? altRowStyle : normalStyle;

                Optional<Counter> lastCounter =
                    counterRepository.findTopByPrinterIdOrderByCollectedAtDesc(printer.getId());

                setPoiStr(row, 0, printer.getId().toString(), rowStyle);
                setPoiStr(row, 1, printer.getIpAddress(), rowStyle);
                setPoiStr(row, 2, printer.getMacAddress() != null ? printer.getMacAddress() : "N/A", rowStyle);
                setPoiStr(row, 3, printer.getName()  != null ? printer.getName()  : "N/A", rowStyle);
                setPoiStr(row, 4, printer.getModel() != null ? printer.getModel() : "N/A", rowStyle);
                setPoiStr(row, 5, printer.getStatus(), rowStyle);

                if (lastCounter.isPresent()) {
                    Counter c = lastCounter.get();
                    setPoiNum(row, 6, c.getBwCount(),    rowStyle);
                    setPoiNum(row, 7, c.getColorCount(), rowStyle);
                    org.apache.poi.ss.usermodel.Cell tonerCell = row.createCell(8);
                    tonerCell.setCellValue(c.getTonerBlack());
                    tonerCell.setCellStyle(c.getTonerBlack() < 20 ? redStyle : rowStyle);
                } else {
                    setPoiStr(row, 6, "N/A", rowStyle);
                    setPoiStr(row, 7, "N/A", rowStyle);
                    setPoiStr(row, 8, "N/A", rowStyle);
                }
            }

            // Feuille 2 : Historique
            Sheet sheet2 = workbook.createSheet("Historique Compteurs");

            Row histTitleRow = sheet2.createRow(0);
            org.apache.poi.ss.usermodel.Cell histTitleCell = histTitleRow.createCell(0);
            histTitleCell.setCellValue("Historique des Compteurs — 30 derniers jours");
            histTitleCell.setCellStyle(titleStyle);
            sheet2.addMergedRegion(new CellRangeAddress(0, 0, 0, 6));

            Row histHeader = sheet2.createRow(2);
            String[] histCols = {"Imprimante", "IP", "Date collecte", "N&B", "Couleur", "Total", "Toner Noir"};
            for (int i = 0; i < histCols.length; i++) {
                org.apache.poi.ss.usermodel.Cell hCell = histHeader.createCell(i);
                hCell.setCellValue(histCols[i]);
                hCell.setCellStyle(headerStyle);
                sheet2.setColumnWidth(i, 5000);
            }

            int histRowNum = 3;
            LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);

            for (Printer printer : printers) {
                List<Counter> history = counterRepository.findByPrinterIdAndPeriod(
                    printer.getId(), thirtyDaysAgo, LocalDateTime.now());

                for (Counter c : history) {
                    Row row = sheet2.createRow(histRowNum++);
                    CellStyle rowStyle = histRowNum % 2 == 0 ? altRowStyle : normalStyle;
                    setPoiStr(row, 0, printer.getName() != null ? printer.getName() : "N/A", rowStyle);
                    setPoiStr(row, 1, printer.getIpAddress(), rowStyle);
                    setPoiStr(row, 2, c.getCollectedAt().format(DATE_FORMAT), rowStyle);
                    setPoiNum(row, 3, c.getBwCount(),    rowStyle);
                    setPoiNum(row, 4, c.getColorCount(), rowStyle);
                    setPoiNum(row, 5, c.getTotalCount(), rowStyle);
                    setPoiNum(row, 6, c.getTonerBlack(), rowStyle);
                }
            }

            workbook.write(baos);
        }

        log.info("Rapport Excel généré");
        return baos.toByteArray();
    }

    // ── Styles Apache POI ─────────────────────────────────────────────────
    private CellStyle createHeaderStyle(XSSFWorkbook wb) {
        CellStyle style = wb.createCellStyle();
        Font font = wb.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setBorderBottom(BorderStyle.THIN);
        return style;
    }

    private CellStyle createTitleStyle(XSSFWorkbook wb) {
        CellStyle style = wb.createCellStyle();
        Font font = wb.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 14);
        font.setColor(IndexedColors.DARK_BLUE.getIndex());
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    private CellStyle createAltRowStyle(XSSFWorkbook wb) {
        CellStyle style = wb.createCellStyle();
        style.setFillForegroundColor(IndexedColors.LIGHT_CORNFLOWER_BLUE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setBorderBottom(BorderStyle.THIN);
        return style;
    }

    private CellStyle createNormalStyle(XSSFWorkbook wb) {
        CellStyle style = wb.createCellStyle();
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setBorderBottom(BorderStyle.THIN);
        return style;
    }

    private CellStyle createRedStyle(XSSFWorkbook wb) {
        CellStyle style = wb.createCellStyle();
        Font font = wb.createFont();
        font.setColor(IndexedColors.RED.getIndex());
        font.setBold(true);
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setBorderBottom(BorderStyle.THIN);
        return style;
    }

    // ── Helpers écriture cellules POI ────────────────────────────────────
    private void setPoiStr(Row row, int col, String value, CellStyle style) {
        org.apache.poi.ss.usermodel.Cell cell = row.createCell(col);
        cell.setCellValue(value);
        cell.setCellStyle(style);
    }

    private void setPoiNum(Row row, int col, int value, CellStyle style) {
        org.apache.poi.ss.usermodel.Cell cell = row.createCell(col);
        cell.setCellValue(value);
        cell.setCellStyle(style);
    }
}