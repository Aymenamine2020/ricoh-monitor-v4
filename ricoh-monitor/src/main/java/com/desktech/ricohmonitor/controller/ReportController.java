package com.desktech.ricohmonitor.controller;

import com.desktech.ricohmonitor.service.ReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * Contrôleur de génération des rapports.
 * GET /api/reports/pdf   — télécharge un rapport PDF
 * GET /api/reports/excel — télécharge un rapport Excel
 */
@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Slf4j
public class ReportController {

    private final ReportService reportService;

    /**
     * GET /api/reports/pdf
     * Génère et retourne un rapport PDF complet du parc d'imprimantes.
     * Le navigateur déclenche automatiquement le téléchargement.
     */
    @GetMapping("/pdf")
    public ResponseEntity<byte[]> downloadPdf() {
        try {
            byte[] pdfBytes = reportService.generatePdf();
            String filename = "rapport_ricoh_" +
                LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")) + ".pdf";

            return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .contentLength(pdfBytes.length)
                .body(pdfBytes);

        } catch (Exception e) {
            log.error("Erreur génération PDF : {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/reports/excel
     * Génère et retourne un rapport Excel (.xlsx) avec deux feuilles :
     * - Feuille 1 : Tableau de bord des imprimantes
     * - Feuille 2 : Historique des compteurs (30 derniers jours)
     */
    @GetMapping("/excel")
    public ResponseEntity<byte[]> downloadExcel() {
        try {
            byte[] excelBytes = reportService.generateExcel();
            String filename = "rapport_ricoh_" +
                LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")) + ".xlsx";

            return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType(
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .contentLength(excelBytes.length)
                .body(excelBytes);

        } catch (Exception e) {
            log.error("Erreur génération Excel : {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
