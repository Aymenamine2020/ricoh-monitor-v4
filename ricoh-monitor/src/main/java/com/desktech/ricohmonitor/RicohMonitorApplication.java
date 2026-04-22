package com.desktech.ricohmonitor;

import java.util.UUID;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.desktech.ricohmonitor.entity.Site;
import com.desktech.ricohmonitor.repository.SiteRepository;
import com.desktech.ricohmonitor.service.AuthService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Classe principale de l'application de Monitoring Ricoh.
 *
 * Démarrage :
 *  1. Crée le compte admin par défaut si aucun utilisateur n'existe
 *  2. Crée le site Desktech par défaut avec son token API
 *  3. Démarre le serveur sur le port 8080
 *
 * Accès console : http://localhost:8081/api/auth/login
 */
@SpringBootApplication
@EnableScheduling
@RequiredArgsConstructor
@Slf4j
public class RicohMonitorApplication implements CommandLineRunner {

    private final AuthService authService;
    private final SiteRepository siteRepository;

    public static void main(String[] args) {
        SpringApplication.run(RicohMonitorApplication.class, args);
    }

    @Override
    public void run(String... args) {
        // ── Créer le compte admin par défaut ──────────────────────────────
        authService.createDefaultAdminIfNotExists();

        // ── Créer le site Desktech par défaut si inexistant ───────────────
        if (siteRepository.count() == 0) {
            String token = UUID.randomUUID().toString().replace("-", "");
            Site site = Site.builder()
                .name("Desktech - Siège")
                .apiToken(token)
                .build();
            siteRepository.save(site);

            log.info("=============================================================");
            log.info("  SITE DESKTECH CRÉÉ");
            log.info("  Nom    : {}", site.getName());
            log.info("  Token  : {}", token);
            log.info("  → Copiez ce token dans config.json de l'agent SNMP !");
            log.info("=============================================================");
        }

        log.info("=============================================================");
        log.info("  APPLICATION RICOH MONITOR DÉMARRÉE");
        log.info("  URL     : http://localhost:8081");
        log.info("  Admin   : admin / Admin@2025!");
        log.info("  API     : http://localhost:8081/api/auth/login");
        log.info("=============================================================");
    }
}
