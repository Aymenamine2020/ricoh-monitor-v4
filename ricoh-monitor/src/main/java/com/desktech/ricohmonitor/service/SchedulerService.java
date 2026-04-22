package com.desktech.ricohmonitor.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.desktech.ricohmonitor.entity.ScheduledReport;
import com.desktech.ricohmonitor.repository.ScheduledReportRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Service de gestion des planifications d'envoi de rapports par email.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SchedulerService {

    private final ScheduledReportRepository scheduledReportRepository;

    /**
     * Crée une nouvelle planification d'envoi de rapport.
     */
    public ScheduledReport createSchedule(String emailTo, String format, String frequency) {
        LocalDateTime nextSendAt = calculateNext(frequency);

        ScheduledReport report = ScheduledReport.builder()
            .emailTo(emailTo)
            .format(format != null ? format : "pdf")
            .frequency(frequency != null ? frequency : "weekly")
            .nextSendAt(nextSendAt)
            .isActive(true)
            .build();

        ScheduledReport saved = scheduledReportRepository.save(report);
        log.info("Planification créée : {} → {} ({})", emailTo, format, frequency);
        return saved;
    }

    /**
     * Retourne toutes les planifications actives.
     */
    public List<ScheduledReport> getAllActive() {
        return scheduledReportRepository.findByIsActiveTrue();
    }

    /**
     * Retourne toutes les planifications (actives + inactives).
     */
    public List<ScheduledReport> getAll() {
        return scheduledReportRepository.findAll();
    }

    /**
     * Désactive (suppression logique) une planification.
     */
    public void deleteSchedule(Long id) {
        ScheduledReport report = scheduledReportRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Planification introuvable : " + id));
        report.setIsActive(false);
        scheduledReportRepository.save(report);
        log.info("Planification {} désactivée", id);
    }

    /**
     * Calcule la prochaine date d'envoi selon la fréquence.
     */
    private LocalDateTime calculateNext(String frequency) {
        return switch (frequency) {
            case "daily"   -> LocalDateTime.now().plusDays(1);
            case "monthly" -> LocalDateTime.now().plusMonths(1);
            default        -> LocalDateTime.now().plusWeeks(1); // weekly par défaut
        };
    }
}
