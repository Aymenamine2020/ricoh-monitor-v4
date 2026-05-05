package com.desktech.ricohmonitor.service;

import com.desktech.ricohmonitor.entity.Counter;
import com.desktech.ricohmonitor.entity.Printer;
import com.desktech.ricohmonitor.entity.Site;
import com.desktech.ricohmonitor.repository.CounterRepository;
import com.desktech.ricohmonitor.repository.PrinterRepository;
import com.desktech.ricohmonitor.repository.SiteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Service de collecte SNMP.
 * Reçoit les données envoyées par l'agent Java (SNMP4J),
 * crée ou met à jour les imprimantes, et enregistre les compteurs.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CollectService {

    private final PrinterRepository printerRepository;
    private final CounterRepository counterRepository;
    private final SiteRepository siteRepository;
    private final EmailService emailService;

    /**
     * Valide le token de l'agent et retourne le site correspondant.
     */
    public Site validateAgentToken(String token) {
        return siteRepository.findByApiToken(token)
            .orElseThrow(() -> new RuntimeException("Token agent invalide"));
    }

    /**
     * Traite la liste des imprimantes reçues de l'agent SNMP.
     * Pour chaque imprimante :
     *  - Crée l'entrée si elle n'existe pas
     *  - Met à jour le statut et les métadonnées
     *  - Enregistre une nouvelle entrée dans l'historique des compteurs
     *  - Déclenche une alerte email si toner < 20%
     */
    @Transactional
    public int processCollect(List<Map<String, Object>> printerDataList, Site site) {
        int processed = 0;

        for (Map<String, Object> data : printerDataList) {
            try {
                String ip = (String) data.get("ipAddress");
                if (ip == null || ip.isBlank()) continue;

                // 1. Trouver ou créer l'imprimante
                Printer printer = printerRepository.findByIpAddress(ip)
                    .orElseGet(() -> {
                        log.info("Nouvelle imprimante détectée : {}", ip);
                        return Printer.builder()
                            .ipAddress(ip)
                            .site(site)
                            .build();
                    });

                // 2. Mettre à jour les métadonnées
                printer.setMacAddress(getStr(data, "macAddress"));
                printer.setName(getStr(data, "name"));
                printer.setModel(getStr(data, "model"));
                printer.setSerialNumber(getStr(data, "serialNumber"));
                printer.setStatus(getStr(data, "status", "unknown"));
                printer.setUpdatedAt(LocalDateTime.now());

                printerRepository.save(printer);

                // 3. Enregistrer le compteur dans l'historique
                int tonerBlack = getInt(data, "tonerBlack");

                Counter counter = Counter.builder()
                    .printer(printer)
                    .bwCount(getInt(data, "bwCount"))
                    .colorCount(getInt(data, "colorCount"))
                    .totalCount(getInt(data, "totalCount"))
                    .tonerBlack(tonerBlack)
                    .tonerCyan(getInt(data, "tonerCyan"))
                    .tonerMagenta(getInt(data, "tonerMagenta"))
                    .tonerYellow(getInt(data, "tonerYellow"))
                    .collectedAt(LocalDateTime.now())
                    .build();

                counterRepository.save(counter);

                // 4. Alerte toner faible (< 20%)
                if (tonerBlack > 0 && tonerBlack < 20) {
                    log.warn("ALERTE TONER : {} ({}) — niveau noir = {}%",
                        printer.getName(), ip, tonerBlack);
                    emailService.sendTonerAlert(printer, tonerBlack);
                }

                processed++;

            } catch (Exception e) {
                log.error("Erreur traitement imprimante : {}", e.getMessage());
            }
        }

        log.info("Collecte traitée : {}/{} imprimantes enregistrées pour le site '{}'",
            processed, printerDataList.size(), site.getName());

        return processed;
    }

    // ── Helpers pour extraire les valeurs de la Map ───────────────────────
    private String getStr(Map<String, Object> data, String key) {
        return getStr(data, key, null);
    }

    private String getStr(Map<String, Object> data, String key, String defaultVal) {
        Object val = data.get(key);
        return val != null ? val.toString() : defaultVal;
    }

    private int getInt(Map<String, Object> data, String key) {
        Object val = data.get(key);
        if (val == null) return 0;
        try { return Integer.parseInt(val.toString()); }
        catch (NumberFormatException e) { return 0; }
    }
}
