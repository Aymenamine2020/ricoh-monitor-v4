package com.desktech.ricohsnmp.repository;

import com.desktech.ricohsnmp.entity.TonerData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Repository pour les opérations sur les données de toner
 */
@Repository
public interface TonerDataRepository extends JpaRepository<TonerData, Long> {

    /**
     * Trouver les données de toner par imprimante
     */
    Optional<TonerData> findByPrinterId(Long printerId);

    /**
     * Trouver les données de toner avec faible niveau
     */
    @Query("SELECT t FROM TonerData t WHERE " +
           "(t.tonerBlack < 20 OR t.tonerCyan < 20 OR t.tonerMagenta < 20 OR t.tonerYellow < 20)")
    List<TonerData> findLowTonerData();

    /**
     * Trouver les données de toner avec niveau très faible
     */
    @Query("SELECT t FROM TonerData t WHERE " +
           "(t.tonerBlack < 10 OR t.tonerCyan < 10 OR t.tonerMagenta < 10 OR t.tonerYellow < 10)")
    List<TonerData> findVeryLowTonerData();

    /**
     * Compter les imprimantes avec faible toner
     */
    @Query("SELECT COUNT(t) FROM TonerData t WHERE " +
           "(t.tonerBlack < 20 OR t.tonerCyan < 20 OR t.tonerMagenta < 20 OR t.tonerYellow < 20)")
    Long countPrintersWithLowToner();

    /**
     * Compter les imprimantes avec toner très faible
     */
    @Query("SELECT COUNT(t) FROM TonerData t WHERE " +
           "(t.tonerBlack < 10 OR t.tonerCyan < 10 OR t.tonerMagenta < 10 OR t.tonerYellow < 10)")
    Long countPrintersWithVeryLowToner();

    /**
     * Trouver les données mises à jour depuis une certaine date
     */
    @Query("SELECT t FROM TonerData t WHERE t.collectedAt > :date")
    List<TonerData> findDataUpdatedSince(@Param("date") LocalDateTime date);

    /**
     * Supprimer les anciennes données de toner (nettoyage)
     */
    @Query("DELETE FROM TonerData t WHERE t.collectedAt < :date")
    void deleteOldData(@Param("date") LocalDateTime date);
}
