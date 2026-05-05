package com.desktech.ricohsnmp.agent;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.env.Environment;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * Application principale de l'agent SNMP Ricoh
 * 
 * Port: 8082
 * Context: /api
 * 
 * Fonctionnalités:
 * - Scanner réseau pour imprimantes Ricoh
 * - Collecte SNMP (toner, compteurs, statuts)
 * - API REST pour frontend
 * - Base de données H2 intégrée
 */
@SpringBootApplication
@EnableScheduling
@ComponentScan(basePackages = "com.desktech.ricohsnmp")
@EnableJpaRepositories(basePackages = "com.desktech.ricohsnmp.repository")
@EntityScan(basePackages = "com.desktech.ricohsnmp.entity")
public class SnmpAgentApplication {

    public static void main(String[] args) {
        SpringApplication.run(SnmpAgentApplication.class, args);
    }

    @Autowired
    private Environment environment;

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        String port = environment.getProperty("server.port", "8082");
        String context = environment.getProperty("server.servlet.context-path", "");
        String[] activeProfiles = environment.getActiveProfiles();
        boolean isProd = activeProfiles.length > 0 && "prod".equals(activeProfiles[0]);
        boolean isDev = activeProfiles.length > 0 && "dev".equals(activeProfiles[0]);

        System.out.println("==========================================");
        System.out.println("🚀 Ricoh SNMP Agent démarré !");
        System.out.println("📡 Port: " + port);
        System.out.println("🔗 API: http://localhost:" + port + context);
        
        if (isDev) {
            System.out.println("💾 H2 Console: http://localhost:" + port + context + "/h2-console");
            System.out.println("🗄️  Database: H2 (Development)");
        } else if (isProd) {
            System.out.println("🗄️  Database: MySQL (Production)");
        } else {
            System.out.println("🗄️  Database: Default");
        }
        
        System.out.println("📊 Profile: " + (activeProfiles.length > 0 ? activeProfiles[0] : "default"));
        System.out.println("==========================================");
    }
}
