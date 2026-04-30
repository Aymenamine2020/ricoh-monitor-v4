package com.desktech.ricohsnmp.agent;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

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
        System.out.println("==========================================");
        System.out.println("🚀 Ricoh SNMP Agent démarré !");
        System.out.println("📡 Port: 8082");
        System.out.println("🔗 API: http://localhost:8082/api");
        System.out.println("💾 H2 Console: http://localhost:8082/api/h2-console");
        System.out.println("==========================================");
    }
}
