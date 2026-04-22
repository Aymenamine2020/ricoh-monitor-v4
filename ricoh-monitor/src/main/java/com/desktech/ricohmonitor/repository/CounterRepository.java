package com.desktech.ricohmonitor.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.desktech.ricohmonitor.entity.Counter;

public interface CounterRepository extends JpaRepository<Counter, Long> {

    // Historique d'une imprimante, trié par date
    List<Counter> findByPrinterIdOrderByCollectedAtDesc(Long printerId);

    // Historique filtré par période
    @Query("SELECT c FROM Counter c WHERE c.printer.id = :printerId " +
           "AND c.collectedAt BETWEEN :from AND :to ORDER BY c.collectedAt ASC")
    List<Counter> findByPrinterIdAndPeriod(
        @Param("printerId") Long printerId,
        @Param("from") LocalDateTime from,
        @Param("to") LocalDateTime to
    );

    // Dernier compteur enregistré pour une imprimante
    Optional<Counter> findTopByPrinterIdOrderByCollectedAtDesc(Long printerId);

    // Total des pages N&B ce mois
    @Query("SELECT COALESCE(SUM(c.bwCount), 0) FROM Counter c " +
           "WHERE c.collectedAt >= :startOfMonth")
    Long sumBwCountSince(@Param("startOfMonth") LocalDateTime startOfMonth);

    // Total des pages couleur ce mois
    @Query("SELECT COALESCE(SUM(c.colorCount), 0) FROM Counter c " +
           "WHERE c.collectedAt >= :startOfMonth")
    Long sumColorCountSince(@Param("startOfMonth") LocalDateTime startOfMonth);
}
