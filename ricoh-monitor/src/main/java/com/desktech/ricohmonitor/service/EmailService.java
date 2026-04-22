package com.desktech.ricohmonitor.service;

import com.desktech.ricohmonitor.entity.Printer;
import com.desktech.ricohmonitor.entity.ScheduledReport;
import com.desktech.ricohmonitor.repository.ScheduledReportRepository;
import jakarta.activation.DataSource;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.util.ByteArrayDataSource;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Service d'envoi d'emails.
 * - Alertes toner faible (déclenchées par CollectService)
 * - Rapports planifiés (exécutés toutes les heures par @Scheduled)
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;
    private final ScheduledReportRepository scheduledReportRepository;
    private final ReportService reportService;

    // ── Alerte toner faible ────────────────────────────────────────────────
    public void sendTonerAlert(Printer printer, int tonerLevel) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo("admin@desktech.local");
            helper.setSubject("⚠ Alerte Toner Faible — " + printer.getName());
            helper.setText(buildTonerAlertBody(printer, tonerLevel), true);

            mailSender.send(message);
            log.info("Email alerte toner envoyé pour : {}", printer.getIpAddress());

        } catch (MessagingException e) {
            log.error("Erreur envoi email alerte toner : {}", e.getMessage());
        }
    }

    // ── Envoi d'un rapport avec pièce jointe ──────────────────────────────
    public void sendReport(String toEmail, byte[] reportBytes, String filename, String format) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("📊 Rapport Imprimantes Ricoh — Desktech");
            helper.setText(buildReportEmailBody(), true);

            // Pièce jointe
            String mimeType = format.equals("pdf")
                ? "application/pdf"
                : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

            DataSource dataSource = new ByteArrayDataSource(reportBytes, mimeType);
            helper.addAttachment(filename, dataSource);

            mailSender.send(message);
            log.info("Rapport {} envoyé à {}", format.toUpperCase(), toEmail);

        } catch (MessagingException e) {
            log.error("Erreur envoi rapport : {}", e.getMessage());
        }
    }

    // ── Tâche planifiée — vérification toutes les heures ──────────────────
    @Scheduled(fixedRate = 3_600_000) // toutes les 60 minutes
    public void processScheduledReports() {
        List<ScheduledReport> dueReports =
            scheduledReportRepository.findByIsActiveTrueAndNextSendAtBefore(LocalDateTime.now());

        if (dueReports.isEmpty()) return;

        log.info("{} rapport(s) planifié(s) à envoyer", dueReports.size());

        for (ScheduledReport report : dueReports) {
            try {
                byte[] reportBytes;
                String filename;

                if ("excel".equals(report.getFormat())) {
                    reportBytes = reportService.generateExcel();
                    filename = "rapport_ricoh_" + java.time.LocalDate.now() + ".xlsx";
                } else {
                    reportBytes = reportService.generatePdf();
                    filename = "rapport_ricoh_" + java.time.LocalDate.now() + ".pdf";
                }

                sendReport(report.getEmailTo(), reportBytes, filename, report.getFormat());

                // Mettre à jour la prochaine date d'envoi
                report.setNextSendAt(calculateNextSendAt(report.getFrequency()));
                scheduledReportRepository.save(report);

            } catch (Exception e) {
                log.error("Erreur envoi rapport planifié ID={} : {}", report.getId(), e.getMessage());
            }
        }
    }

    // ── Calcul de la prochaine date d'envoi ───────────────────────────────
    private LocalDateTime calculateNextSendAt(String frequency) {
        return switch (frequency) {
            case "daily"   -> LocalDateTime.now().plusDays(1);
            case "weekly"  -> LocalDateTime.now().plusWeeks(1);
            case "monthly" -> LocalDateTime.now().plusMonths(1);
            default        -> LocalDateTime.now().plusWeeks(1);
        };
    }

    // ── Corps des emails en HTML ───────────────────────────────────────────
    private String buildTonerAlertBody(Printer printer, int tonerLevel) {
        return """
            <html><body style="font-family: Arial, sans-serif; color: #333;">
            <div style="background:#fff3cd;border:1px solid #ffc107;padding:20px;border-radius:8px;">
                <h2 style="color:#cc6600;">⚠ Alerte Toner Faible</h2>
                <table style="width:100%;border-collapse:collapse;">
                    <tr><td style="padding:8px;font-weight:bold;">Imprimante :</td><td>%s</td></tr>
                    <tr><td style="padding:8px;font-weight:bold;">Adresse IP :</td><td>%s</td></tr>
                    <tr><td style="padding:8px;font-weight:bold;">Modèle :</td><td>%s</td></tr>
                    <tr style="background:#ffcccc;">
                        <td style="padding:8px;font-weight:bold;">Niveau toner noir :</td>
                        <td><strong style="color:red;">%d%%</strong></td>
                    </tr>
                </table>
                <p style="margin-top:16px;">Veuillez remplacer la cartouche dès que possible.</p>
                <p style="color:#888;font-size:12px;">— Système de monitoring Ricoh | Desktech</p>
            </div></body></html>
            """.formatted(printer.getName(), printer.getIpAddress(), printer.getModel(), tonerLevel);
    }

    private String buildReportEmailBody() {
        return """
            <html><body style="font-family: Arial, sans-serif; color: #333;">
            <div style="background:#e8f4fd;border:1px solid #2471a3;padding:20px;border-radius:8px;">
                <h2 style="color:#1b2a4a;">📊 Rapport Automatique — Imprimantes Ricoh</h2>
                <p>Veuillez trouver en pièce jointe le rapport de suivi de votre parc d'imprimantes Ricoh.</p>
                <p>Ce rapport a été généré automatiquement par le système de monitoring Desktech.</p>
                <p style="color:#888;font-size:12px;">— Système de monitoring Ricoh | Desktech</p>
            </div></body></html>
            """;
    }
}
