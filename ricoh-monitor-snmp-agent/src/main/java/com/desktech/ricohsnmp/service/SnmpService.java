package com.desktech.ricohsnmp.service;

import com.desktech.ricohsnmp.agent.config.SnmpConfig;
import com.desktech.ricohsnmp.dto.PrinterDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.snmp4j.*;
import org.snmp4j.event.ResponseEvent;
import org.snmp4j.smi.*;
import org.snmp4j.mp.SnmpConstants;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;

/**
 * Service de communication SNMP pour les imprimantes Ricoh
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SnmpService {

    private final Snmp snmp;
    private final SnmpConfig snmpConfig;

    /**
     * Teste la connectivité SNMP avec une imprimante
     */
    public boolean testConnection(String ipAddress) {
        try {
            CommunityTarget target = createTarget(ipAddress);
            PDU pdu = snmpConfig.createGetPDU();
            pdu.add(new VariableBinding(new OID("1.3.6.1.2.1.1.1.0"))); // sysDescr

            ResponseEvent response = snmp.get(pdu, target);
            return response.getResponse() != null;
        } catch (Exception e) {
            log.error("Erreur de connexion SNMP avec {}: {}", ipAddress, e.getMessage());
            return false;
        }
    }

    /**
     * Récupère les informations de base d'une imprimante
     */
    public Optional<PrinterDto> getPrinterInfo(String ipAddress) {
        try {
            CommunityTarget target = createTarget(ipAddress);
            PDU pdu = snmpConfig.createGetPDU();
            
            // Ajouter les OIDs pour les informations de base
            pdu.add(new VariableBinding(new OID("1.3.6.1.2.1.1.1.0"))); // sysDescr
            pdu.add(new VariableBinding(new OID("1.3.6.1.2.1.1.5.0"))); // sysName
            pdu.add(new VariableBinding(new OID("1.3.6.1.2.1.1.6.0"))); // sysLocation
            pdu.add(new VariableBinding(new OID("1.3.6.1.2.1.43.5.1.1.16.1"))); // printerModel
            pdu.add(new VariableBinding(new OID("1.3.6.1.2.1.43.5.1.1.17.1"))); // printerSerialNumber
            pdu.add(new VariableBinding(new OID("1.3.6.1.2.1.43.5.1.1.1.1"))); // printerStatus
            pdu.add(new VariableBinding(new OID("1.3.6.1.2.1.2.2.1.6.1"))); // ifPhysAddress (MAC Address)
            pdu.add(new VariableBinding(new OID("1.3.6.1.2.1.2.2.1.6.2"))); // ifPhysAddress 2

            ResponseEvent response = snmp.get(pdu, target);
            if (response.getResponse() != null) {
                return parsePrinterInfo(response.getResponse(), ipAddress);
            }
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des informations de l'imprimante {}: {}", ipAddress, e.getMessage());
        }
        return Optional.empty();
    }

    /**
     * Récupère les données de toner d'une imprimante
     */
    public Optional<Map<String, Object>> getTonerData(String ipAddress) {
        try {
            CommunityTarget target = createTarget(ipAddress);
            PDU pdu = snmpConfig.createGetPDU();
            
            // Ajouter les OIDs pour les niveaux de toner
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_BLACK_LEVEL)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_CYAN_LEVEL)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_MAGENTA_LEVEL)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_YELLOW_LEVEL)));
            
            // Ajouter les OIDs pour les capacités maximales
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_BLACK_MAX)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_CYAN_MAX)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_MAGENTA_MAX)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_YELLOW_MAX)));
            
            // Ajouter les OIDs pour les compteurs de pages
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_BLACK_PAGES)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_COLOR_PAGES)));
            
            // Ajouter les OIDs pour les descriptions des toners
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_BLACK)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_CYAN)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_MAGENTA)));
            pdu.add(new VariableBinding(new OID(SnmpConfig.OID_TONER_YELLOW)));

            ResponseEvent response = snmp.get(pdu, target);
            if (response.getResponse() != null) {
                return parseTonerData(response.getResponse());
            }
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des données de toner {}: {}", ipAddress, e.getMessage());
        }
        return Optional.empty();
    }

    /**
     * Récupère toutes les données d'une imprimante
     */
    public Optional<PrinterDto> getFullPrinterData(String ipAddress) {
        try {
            Optional<PrinterDto> printerInfo = getPrinterInfo(ipAddress);
            Optional<Map<String, Object>> tonerData = getTonerData(ipAddress);
            
            if (printerInfo.isPresent() && tonerData.isPresent()) {
                PrinterDto printer = printerInfo.get();
                Map<String, Object> toner = tonerData.get();
                
                // Ajouter les données de toner au DTO
                if (toner.containsKey("tonerBlack")) {
                    Object tonerBlack = toner.get("tonerBlack");
                    if (tonerBlack instanceof Number) {
                        printer.setTonerBlack(((Number) tonerBlack).intValue());
                    }
                }
                if (toner.containsKey("tonerCyan")) {
                    Object tonerCyan = toner.get("tonerCyan");
                    if (tonerCyan instanceof Number) {
                        printer.setTonerCyan(((Number) tonerCyan).intValue());
                    }
                }
                if (toner.containsKey("tonerMagenta")) {
                    Object tonerMagenta = toner.get("tonerMagenta");
                    if (tonerMagenta instanceof Number) {
                        printer.setTonerMagenta(((Number) tonerMagenta).intValue());
                    }
                }
                if (toner.containsKey("tonerYellow")) {
                    Object tonerYellow = toner.get("tonerYellow");
                    if (tonerYellow instanceof Number) {
                        printer.setTonerYellow(((Number) tonerYellow).intValue());
                    }
                }
                
                return Optional.of(printer);
            }
        } catch (Exception e) {
            log.error("Erreur lors de la récupération complète des données de l'imprimante {}: {}", ipAddress, e.getMessage());
        }
        return Optional.empty();
    }

    /**
     * Crée une cible SNMP pour une adresse IP
     */
    private CommunityTarget createTarget(String ipAddress) {
        CommunityTarget target = new CommunityTarget();
        target.setCommunity(new OctetString(snmpConfig.getCommunity()));
        target.setAddress(new UdpAddress(ipAddress + "/161"));
        target.setVersion(SnmpConstants.version2c);
        target.setTimeout(snmpConfig.getTimeout());
        target.setRetries(snmpConfig.getRetries());
        return target;
    }

    /**
     * Parse les informations de base de l'imprimante
     */
    private Optional<PrinterDto> parsePrinterInfo(PDU response, String ipAddress) {
        try {
            PrinterDto printer = new PrinterDto();
            printer.setIpAddress(ipAddress);
            String sysDescr = null;
            
            for (VariableBinding vb : response.getVariableBindings()) {
                String oid = vb.getOid().toString();
                String value = vb.getVariable().toString();
                
                if ("noSuchInstance".equals(value) || "noSuchObject".equals(value)) {
                    continue;
                }
                
                switch (oid) {
                    case "1.3.6.1.2.1.1.1.0": // sysDescr
                        sysDescr = value;
                        if (printer.getName() == null) printer.setName(value);
                        break;
                    case "1.3.6.1.2.1.1.5.0": // sysName
                        printer.setName(value);
                        break;
                    case "1.3.6.1.2.1.1.6.0": // sysLocation
                        printer.setLocation(value);
                        break;
                    case "1.3.6.1.2.1.43.5.1.1.16.1": // printerModel
                        printer.setModel(value);
                        break;
                    case "1.3.6.1.2.1.43.5.1.1.17.1": // printerSerialNumber
                        printer.setSerialNumber(value);
                        break;
                    case "1.3.6.1.2.1.43.5.1.1.1.1": // printerStatus
                        printer.setStatus(parseStatus(value));
                        break;
                    case "1.3.6.1.2.1.2.2.1.6.1": // ifPhysAddress (MAC Address)
                    case "1.3.6.1.2.1.2.2.1.6.2":
                        if (printer.getMacAddress() == null || printer.getMacAddress().isEmpty()) {
                            if (value != null && !value.trim().isEmpty()) {
                                printer.setMacAddress(parseMacAddress(value));
                            }
                        }
                        break;
                }
            }
            
            if ((printer.getModel() == null || printer.getModel().isEmpty()) && sysDescr != null) {
                if (sysDescr.toLowerCase().contains("ricoh")) {
                    printer.setModel(sysDescr);
                }
            }
            
            return Optional.of(printer);
        } catch (Exception e) {
            log.error("Erreur lors du parsing des informations de l'imprimante: {}", e.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Parse les données de toner
     */
    private Optional<Map<String, Object>> parseTonerData(PDU response) {
        try {
            Map<String, Object> tonerData = new HashMap<>();
            
            for (VariableBinding vb : response.getVariableBindings()) {
                String oid = vb.getOid().toString();
                
                // Vérifier si la variable est null avant de la parser
                if (vb.getVariable() == null) {
                    log.debug("Variable null pour OID: {}", oid);
                    continue;
                }
                
                try {
                    int value = Integer.parseInt(vb.getVariable().toString());
                    
                    switch (oid) {
                        case SnmpConfig.OID_TONER_BLACK:
                            tonerData.put("tonerBlack", value);
                            break;
                        case SnmpConfig.OID_TONER_CYAN:
                            tonerData.put("tonerCyan", value);
                            break;
                        case SnmpConfig.OID_TONER_MAGENTA:
                            tonerData.put("tonerMagenta", value);
                            break;
                        case SnmpConfig.OID_TONER_YELLOW:
                            tonerData.put("tonerYellow", value);
                            break;
                        case SnmpConfig.OID_TONER_BLACK_LEVEL:
                            tonerData.put("tonerBlackLevel", value);
                            break;
                        case SnmpConfig.OID_TONER_CYAN_LEVEL:
                            tonerData.put("tonerCyanLevel", value);
                            break;
                        case SnmpConfig.OID_TONER_MAGENTA_LEVEL:
                            tonerData.put("tonerMagentaLevel", value);
                            break;
                        case SnmpConfig.OID_TONER_YELLOW_LEVEL:
                            tonerData.put("tonerYellowLevel", value);
                            break;
                        case SnmpConfig.OID_TONER_BLACK_MAX:
                            tonerData.put("tonerBlackMax", value);
                            break;
                        case SnmpConfig.OID_TONER_CYAN_MAX:
                            tonerData.put("tonerCyanMax", value);
                            break;
                        case SnmpConfig.OID_TONER_MAGENTA_MAX:
                            tonerData.put("tonerMagentaMax", value);
                            break;
                        case SnmpConfig.OID_TONER_YELLOW_MAX:
                            tonerData.put("tonerYellowMax", value);
                            break;
                        case SnmpConfig.OID_BLACK_PAGES:
                            tonerData.put("blackPages", (long) value);
                            break;
                        case SnmpConfig.OID_COLOR_PAGES:
                            tonerData.put("colorPages", (long) value);
                            break;
                    }
                } catch (NumberFormatException e) {
                    log.debug("Impossible de parser la valeur pour OID {}: {}", oid, vb.getVariable().toString());
                    tonerData.put(oid.replace(".", "_"), vb.getVariable().toString());
                }
            }
            
            // Détecter le type d'imprimante et adapter l'affichage
            Map<String, Object> filteredData = filterTonerDataByPrinterType(tonerData);
            
            return Optional.of(filteredData);
        } catch (Exception e) {
            log.error("Erreur lors du parsing des données de toner: {}", e.getMessage());
            return Optional.empty();
        }
    }
    
    /**
     * Filtre les données de toner selon le type d'imprimante
     */
    private Map<String, Object> filterTonerDataByPrinterType(Map<String, Object> tonerData) {
        Map<String, Object> filteredData = new HashMap<>(tonerData);
        
        // Compter les toners qui répondent réellement
        int blackTonerCount = 0;
        int colorTonerCount = 0;
        
        if (tonerData.containsKey("tonerBlackLevel") && !tonerData.get("tonerBlackLevel").toString().equals("noSuchInstance")) {
            blackTonerCount++;
        }
        if (tonerData.containsKey("tonerCyanLevel") && !tonerData.get("tonerCyanLevel").toString().equals("noSuchInstance")) {
            // Si cyanLevel répond mais est une valeur réelle (pas 100%), c'est probablement une deuxième bouteille noire
            Object cyanLevel = tonerData.get("tonerCyanLevel");
            if (cyanLevel instanceof Number && ((Number) cyanLevel).intValue() != 100) {
                blackTonerCount++;
            } else if (cyanLevel instanceof Number && ((Number) cyanLevel).intValue() == 100) {
                // Si cyan = 100, c'est probablement un deuxième toner noir
                blackTonerCount++;
            }
            // Ignorer les réponses textuelles
        }
        if (tonerData.containsKey("tonerMagentaLevel") && !tonerData.get("tonerMagentaLevel").toString().equals("noSuchInstance")) {
            Object magentaLevel = tonerData.get("tonerMagentaLevel");
            if (magentaLevel instanceof Number && ((Number) magentaLevel).intValue() != 100) {
                colorTonerCount++;
            } else if (magentaLevel instanceof Number && ((Number) magentaLevel).intValue() == 100) {
                // Si magentaLevel = 100, c'est probablement un deuxième toner noir
                blackTonerCount++;
            }
            // Ignorer les réponses textuelles comme "Toner usagé"
        }
        if (tonerData.containsKey("tonerYellowLevel") && !tonerData.get("tonerYellowLevel").toString().equals("noSuchInstance")) {
            Object yellowLevel = tonerData.get("tonerYellowLevel");
            if (yellowLevel instanceof Number && ((Number) yellowLevel).intValue() != 100) {
                colorTonerCount++;
            }
        }
        
        // Ajouter le type d'imprimante détecté
        if (colorTonerCount > 0) {
            filteredData.put("printerType", "COLOR");
            log.info("Imprimante couleur détectée : {} toners couleur", colorTonerCount);
        } else if (blackTonerCount > 1) {
            filteredData.put("printerType", "DUAL_BLACK");
            filteredData.put("tonerBlackLeft", tonerData.get("tonerBlackLevel"));
            filteredData.put("tonerBlackRight", tonerData.get("tonerCyanLevel"));
            
            // Map max values if present
            if (tonerData.containsKey("tonerCyanMax")) {
                filteredData.put("tonerBlackRightMax", tonerData.get("tonerCyanMax"));
            }
            
            // On this printer, magenta is used for waste toner ("Toner usagé")
            if (tonerData.containsKey("tonerMagentaLevel")) {
                filteredData.put("wasteTonerLevel", tonerData.get("tonerMagentaLevel"));
            }
            if (tonerData.containsKey("tonerMagentaMax")) {
                filteredData.put("wasteTonerMax", tonerData.get("tonerMagentaMax"));
            }

            // Pour compatibilité avec l'API existante
            filteredData.put("tonerBlack", tonerData.get("tonerBlackLevel"));
            
            // Supprimer les clés de couleur erronées pour DUAL_BLACK
            filteredData.remove("tonerCyan");
            filteredData.remove("tonerCyanLevel");
            filteredData.remove("tonerCyanMax");
            filteredData.remove("tonerMagenta");
            filteredData.remove("tonerMagentaLevel");
            filteredData.remove("tonerMagentaMax");
            filteredData.remove("tonerYellow");
            filteredData.remove("tonerYellowLevel");
            filteredData.remove("tonerYellowMax");
            
            log.info("Imprimante double noir détectée : Gauche={}, Droite={}", 
                tonerData.get("tonerBlackLevel"), tonerData.get("tonerCyanLevel"));
        } else if (blackTonerCount == 1) {
            filteredData.put("printerType", "SINGLE_BLACK");
            log.info("Imprimante noir simple détectée");
        } else {
            filteredData.put("printerType", "UNKNOWN");
            log.warn("Type d'imprimante non détecté");
        }
        
        return filteredData;
    }

    /**
     * Parse le statut de l'imprimante
     */
    private String parseStatus(String statusValue) {
        try {
            int status = Integer.parseInt(statusValue);
            return switch (status) {
                case 1 -> "online";
                case 2 -> "printing";
                case 3 -> "offline";
                case 4 -> "error";
                default -> "unknown";
            };
        } catch (Exception e) {
            return "unknown";
        }
    }

    /**
     * Parse l'adresse MAC depuis les données SNMP
     */
    private String parseMacAddress(String macValue) {
        try {
            if (macValue == null || macValue.trim().isEmpty()) {
                return null;
            }
            
            // Les adresses MAC SNMP sont souvent en hexadécimal
            // Format: "0x001122334455" ou "00:11:22:33:44:55"
            String cleanMac = macValue.trim();
            
            // Si le format commence par "0x", le convertir
            if (cleanMac.startsWith("0x")) {
                cleanMac = cleanMac.substring(2);
                // Formatter en format standard MAC
                StringBuilder formatted = new StringBuilder();
                for (int i = 0; i < cleanMac.length(); i += 2) {
                    if (i > 0) {
                        formatted.append(":");
                    }
                    if (i + 1 < cleanMac.length()) {
                        formatted.append(cleanMac.substring(i, i + 2));
                    }
                }
                return formatted.toString().toUpperCase();
            }
            
            // Si déjà au bon format, le retourner
            if (cleanMac.matches("^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$")) {
                return cleanMac.toUpperCase().replace("-", ":");
            }
            
            return cleanMac.toUpperCase();
        } catch (Exception e) {
            log.warn("Erreur lors du parsing de l'adresse MAC '{}': {}", macValue, e.getMessage());
            return null;
        }
    }
}
