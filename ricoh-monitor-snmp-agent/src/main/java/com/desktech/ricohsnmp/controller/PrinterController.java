package com.desktech.ricohsnmp.controller;

import com.desktech.ricohsnmp.dto.PrinterDto;
import com.desktech.ricohsnmp.service.NetworkScannerService;
import com.desktech.ricohsnmp.service.PrinterDataService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;

/**
 * Contrôleur REST pour la gestion des imprimantes
 */
@Slf4j
@RestController
@RequestMapping("/printers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PrinterController {

    private final PrinterDataService printerDataService;
    private final NetworkScannerService networkScannerService;

    /**
     * Récupère toutes les imprimantes
     */
    @GetMapping
    public ResponseEntity<List<PrinterDto>> getAllPrinters() {
        try {
            List<PrinterDto> printers = printerDataService.getAllPrinters();
            log.info("Récupération de {} imprimantes", printers.size());
            return ResponseEntity.ok(printers);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des imprimantes: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Récupère une imprimante par son ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<PrinterDto> getPrinterById(@PathVariable Long id) {
        try {
            return printerDataService.getPrinterById(id)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            log.error("Erreur lors de la récupération de l'imprimante {}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Récupère une imprimante par son adresse IP
     */
    @GetMapping("/ip/{ipAddress}")
    public ResponseEntity<PrinterDto> getPrinterByIpAddress(@PathVariable String ipAddress) {
        try {
            return printerDataService.getPrinterByIpAddress(ipAddress)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            log.error("Erreur lors de la récupération de l'imprimante {}: {}", ipAddress, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Récupère les imprimantes actives
     */
    @GetMapping("/active")
    public ResponseEntity<List<PrinterDto>> getActivePrinters() {
        try {
            List<PrinterDto> printers = printerDataService.getActivePrinters();
            log.info("Récupération de {} imprimantes actives", printers.size());
            return ResponseEntity.ok(printers);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des imprimantes actives: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Récupère les imprimantes par statut
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<PrinterDto>> getPrintersByStatus(@PathVariable String status) {
        try {
            List<PrinterDto> printers = printerDataService.getPrintersByStatus(status);
            log.info("Récupération de {} imprimantes avec statut: {}", printers.size(), status);
            return ResponseEntity.ok(printers);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des imprimantes par statut {}: {}", status, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Récupère les imprimantes avec faible niveau de toner
     */
    @GetMapping("/low-toner")
    public ResponseEntity<List<PrinterDto>> getPrintersWithLowToner() {
        try {
            List<PrinterDto> printers = printerDataService.getPrintersWithLowToner();
            log.info("Récupération de {} imprimantes avec faible toner", printers.size());
            return ResponseEntity.ok(printers);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des imprimantes avec faible toner: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Ajoute une nouvelle imprimante
     */
    @PostMapping
    public ResponseEntity<PrinterDto> createPrinter(@RequestBody PrinterDto printerDto) {
        try {
            PrinterDto created = printerDataService.createPrinter(printerDto);
            log.info("Imprimante créée avec succès: {}", created.getIpAddress());
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            log.error("Erreur lors de la création de l'imprimante: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Met à jour une imprimante existante
     */
    @PutMapping("/{id}")
    public ResponseEntity<PrinterDto> updatePrinter(@PathVariable Long id, @RequestBody PrinterDto printerDto) {
        try {
            return printerDataService.updatePrinter(id, printerDto)
                    .map(printer -> {
                        log.info("Imprimante {} mise à jour avec succès", id);
                        return ResponseEntity.ok(printer);
                    })
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            log.error("Erreur lors de la mise à jour de l'imprimante {}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Ajoute ou met à jour une imprimante manuellement
     */
    @PostMapping("/add")
    public ResponseEntity<PrinterDto> addOrUpdatePrinter(@RequestParam String ipAddress) {
        try {
            return printerDataService.addOrUpdatePrinter(ipAddress)
                    .map(printer -> {
                        log.info("Imprimante ajoutée/mise à jour avec succès: {}", ipAddress);
                        return ResponseEntity.ok(printer);
                    })
                    .orElse(ResponseEntity.badRequest().build());
        } catch (Exception e) {
            log.error("Erreur lors de l'ajout/mise à jour de l'imprimante {}: {}", ipAddress, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Diagnostic SNMP pour une imprimante
     */
    @PostMapping("/{id}/diagnose")
    public ResponseEntity<Map<String, Object>> diagnosePrinter(@PathVariable Long id) {
        try {
            Map<String, Object> diagnosis = printerDataService.diagnosePrinter(id);
            return ResponseEntity.ok(diagnosis);
        } catch (Exception e) {
            log.error("Erreur lors du diagnostic de l'imprimante {}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
    
    @PostMapping("/{id}/collect")
    public ResponseEntity<PrinterDto> collectPrinterData(@PathVariable Long id) {
        try {
            Optional<PrinterDto> result = printerDataService.collectPrinterData(id);
            if (result.isPresent()) {
                return ResponseEntity.ok(result.get());
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            log.error("Erreur lors de la collecte des données de l'imprimante {}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Rafraîchit les données d'une imprimante spécifique
     */
    @PostMapping("/{id}/refresh")
    public ResponseEntity<PrinterDto> refreshPrinterData(@PathVariable Long id) {
        try {
            return printerDataService.refreshPrinterData(id)
                    .map(printer -> {
                        log.info("Données de l'imprimante {} rafraîchies", id);
                        return ResponseEntity.ok(printer);
                    })
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            log.error("Erreur lors du rafraîchissement des données de l'imprimante {}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Désactive une imprimante
     */
    @PostMapping("/{id}/deactivate")
    public ResponseEntity<Void> deactivatePrinter(@PathVariable Long id) {
        try {
            boolean result = printerDataService.deactivatePrinter(id);
            if (result) {
                log.info("Imprimante {} désactivée", id);
                return ResponseEntity.ok().build();
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            log.error("Erreur lors de la désactivation de l'imprimante {}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Supprime une imprimante
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePrinter(@PathVariable Long id) {
        try {
            boolean result = printerDataService.deletePrinter(id);
            if (result) {
                log.info("Imprimante {} supprimée", id);
                return ResponseEntity.ok().build();
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            log.error("Erreur lors de la suppression de l'imprimante {}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Lance un scan réseau complet
     */
    @PostMapping("/scan")
    public CompletableFuture<ResponseEntity<List<PrinterDto>>> scanNetwork() {
        log.info("Lancement du scan réseau demandé");
        return networkScannerService.scanNetwork()
                .thenApply(printers -> {
                    List<PrinterDto> dtos = printers.stream()
                            .map(com.desktech.ricohsnmp.dto.PrinterDto::fromEntity)
                            .toList();
                    log.info("Scan réseau terminé. {} imprimantes trouvées", dtos.size());
                    return ResponseEntity.ok(dtos);
                })
                .exceptionally(throwable -> {
                    log.error("Erreur lors du scan réseau: {}", throwable.getMessage());
                    return ResponseEntity.internalServerError().build();
                });
    }

    /**
     * Récupère les statistiques des imprimantes
     */
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getPrinterStatistics() {
        try {
            Map<String, Object> stats = printerDataService.getPrinterStatistics();
            log.info("Statistiques des imprimantes récupérées");
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des statistiques: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Endpoint de santé pour vérifier que l'agent fonctionne
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        Map<String, String> status = new java.util.HashMap<>();
        status.put("status", "UP");
        status.put("service", "Ricoh SNMP Agent");
        status.put("version", "1.0.0");
        status.put("timestamp", java.time.LocalDateTime.now().toString());
        
        return ResponseEntity.ok(status);
    }
}
