package com.desktech.ricohsnmp.service;

import com.desktech.ricohsnmp.entity.Printer;
import com.desktech.ricohsnmp.entity.TonerData;
import com.desktech.ricohsnmp.repository.PrinterRepository;
import com.desktech.ricohsnmp.repository.TonerDataRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.net.InetAddress;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;

/**
 * Service de scan réseau pour découvrir les imprimantes Ricoh
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NetworkScannerService {

    private final SnmpService snmpService;
    private final PrinterRepository printerRepository;
    private final TonerDataRepository tonerDataRepository;

    @Value("${network.scan.enabled:true}")
    private boolean scanEnabled;

    @Value("${network.scan.interval:300000}")
    private long scanInterval;

    /**
     * Scan réseau planifié toutes les 5 minutes
     */
    @Scheduled(fixedRateString = "${network.scan.interval:300000}")
    public void scheduledNetworkScan() {
        if (!scanEnabled) {
            log.debug("Scan réseau désactivé");
            return;
        }

        log.info("Démarrage du scan réseau planifié...");
        scanNetwork().thenAccept(printers -> {
            log.info("Scan réseau terminé. {} imprimantes trouvées", printers.size());
        });
    }

    /**
     * Scan complet du réseau pour trouver les imprimantes Ricoh
     */
    @Async
    public CompletableFuture<List<Printer>> scanNetwork() {
        List<Printer> discoveredPrinters = new ArrayList<>();
        
        // Plages IP à scanner (configurables dans application.yml)
        List<String> subnets = List.of("192.168.1", "192.168.0");
        
        for (String subnet : subnets) {
            discoveredPrinters.addAll(scanSubnet(subnet));
        }
        
        // Mettre à jour la base de données
        updateDatabase(discoveredPrinters);
        
        return CompletableFuture.completedFuture(discoveredPrinters);
    }

    /**
     * Scan un sous-réseau spécifique
     */
    private List<Printer> scanSubnet(String subnet) {
        List<Printer> printers = new ArrayList<>();
        
        for (int i = 1; i <= 254; i++) {
            String ipAddress = subnet + "." + i;
            
            try {
                // Test rapide de connectivité
                if (isHostReachable(ipAddress)) {
                    // Test SNMP
                    if (snmpService.testConnection(ipAddress)) {
                        Optional<com.desktech.ricohsnmp.dto.PrinterDto> printerInfo = snmpService.getPrinterInfo(ipAddress);
                        if (printerInfo.isPresent() && isRicohPrinter(printerInfo.get())) {
                            Printer printer = convertToEntity(printerInfo.get());
                            printers.add(printer);
                            log.debug("Imprimante Ricoh trouvée: {} ({})", printer.getName(), ipAddress);
                        }
                    }
                }
            } catch (Exception e) {
                log.trace("Erreur lors du scan de {}: {}", ipAddress, e.getMessage());
            }
        }
        
        return printers;
    }

    /**
     * Test si un hôte est joignable
     */
    private boolean isHostReachable(String ipAddress) {
        try {
            InetAddress inet = InetAddress.getByName(ipAddress);
            return inet.isReachable(1000); // Timeout 1 seconde
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Vérifie si l'imprimante est une Ricoh
     */
    private boolean isRicohPrinter(com.desktech.ricohsnmp.dto.PrinterDto printer) {
        return printer.getModel() != null && 
               (printer.getModel().toLowerCase().contains("ricoh") ||
                printer.getModel().toLowerCase().contains("aficio") ||
                printer.getModel().toLowerCase().contains("mp ") ||
                printer.getModel().toLowerCase().contains("im c"));
    }

    /**
     * Convertit un DTO en entité
     */
    private Printer convertToEntity(com.desktech.ricohsnmp.dto.PrinterDto dto) {
        Printer printer = new Printer();
        printer.setIpAddress(dto.getIpAddress());
        printer.setName(dto.getName());
        printer.setModel(dto.getModel());
        printer.setSerialNumber(dto.getSerialNumber());
        printer.setStatus(dto.getStatus());
        printer.setLastSeen(LocalDateTime.now());
        printer.setIsActive(true);
        
        return printer;
    }

    /**
     * Met à jour la base de données avec les imprimantes découvertes
     */
    private void updateDatabase(List<Printer> discoveredPrinters) {
        for (Printer discoveredPrinter : discoveredPrinters) {
            Optional<Printer> existingPrinter = printerRepository.findByIpAddress(discoveredPrinter.getIpAddress());
            
            if (existingPrinter.isPresent()) {
                // Mettre à jour l'imprimante existante
                Printer printer = existingPrinter.get();
                printer.setName(discoveredPrinter.getName());
                printer.setModel(discoveredPrinter.getModel());
                printer.setSerialNumber(discoveredPrinter.getSerialNumber());
                printer.setStatus(discoveredPrinter.getStatus());
                printer.setLastSeen(LocalDateTime.now());
                printer.setIsActive(true);
                
                printerRepository.save(printer);
                log.debug("Imprimante mise à jour: {}", discoveredPrinter.getIpAddress());
            } else {
                // Créer une nouvelle imprimante
                discoveredPrinter.setCreatedAt(LocalDateTime.now());
                discoveredPrinter.setUpdatedAt(LocalDateTime.now());
                
                printerRepository.save(discoveredPrinter);
                log.info("Nouvelle imprimante ajoutée: {} ({})", discoveredPrinter.getName(), discoveredPrinter.getIpAddress());
            }
        }
        
        // Marquer les imprimantes non vues comme inactives
        markInactivePrinters();
    }

    /**
     * Marque les imprimantes qui n'ont pas été vues récemment comme inactives
     */
    private void markInactivePrinters() {
        LocalDateTime threshold = LocalDateTime.now().minusMinutes(15); // 15 minutes
        List<Printer> inactivePrinters = printerRepository.findPrintersNotSeenSince(threshold);
        
        for (Printer printer : inactivePrinters) {
            printer.setIsActive(false);
            printer.setStatus("offline");
            printerRepository.save(printer);
            log.info("Imprimante marquée comme inactive: {}", printer.getIpAddress());
        }
    }

    /**
     * Collecte les données de toner pour toutes les imprimantes actives
     */
    @Scheduled(fixedRateString = "${network.scan.interval:300000}")
    public void collectTonerData() {
        if (!scanEnabled) {
            return;
        }

        List<Printer> activePrinters = printerRepository.findByIsActiveTrue();
        log.info("Collecte des données de toner pour {} imprimantes actives", activePrinters.size());

        for (Printer printer : activePrinters) {
            try {
                Optional<Map<String, Object>> tonerData = snmpService.getTonerData(printer.getIpAddress());
                if (tonerData.isPresent()) {
                    updateTonerData(printer, tonerData.get());
                }
            } catch (Exception e) {
                log.error("Erreur lors de la collecte des données de toner pour {}: {}", 
                         printer.getIpAddress(), e.getMessage());
            }
        }
    }

    /**
     * Met à jour les données de toner d'une imprimante
     */
    private void updateTonerData(Printer printer, Map<String, Object> tonerData) {
        Optional<TonerData> existingData = tonerDataRepository.findByPrinterId(printer.getId());
        
        TonerData data = existingData.orElse(new TonerData());
        data.setPrinter(printer);
        
        if (tonerData.containsKey("tonerBlack")) {
            data.setTonerBlack((Integer) tonerData.get("tonerBlack"));
        }
        if (tonerData.containsKey("tonerCyan")) {
            data.setTonerCyan((Integer) tonerData.get("tonerCyan"));
        }
        if (tonerData.containsKey("tonerMagenta")) {
            data.setTonerMagenta((Integer) tonerData.get("tonerMagenta"));
        }
        if (tonerData.containsKey("tonerYellow")) {
            data.setTonerYellow((Integer) tonerData.get("tonerYellow"));
        }
        if (tonerData.containsKey("blackPages")) {
            data.setBlackPagesCount((Long) tonerData.get("blackPages"));
        }
        if (tonerData.containsKey("colorPages")) {
            data.setColorPagesCount((Long) tonerData.get("colorPages"));
        }
        
        // Calculer le total des pages
        long total = (data.getBlackPagesCount() != null ? data.getBlackPagesCount() : 0) +
                    (data.getColorPagesCount() != null ? data.getColorPagesCount() : 0);
        data.setTotalPagesCount(total);
        
        tonerDataRepository.save(data);
        log.debug("Données de toner mises à jour pour: {}", printer.getIpAddress());
    }
}
