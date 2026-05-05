package com.desktech.ricohsnmp.service;

import com.desktech.ricohsnmp.dto.PrinterDto;
import com.desktech.ricohsnmp.entity.Printer;
import com.desktech.ricohsnmp.entity.TonerData;
import com.desktech.ricohsnmp.repository.PrinterRepository;
import com.desktech.ricohsnmp.repository.TonerDataRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Service pour la gestion des données des imprimantes
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PrinterDataService {

    private final PrinterRepository printerRepository;
    private final TonerDataRepository tonerDataRepository;
    private final SnmpService snmpService;

    /**
     * Récupère toutes les imprimantes avec leurs données de toner
     */
    public List<PrinterDto> getAllPrinters() {
        List<Printer> printers = printerRepository.findAll();
        return printers.stream()
                .map(PrinterDto::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Récupère une imprimante par son ID
     */
    public Optional<PrinterDto> getPrinterById(Long id) {
        Optional<Printer> printer = printerRepository.findById(id);
        return printer.map(PrinterDto::fromEntity);
    }

    /**
     * Récupère une imprimante par son adresse IP
     */
    public Optional<PrinterDto> getPrinterByIpAddress(String ipAddress) {
        Optional<Printer> printer = printerRepository.findByIpAddress(ipAddress);
        return printer.map(PrinterDto::fromEntity);
    }

    /**
     * Récupère les imprimantes actives
     */
    public List<PrinterDto> getActivePrinters() {
        List<Printer> printers = printerRepository.findByIsActiveTrue();
        return printers.stream()
                .map(PrinterDto::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Récupère les imprimantes par statut
     */
    public List<PrinterDto> getPrintersByStatus(String status) {
        List<Printer> printers = printerRepository.findByStatus(status);
        return printers.stream()
                .map(PrinterDto::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Récupère les imprimantes avec faible niveau de toner
     */
    public List<PrinterDto> getPrintersWithLowToner() {
        List<Printer> printers = printerRepository.findPrintersWithLowToner();
        return printers.stream()
                .map(PrinterDto::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Ajoute ou met à jour une imprimante manuellement
     */
    public Optional<PrinterDto> addOrUpdatePrinter(String ipAddress) {
        try {
            // Tester la connectivité SNMP
            if (!snmpService.testConnection(ipAddress)) {
                log.warn("Impossible de contacter l'imprimante à l'adresse: {}", ipAddress);
                return Optional.empty();
            }

            // Récupérer les informations complètes
            Optional<PrinterDto> printerData = snmpService.getFullPrinterData(ipAddress);
            if (printerData.isEmpty()) {
                log.warn("Impossible de récupérer les informations de l'imprimante: {}", ipAddress);
                return Optional.empty();
            }

            // Vérifier si l'imprimante existe déjà
            Optional<Printer> existingPrinter = printerRepository.findByIpAddress(ipAddress);
            
            Printer printer;
            if (existingPrinter.isPresent()) {
                // Mettre à jour l'imprimante existante
                printer = existingPrinter.get();
                updatePrinterFromDto(printer, printerData.get());
            } else {
                // Créer une nouvelle imprimante
                printer = createPrinterFromDto(printerData.get());
            }

            printer.setLastSeen(LocalDateTime.now());
            printer.setIsActive(true);
            
            // Sauvegarder l'imprimante
            printer = printerRepository.save(printer);
            
            // Mettre à jour les données de toner
            updateTonerDataFromDto(printer, printerData.get());
            
            log.info("Imprimante {} avec succès: {}", 
                     existingPrinter.isPresent() ? "mise à jour" : "ajoutée", ipAddress);
            
            return Optional.of(PrinterDto.fromEntity(printer));
            
        } catch (Exception e) {
            log.error("Erreur lors de l'ajout/mise à jour de l'imprimante {}: {}", ipAddress, e.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Supprime une imprimante
     */
    public boolean deletePrinter(Long id) {
        try {
            Optional<Printer> printer = printerRepository.findById(id);
            if (printer.isPresent()) {
                printerRepository.delete(printer.get());
                log.info("Imprimante supprimée: {}", printer.get().getIpAddress());
                return true;
            }
            return false;
        } catch (Exception e) {
            log.error("Erreur lors de la suppression de l'imprimante {}: {}", id, e.getMessage());
            return false;
        }
    }

    /**
     * Désactive une imprimante
     */
    public boolean deactivatePrinter(Long id) {
        try {
            Optional<Printer> printer = printerRepository.findById(id);
            if (printer.isPresent()) {
                Printer p = printer.get();
                p.setIsActive(false);
                p.setStatus("offline");
                printerRepository.save(p);
                log.info("Imprimante désactivée: {}", p.getIpAddress());
                return true;
            }
            return false;
        } catch (Exception e) {
            log.error("Erreur lors de la désactivation de l'imprimante {}: {}", id, e.getMessage());
            return false;
        }
    }

    /**
     * Rafraîchit les données d'une imprimante spécifique
     */
    public Optional<PrinterDto> refreshPrinterData(Long id) {
        try {
            Optional<Printer> printer = printerRepository.findById(id);
            if (printer.isEmpty()) {
                return Optional.empty();
            }

            String ipAddress = printer.get().getIpAddress();
            Optional<PrinterDto> freshData = snmpService.getFullPrinterData(ipAddress);
            
            if (freshData.isPresent()) {
                updatePrinterFromDto(printer.get(), freshData.get());
                printer.get().setLastSeen(LocalDateTime.now());
                printer.get().setIsActive(true);
                printerRepository.save(printer.get());
                
                updateTonerDataFromDto(printer.get(), freshData.get());
                
                log.info("Données de l'imprimante rafraîchies: {}", ipAddress);
                return Optional.of(PrinterDto.fromEntity(printer.get()));
            }
            
            return Optional.empty();
        } catch (Exception e) {
            log.error("Erreur lors du rafraîchissement des données de l'imprimante {}: {}", id, e.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Obtient des statistiques sur les imprimantes
     */
    public java.util.Map<String, Object> getPrinterStatistics() {
        java.util.Map<String, Object> stats = new java.util.HashMap<>();
        
        stats.put("totalPrinters", printerRepository.count());
        stats.put("activePrinters", printerRepository.countActivePrinters());
        stats.put("onlinePrinters", printerRepository.countByStatus("online"));
        stats.put("printingPrinters", printerRepository.countByStatus("printing"));
        stats.put("offlinePrinters", printerRepository.countByStatus("offline"));
        stats.put("errorPrinters", printerRepository.countByStatus("error"));
        stats.put("lowTonerPrinters", tonerDataRepository.countPrintersWithLowToner());
        stats.put("veryLowTonerPrinters", tonerDataRepository.countPrintersWithVeryLowToner());
        
        return stats;
    }

    /**
     * Met à jour une imprimante à partir d'un DTO
     */
    private void updatePrinterFromDto(Printer printer, PrinterDto dto) {
        printer.setName(dto.getName());
        printer.setModel(dto.getModel());
        printer.setSerialNumber(dto.getSerialNumber());
        printer.setMacAddress(dto.getMacAddress());
        printer.setStatus(dto.getStatus());
        printer.setLocation(dto.getLocation());
        printer.setSite(dto.getSite());
        printer.setUpdatedAt(LocalDateTime.now());
    }

    /**
     * Crée une imprimante à partir d'un DTO
     */
    private Printer createPrinterFromDto(PrinterDto dto) {
        Printer printer = new Printer();
        printer.setIpAddress(dto.getIpAddress());
        printer.setName(dto.getName());
        printer.setModel(dto.getModel());
        printer.setSerialNumber(dto.getSerialNumber());
        printer.setMacAddress(dto.getMacAddress());
        printer.setStatus(dto.getStatus());
        printer.setLocation(dto.getLocation());
        printer.setSite(dto.getSite());
        printer.setCreatedAt(LocalDateTime.now());
        printer.setUpdatedAt(LocalDateTime.now());
        return printer;
    }

    /**
     * Crée une nouvelle imprimante
     */
    public PrinterDto createPrinter(PrinterDto printerDto) {
        Printer printer = new Printer();
        printer.setName(printerDto.getName());
        printer.setIpAddress(printerDto.getIpAddress());
        printer.setLocation(printerDto.getLocation());
        printer.setModel(printerDto.getModel());
        printer.setSerialNumber(printerDto.getSerialNumber());
        printer.setMacAddress(printerDto.getMacAddress());
        printer.setStatus("ACTIVE");
        printer.setCreatedAt(LocalDateTime.now());
        printer.setUpdatedAt(LocalDateTime.now());
        
        Printer savedPrinter = printerRepository.save(printer);
        
        // Créer les données de toner initiales
        TonerData tonerData = new TonerData();
        tonerData.setPrinter(savedPrinter);
        tonerData.setTonerBlack(printerDto.getTonerBlack());
        tonerData.setTonerCyan(printerDto.getTonerCyan());
        tonerData.setTonerMagenta(printerDto.getTonerMagenta());
        tonerData.setTonerYellow(printerDto.getTonerYellow());
        tonerData.setBlackPagesCount(printerDto.getBlackPagesCount());
        tonerData.setColorPagesCount(printerDto.getColorPagesCount());
        tonerData.setTotalPagesCount(printerDto.getTotalPagesCount());
        // L'annotation @UpdateTimestamp gère automatiquement la mise à jour
        
        tonerDataRepository.save(tonerData);
        
        return PrinterDto.fromEntity(savedPrinter);
    }

    /**
     * Met à jour une imprimante existante
     */
    public Optional<PrinterDto> updatePrinter(Long id, PrinterDto printerDto) {
        Optional<Printer> printerOpt = printerRepository.findById(id);
        if (printerOpt.isEmpty()) {
            return Optional.empty();
        }
        
        Printer printer = printerOpt.get();
        printer.setName(printerDto.getName());
        printer.setIpAddress(printerDto.getIpAddress());
        printer.setLocation(printerDto.getLocation());
        printer.setModel(printerDto.getModel());
        printer.setSerialNumber(printerDto.getSerialNumber());
        printer.setMacAddress(printerDto.getMacAddress());
        printer.setStatus(printerDto.getStatus());
        printer.setUpdatedAt(LocalDateTime.now());
        
        Printer savedPrinter = printerRepository.save(printer);
        
        // Mettre à jour les données de toner seulement si elles existent déjà
        try {
            if (tonerDataRepository.findByPrinterId(savedPrinter.getId()).isPresent()) {
                updateTonerDataFromDto(savedPrinter, printerDto);
            }
        } catch (Exception e) {
            log.warn("Erreur lors de la mise à jour des données de toner: {}", e.getMessage());
            // Continuer sans mettre à jour les données de toner
        }
        
        return Optional.of(PrinterDto.fromEntity(savedPrinter));
    }

    /**
     * Met à jour les données de toner à partir d'un DTO
     */
    private void updateTonerDataFromDto(Printer printer, PrinterDto dto) {
        Optional<TonerData> existingData = tonerDataRepository.findByPrinterId(printer.getId());
        
        TonerData tonerData = existingData.orElse(new TonerData());
        tonerData.setPrinter(printer);
        
        tonerData.setTonerBlack(dto.getTonerBlack());
        tonerData.setTonerCyan(dto.getTonerCyan());
        tonerData.setTonerMagenta(dto.getTonerMagenta());
        tonerData.setTonerYellow(dto.getTonerYellow());
        tonerData.setBlackPagesCount(dto.getBlackPagesCount());
        tonerData.setColorPagesCount(dto.getColorPagesCount());
        tonerData.setTotalPagesCount(dto.getTotalPagesCount());
        // L'annotation @UpdateTimestamp gère automatiquement la mise à jour
        
        tonerDataRepository.save(tonerData);
    }

    /**
     * Met à jour les données de toner à partir d'une Map
     */
    private void updateTonerDataFromMap(Printer printer, Map<String, Object> data) {
        Optional<TonerData> existingData = tonerDataRepository.findByPrinterId(printer.getId());
        
        TonerData tonerData = existingData.orElse(new TonerData());
        tonerData.setPrinter(printer);
        
        // Extraire les données de la Map
        if (data.containsKey("blackPages")) {
            Object blackPages = data.get("blackPages");
            if (blackPages instanceof Number) {
                tonerData.setBlackPagesCount(((Number) blackPages).longValue());
            }
        }
        
        // Ajouter d'autres champs si nécessaire
        for (Map.Entry<String, Object> entry : data.entrySet()) {
            String key = entry.getKey();
            Object value = entry.getValue();
            
            // Ignorer les clés déjà traitées
            if ("blackPages".equals(key)) continue;
            
            // Stocker les autres données comme texte pour débogage
            log.debug("Donnée SNMP - {}: {}", key, value);
        }
        
        tonerDataRepository.save(tonerData);
    }

    /**
     * Collecte manuelle des données SNMP pour une imprimante
     */
    public Optional<PrinterDto> collectPrinterData(Long id) {
        Optional<Printer> printerOpt = printerRepository.findById(id);
        if (printerOpt.isEmpty()) {
            return Optional.empty();
        }
        
        Printer printer = printerOpt.get();
        log.info("Collecte manuelle des données pour l'imprimante: {} ({})", printer.getName(), printer.getIpAddress());
        
        try {
            // Récupérer d'abord les infos de base (modèle, numéro de série, mac)
            Optional<PrinterDto> infoOpt = snmpService.getPrinterInfo(printer.getIpAddress());
            if (infoOpt.isPresent()) {
                PrinterDto info = infoOpt.get();
                if (info.getModel() != null && !info.getModel().isEmpty()) printer.setModel(info.getModel());
                if (info.getSerialNumber() != null && !info.getSerialNumber().isEmpty()) printer.setSerialNumber(info.getSerialNumber());
                if (info.getMacAddress() != null && !info.getMacAddress().isEmpty()) printer.setMacAddress(info.getMacAddress());
                if (info.getName() != null && !info.getName().isEmpty()) printer.setName(info.getName());
                if (info.getStatus() != null && !info.getStatus().equals("unknown")) printer.setStatus(info.getStatus());
            }

            // Utiliser getTonerData pour les compteurs et niveaux
            Optional<Map<String, Object>> tonerData = snmpService.getTonerData(printer.getIpAddress());
            if (tonerData.isPresent()) {
                Map<String, Object> data = tonerData.get();
                
                // Mettre à jour l'imprimante avec les nouvelles données
                printer.setLastSeen(LocalDateTime.now());
                printer.setIsActive(true);
                
                Printer savedPrinter = printerRepository.save(printer);
                
                // Mettre à jour les données de toner
                updateTonerDataFromMap(savedPrinter, data);
                
                // Mettre à jour les niveaux de toner selon le type d'imprimante
                String printerType = data.get("printerType").toString();
                
                tonerDataRepository.findByPrinterId(savedPrinter.getId()).ifPresent(tonerDataEntity -> {
                    switch (printerType) {
                        case "DUAL_BLACK":
                            // Imprimante avec 2 bouteilles noires
                            if (data.containsKey("tonerBlackLeft")) {
                                Object leftLevel = data.get("tonerBlackLeft");
                                if (leftLevel instanceof Number) {
                                    tonerDataEntity.setTonerBlack(((Number) leftLevel).intValue());
                                }
                            }
                            if (data.containsKey("tonerBlackRight")) {
                                Object rightLevel = data.get("tonerBlackRight");
                                if (rightLevel instanceof Number) {
                                    tonerDataEntity.setTonerCyan(((Number) rightLevel).intValue()); // Utiliser cyan pour droite
                                }
                            }
                            // S'assurer que les toners couleur sont null pour DUAL_BLACK
                            tonerDataEntity.setTonerMagenta(null);
                            tonerDataEntity.setTonerYellow(null);
                            log.info("Imprimante double noir : Gauche={}, Droite={}", 
                                tonerDataEntity.getTonerBlack(), tonerDataEntity.getTonerCyan());
                            break;
                            
                        case "COLOR":
                            // Imprimante couleur - mettre à jour les 4 toners
                            if (data.containsKey("tonerBlackLevel")) {
                                Object blackLevel = data.get("tonerBlackLevel");
                                if (blackLevel instanceof Number) {
                                    tonerDataEntity.setTonerBlack(((Number) blackLevel).intValue());
                                }
                            }
                            if (data.containsKey("tonerCyanLevel")) {
                                Object cyanLevel = data.get("tonerCyanLevel");
                                if (cyanLevel instanceof Number) {
                                    tonerDataEntity.setTonerCyan(((Number) cyanLevel).intValue());
                                }
                            }
                            if (data.containsKey("tonerMagentaLevel")) {
                                Object magentaLevel = data.get("tonerMagentaLevel");
                                if (magentaLevel instanceof Number) {
                                    int value = ((Number) magentaLevel).intValue();
                                    // Si magenta = 100, c'est probablement un deuxième toner noir, pas un vrai magenta
                                    if (value != 100) {
                                        tonerDataEntity.setTonerMagenta(value);
                                    }
                                }
                                // Ignorer les valeurs textuelles comme "Toner usagé"
                            }
                            if (data.containsKey("tonerYellowLevel")) {
                                Object yellowLevel = data.get("tonerYellowLevel");
                                if (yellowLevel instanceof Number) {
                                    tonerDataEntity.setTonerYellow(((Number) yellowLevel).intValue());
                                }
                            }
                            log.info("Imprimante couleur mise à jour");
                            break;
                            
                        case "SINGLE_BLACK":
                            // Imprimante noir simple - une seule bouteille
                            if (data.containsKey("tonerBlackLevel")) {
                                Object blackLevel = data.get("tonerBlackLevel");
                                if (blackLevel instanceof Number) {
                                    tonerDataEntity.setTonerBlack(((Number) blackLevel).intValue());
                                }
                            }
                            // S'assurer que tous les toners couleur sont null pour SINGLE_BLACK
                            tonerDataEntity.setTonerCyan(null);
                            tonerDataEntity.setTonerMagenta(null);
                            tonerDataEntity.setTonerYellow(null);
                            log.info("Imprimante noir simple mise à jour");
                            break;
                    }
                    
                    tonerDataRepository.save(tonerDataEntity);
                });
                
                log.info("Collecte réussie pour l'imprimante: {} ({} données)", printer.getName(), data.size());
                return Optional.of(PrinterDto.fromEntity(savedPrinter));
            } else {
                log.warn("Aucune donnée de toner collectée pour l'imprimante: {}", printer.getName());
                return Optional.of(PrinterDto.fromEntity(printer));
            }
        } catch (Exception e) {
            log.error("Erreur lors de la collecte des données pour l'imprimante {}: {}", printer.getName(), e.getMessage());
            return Optional.of(PrinterDto.fromEntity(printer));
        }
    }

    /**
     * Diagnostic SNMP détaillé pour une imprimante
     */
    public Map<String, Object> diagnosePrinter(Long id) {
        Map<String, Object> diagnosis = new HashMap<>();
        
        Optional<Printer> printerOpt = printerRepository.findById(id);
        if (printerOpt.isEmpty()) {
            diagnosis.put("error", "Imprimante non trouvée");
            return diagnosis;
        }
        
        Printer printer = printerOpt.get();
        diagnosis.put("ipAddress", printer.getIpAddress());
        diagnosis.put("name", printer.getName());
        
        // Test de connectivité SNMP avec les méthodes existantes
        Map<String, Object> snmpTests = new HashMap<>();
        
        try {
            // Test getPrinterInfo
            Optional<PrinterDto> printerInfo = snmpService.getPrinterInfo(printer.getIpAddress());
            snmpTests.put("getPrinterInfo", printerInfo.isPresent() ? "SUCCESS" : "FAILED");
            if (printerInfo.isPresent()) {
                PrinterDto dto = printerInfo.get();
                snmpTests.put("printerInfo", Map.of(
                    "name", dto.getName() != null ? dto.getName() : "NULL",
                    "model", dto.getModel() != null ? dto.getModel() : "NULL",
                    "serialNumber", dto.getSerialNumber() != null ? dto.getSerialNumber() : "NULL",
                    "status", dto.getStatus() != null ? dto.getStatus() : "NULL"
                ));
            } else {
                snmpTests.put("printerInfo", "EMPTY_RESULT");
            }
            
            // Test getTonerData
            Optional<Map<String, Object>> tonerData = snmpService.getTonerData(printer.getIpAddress());
            snmpTests.put("getTonerData", tonerData.isPresent() ? "SUCCESS" : "FAILED");
            if (tonerData.isPresent()) {
                Map<String, Object> data = tonerData.get();
                snmpTests.put("tonerData", data);
                snmpTests.put("tonerDataSize", data.size());
                
                // Afficher chaque clé/valeur individuellement pour débogage
                Map<String, String> tonerDetails = new HashMap<>();
                for (Map.Entry<String, Object> entry : data.entrySet()) {
                    tonerDetails.put(entry.getKey(), entry.getValue().toString());
                }
                snmpTests.put("tonerDetails", tonerDetails);
            } else {
                snmpTests.put("tonerData", "EMPTY_RESULT");
            }
            
            // Test getFullPrinterData
            Optional<PrinterDto> fullData = snmpService.getFullPrinterData(printer.getIpAddress());
            snmpTests.put("getFullPrinterData", fullData.isPresent() ? "SUCCESS" : "FAILED");
            if (fullData.isPresent()) {
                PrinterDto dto = fullData.get();
                snmpTests.put("fullData", Map.of(
                    "name", dto.getName(),
                    "model", dto.getModel(),
                    "serialNumber", dto.getSerialNumber(),
                    "status", dto.getStatus(),
                    "tonerBlack", dto.getTonerBlack(),
                    "tonerCyan", dto.getTonerCyan(),
                    "tonerMagenta", dto.getTonerMagenta(),
                    "tonerYellow", dto.getTonerYellow()
                ));
            }
            
        } catch (Exception e) {
            snmpTests.put("error", e.getMessage());
            snmpTests.put("stackTrace", e.toString());
        }
        
        diagnosis.put("snmpTests", snmpTests);
        diagnosis.put("timestamp", LocalDateTime.now().toString());
        
        // Ajouter une version JSON string pour débogage
        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            String jsonSnmpTests = mapper.writeValueAsString(snmpTests);
            diagnosis.put("jsonSnmpTests", jsonSnmpTests);
        } catch (Exception e) {
            diagnosis.put("jsonError", e.getMessage());
        }
        
        return diagnosis;
    }
}
