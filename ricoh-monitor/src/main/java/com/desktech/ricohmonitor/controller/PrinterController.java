package com.desktech.ricohmonitor.controller;

import com.desktech.ricohmonitor.entity.Counter;
import com.desktech.ricohmonitor.service.PrinterService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Contrôleur de gestion des imprimantes.
 *
 * GET /api/dashboard           — statistiques globales
 * GET /api/printers            — liste toutes les imprimantes
 * GET /api/printers/{id}       — détail d'une imprimante
 * GET /api/printers/{id}/history — historique des compteurs
 * GET /api/printers/filter     — filtrage
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PrinterController {

    private final PrinterService printerService;

    /**
     * GET /api/dashboard
     * Retourne les statistiques globales pour le tableau de bord React.
     */
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard() {
        return ResponseEntity.ok(printerService.getDashboardStats());
    }

    /**
     * GET /api/printers
     * Liste toutes les imprimantes avec leur dernier compteur.
     */
    @GetMapping("/printers")
    public ResponseEntity<List<Map<String, Object>>> getAllPrinters() {
        return ResponseEntity.ok(printerService.getAllPrintersWithLastCounter());
    }

    /**
     * GET /api/printers/{id}
     * Détail d'une imprimante avec son dernier compteur.
     */
    @GetMapping("/printers/{id}")
    public ResponseEntity<Map<String, Object>> getPrinterById(@PathVariable Long id) {
        return ResponseEntity.ok(printerService.getPrinterById(id));
    }

    /**
     * GET /api/printers/{id}/history?from=2025-01-01T00:00:00&to=2025-12-31T23:59:59
     * Historique des compteurs d'une imprimante, avec filtre optionnel par période.
     */
    @GetMapping("/printers/{id}/history")
    public ResponseEntity<List<Counter>> getHistory(
            @PathVariable Long id,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to
    ) {
        return ResponseEntity.ok(printerService.getHistory(id, from, to));
    }

    /**
     * GET /api/printers/filter?status=error&search=192.168
     * Filtre les imprimantes par état et/ou recherche textuelle.
     */
    @GetMapping("/printers/filter")
    public ResponseEntity<List<Map<String, Object>>> filterPrinters(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(printerService.filterPrinters(status, search));
    }
}
