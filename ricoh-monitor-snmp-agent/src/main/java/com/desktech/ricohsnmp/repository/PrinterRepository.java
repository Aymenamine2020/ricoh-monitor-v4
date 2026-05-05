package com.desktech.ricohsnmp.repository;

import com.desktech.ricohsnmp.entity.Printer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Repository pour les opérations sur les imprimantes
 */
@Repository
public interface PrinterRepository extends JpaRepository<Printer, Long> {

    /**
     * Trouver une imprimante par son adresse IP
     */
    Optional<Printer> findByIpAddress(String ipAddress);

    /**
     * Trouver les imprimantes actives
     */
    List<Printer> findByIsActiveTrue();

    /**
     * Trouver les imprimantes par statut
     */
    List<Printer> findByStatus(String status);

    /**
     * Trouver les imprimantes par site
     */
    List<Printer> findBySite(String site);

    /**
     * Trouver les imprimantes non vues depuis une certaine date
     */
    @Query("SELECT p FROM Printer p WHERE p.lastSeen < :date OR p.lastSeen IS NULL")
    List<Printer> findPrintersNotSeenSince(@Param("date") LocalDateTime date);

    /**
     * Compter les imprimantes par statut
     */
    @Query("SELECT COUNT(p) FROM Printer p WHERE p.status = :status")
    Long countByStatus(@Param("status") String status);

    /**
     * Compter les imprimantes actives
     */
    @Query("SELECT COUNT(p) FROM Printer p WHERE p.isActive = true")
    Long countActivePrinters();

    /**
     * Trouver les imprimantes avec faible niveau de toner
     */
    @Query("SELECT DISTINCT p FROM Printer p JOIN p.tonerDataList t WHERE " +
           "(t.tonerBlack < 20 OR t.tonerCyan < 20 OR t.tonerMagenta < 20 OR t.tonerYellow < 20)")
    List<Printer> findPrintersWithLowToner();

    /**
     * Vérifier si une imprimante existe par IP
     */
    boolean existsByIpAddress(String ipAddress);
}
