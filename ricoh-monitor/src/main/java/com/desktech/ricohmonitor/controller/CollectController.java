package com.desktech.ricohmonitor.controller;

import com.desktech.ricohmonitor.entity.Site;
import com.desktech.ricohmonitor.service.CollectService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Contrôleur de collecte SNMP.
 * POST /api/collect — reçoit les données de l'agent Java (SNMP4J).
 *
 * Authentification : token Bearer dans l'en-tête Authorization
 *   (token de site, pas JWT utilisateur)
 *
 * Body attendu :
 * {
 *   "printers": [
 *     {
 *       "ipAddress": "192.168.1.30",
 *       "macAddress": "00:11:22:33:44:55",
 *       "name": "Ricoh MP C3004",
 *       "model": "RICOH MP C3004",
 *       "status": "idle",
 *       "bwCount": 12450,
 *       "colorCount": 3210,
 *       "totalCount": 15660,
 *       "tonerBlack": 45,
 *       "tonerCyan": 80,
 *       "tonerMagenta": 75,
 *       "tonerYellow": 90
 *     }
 *   ]
 * }
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class CollectController {

    private final CollectService collectService;

    @PostMapping("/collect")
    public ResponseEntity<Map<String, Object>> collect(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody Map<String, Object> body
    ) {
        // Extraire le token de l'agent (format : "Bearer TOKEN")
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body(Map.of(
                "success", false,
                "message", "Token manquant ou invalide"
            ));
        }

        String token = authHeader.substring(7);

        try {
            // Valider le token et récupérer le site
            Site site = collectService.validateAgentToken(token);

            // Extraire la liste des imprimantes du body
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> printersList =
                (List<Map<String, Object>>) body.get("printers");

            if (printersList == null || printersList.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Aucune donnée d'imprimante reçue"
                ));
            }

            // Traiter la collecte
            int count = collectService.processCollect(printersList, site);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", count + " imprimante(s) traitée(s) avec succès",
                "site", site.getName(),
                "count", count
            ));

        } catch (RuntimeException e) {
            log.error("Erreur collecte : {}", e.getMessage());
            return ResponseEntity.status(401).body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }
}
