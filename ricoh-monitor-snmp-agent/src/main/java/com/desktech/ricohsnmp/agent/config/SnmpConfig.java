package com.desktech.ricohsnmp.agent.config;

import lombok.Data;
import org.snmp4j.PDU;
import org.snmp4j.Snmp;
import org.snmp4j.TransportMapping;
import org.snmp4j.mp.MPv3;
import org.snmp4j.security.USM;
import org.snmp4j.transport.DefaultTcpTransportMapping;
import org.snmp4j.transport.DefaultUdpTransportMapping;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration SNMP pour l'agent
 */
@Configuration
@Data
public class SnmpConfig {

    @Value("${snmp.community:public}")
    private String community;

    @Value("${snmp.timeout:2000}")
    private int timeout;

    @Value("${snmp.retries:3}")
    private int retries;

    @Value("${snmp.port:161}")
    private int port;

    // OIDs spécifiques aux imprimantes Ricoh (DONNÉES RÉELLES)
    public static final String OID_TONER_BLACK = "1.3.6.1.2.1.43.11.1.1.6.1.1";
    public static final String OID_TONER_CYAN = "1.3.6.1.2.1.43.11.1.1.6.1.2";
    public static final String OID_TONER_MAGENTA = "1.3.6.1.2.1.43.11.1.1.6.1.3";
    public static final String OID_TONER_YELLOW = "1.3.6.1.2.1.43.11.1.1.6.1.4";
    public static final String OID_MODEL = "1.3.6.1.2.1.43.11.1.1.3.1";
    public static final String OID_SERIAL = "1.3.6.1.2.1.43.11.1.1.6.1.1";
    public static final String OID_STATUS = "1.3.6.1.2.1.25.3.5.1.1";
    public static final String OID_BLACK_PAGES = "1.3.6.1.2.1.43.10.2.1.4.1.1";
    public static final String OID_COLOR_PAGES = "1.3.6.1.2.1.43.10.2.1.4.1.2";
    
    // NOUVEAUX OIDs pour les niveaux de toner RÉELS (en pourcentage)
    public static final String OID_TONER_BLACK_LEVEL = "1.3.6.1.2.1.43.11.1.1.9.1.1";
    public static final String OID_TONER_CYAN_LEVEL = "1.3.6.1.2.1.43.11.1.1.9.1.2";
    public static final String OID_TONER_MAGENTA_LEVEL = "1.3.6.1.2.1.43.11.1.1.9.1.3";
    public static final String OID_TONER_YELLOW_LEVEL = "1.3.6.1.2.1.43.11.1.1.9.1.4";
    
    // OIDs pour les capacités maximales des toners
    public static final String OID_TONER_BLACK_MAX = "1.3.6.1.2.1.43.11.1.1.8.1.1";
    public static final String OID_TONER_CYAN_MAX = "1.3.6.1.2.1.43.11.1.1.8.1.2";
    public static final String OID_TONER_MAGENTA_MAX = "1.3.6.1.2.1.43.11.1.1.8.1.3";
    public static final String OID_TONER_YELLOW_MAX = "1.3.6.1.2.1.43.11.1.1.8.1.4";

    /**
     * Crée une instance SNMP pour la communication
     */
    @Bean
    public Snmp snmp() throws Exception {
        TransportMapping transport = new DefaultUdpTransportMapping();
        Snmp snmp = new Snmp(transport);
        
        // Démarrer l'écoute SNMP
        transport.listen();
        
        return snmp;
    }

    /**
     * Crée un PDU pour les requêtes SNMP GET
     */
    public PDU createGetPDU() {
        PDU pdu = new PDU();
        pdu.setType(PDU.GET);
        return pdu;
    }

    /**
     * Crée un PDU pour les requêtes SNMP WALK
     */
    public PDU createWalkPDU() {
        PDU pdu = new PDU();
        pdu.setType(PDU.GETNEXT);
        return pdu;
    }
}
