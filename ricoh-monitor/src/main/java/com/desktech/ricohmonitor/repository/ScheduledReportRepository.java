package com.desktech.ricohmonitor.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.desktech.ricohmonitor.entity.ScheduledReport;

public interface ScheduledReportRepository extends JpaRepository<ScheduledReport, Long> {

    List<ScheduledReport> findByIsActiveTrue();

    // Rapports dont la prochaine date d'envoi est passée
    List<ScheduledReport> findByIsActiveTrueAndNextSendAtBefore(LocalDateTime now);
}
