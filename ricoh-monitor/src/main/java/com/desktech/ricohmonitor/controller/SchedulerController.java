package com.desktech.ricohmonitor.controller;

import com.desktech.ricohmonitor.entity.ScheduledReport;
import com.desktech.ricohmonitor.service.ReportService;
import com.desktech.ricohmonitor.service.SchedulerService;
import com.desktech.ricohmonitor.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

/**
 * Contrôleur de planification des rapports email.
 *
 * POST   /api/scheduler        — crée une planification
 * GET    /api/scheduler        — liste les planifications actives
 * DELETE /api/scheduler/{id}   — supprime (désactive) une planification
 * POST   /api/scheduler/send-now — envoie un rapport immédiatement
 */
@RestController
@RequestMapping("/api/scheduler")
@RequiredArgsConstructor
@Slf4j
public class SchedulerController {

    private final SchedulerService schedulerService;
    private final ReportService reportService;
    private final EmailService emailService;

    /**
     * POST /api/scheduler
     * Body : { "emailTo": "direction@desktech.local", "format": "pdf", "frequency": "weekly" }
     */
    @PostMapping
    public ResponseEntity<ScheduledReport> createSchedule(
            @RequestBody Map<String, String> body) {

        ScheduledReport created = schedulerService.createSchedule(
            body.get("emailTo"),
            body.get("format"),
            body.get("frequency")
        );
        return ResponseEntity.ok(created);
    }

    /**
     * GET /api/scheduler
     * Retourne toutes les planifications actives.
     */
    @GetMapping
    public ResponseEntity<List<ScheduledReport>> getAll() {
        return ResponseEntity.ok(schedulerService.getAllActive());
    }

    /**
     * DELETE /api/scheduler/{id}
     * Désactive une planification (suppression logique).
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteSchedule(@PathVariable Long id) {
        schedulerService.deleteSchedule(id);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Planification " + id + " désactivée avec succès"
        ));
    }

    /**
     * POST /api/scheduler/send-now
     * Envoie immédiatement un rapport sans attendre la planification.
     * Body : { "emailTo": "test@desktech.local", "format": "pdf" }
     */
    @PostMapping("/send-now")
    public ResponseEntity<Map<String, Object>> sendNow(@RequestBody Map<String, String> body) {
        try {
            String emailTo = body.get("emailTo");
            String format  = body.getOrDefault("format", "pdf");
            String filename = "rapport_ricoh_" +
                LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"))
                + "." + format;

            byte[] reportBytes = format.equals("excel")
                ? reportService.generateExcel()
                : reportService.generatePdf();

            emailService.sendReport(emailTo, reportBytes, filename, format);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Rapport " + format.toUpperCase() + " envoyé à " + emailTo
            ));

        } catch (Exception e) {
            log.error("Erreur envoi immédiat : {}", e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of(
                "success", false,
                "message", "Erreur : " + e.getMessage()
            ));
        }
    }
}
