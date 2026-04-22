package com.desktech.ricohmonitor.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.desktech.ricohmonitor.entity.Printer;

public interface PrinterRepository extends JpaRepository<Printer, Long> {

    Optional<Printer> findByIpAddress(String ipAddress);

    List<Printer> findByStatus(String status);

    List<Printer> findBySiteId(Long siteId);

    // Recherche par nom ou IP (pour le filtre du dashboard)
    @Query("SELECT p FROM Printer p WHERE " +
           "(:status IS NULL OR p.status = :status) AND " +
           "(:search IS NULL OR p.ipAddress LIKE %:search% OR p.name LIKE %:search%)")
    List<Printer> findByFilters(
        @Param("status") String status,
        @Param("search") String search
    );

    // Compter les imprimantes par statut
    long countByStatus(String status);

    // Imprimantes avec toner faible (dernier compteur < seuil)
    @Query("SELECT DISTINCT p FROM Printer p " +
           "JOIN p.counters c " +
           "WHERE c.tonerBlack < :threshold AND " +
           "c.collectedAt = (SELECT MAX(c2.collectedAt) FROM Counter c2 WHERE c2.printer = p)")
    List<Printer> findWithLowToner(@Param("threshold") int threshold);
}
